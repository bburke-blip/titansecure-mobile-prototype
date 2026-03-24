import { useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { LockDevice, RootStackParamList } from "../types";
import { Card, CollapsibleSection, HelpPanel, PrimaryButton, Screen, SecondaryButton, SectionLabel, StatusBanner } from "../components/Ui";
import { apiClient } from "../services/api";
import { useAppContext } from "../context/AppContext";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "LocksAssignedList">;
type BrowseMode = "groups" | "exceptions" | "my_area";

export function LocksAssignedListScreen({ navigation, route }: Props) {
  const { logAudit } = useAppContext();
  const [locks, setLocks] = useState<LockDevice[]>([]);
  const [focusedLockId, setFocusedLockId] = useState<string | null>(null);
  const [recognizedAreaIndex, setRecognizedAreaIndex] = useState(0);
  const [aroundMeRequested, setAroundMeRequested] = useState(false);
  const [browseMode, setBrowseMode] = useState<BrowseMode>("groups");
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [exceptionsCollapsed, setExceptionsCollapsed] = useState(true);
  const [myAreaCollapsed, setMyAreaCollapsed] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [quickFilter, setQuickFilter] = useState<"all" | "critical" | "charging" | "assigned" | "unassigned">("all");
  const [statusMessage, setStatusMessage] = useState<{ tone: "info" | "success" | "warning"; title: string; message: string } | null>(null);
  const filter = route.params?.filter ?? "all";
  const shipmentId = route.params?.shipmentId;
  const title = route.params?.title ?? (shipmentId ? `Locks for ${shipmentId}` : "Assigned Locks");

  useEffect(() => {
    (async () => {
      setLocks(await apiClient.getLocks());
    })();
  }, []);

  const visibleLocks = useMemo(
    () =>
      locks.filter((lock) => {
        const matchesShipment = shipmentId ? lock.shipmentId === shipmentId : true;
        const matchesStatus = filter === "all" || lock.status === filter;
        const search = searchText.trim().toLowerCase();
        const matchesSearch =
          !search ||
          lock.id.toLowerCase().includes(search) ||
          (lock.groupLabel || "").toLowerCase().includes(search) ||
          (lock.yardZone || "").toLowerCase().includes(search) ||
          (lock.rowLabel || "").toLowerCase().includes(search);
        const matchesQuickFilter =
          quickFilter === "all" ||
          (quickFilter === "critical" && lock.exceptionLevel === "critical") ||
          (quickFilter === "charging" && lock.status === "charging") ||
          (quickFilter === "assigned" && Boolean(lock.shipmentId)) ||
          (quickFilter === "unassigned" && !lock.shipmentId);
        return matchesShipment && matchesStatus && matchesSearch && matchesQuickFilter;
      }),
    [filter, locks, quickFilter, searchText, shipmentId]
  );

  const focusedLock = useMemo(
    () => visibleLocks.find((lock) => lock.id === focusedLockId) ?? visibleLocks[0] ?? null,
    [focusedLockId, visibleLocks]
  );
  const recognizedArea = recognizedAreas[recognizedAreaIndex];
  const routeSteps = useMemo(() => (focusedLock ? buildRouteSteps(focusedLock, recognizedArea) : []), [focusedLock, recognizedArea]);

  const groupedLocks = useMemo(() => {
    const groups = new Map<string, LockDevice[]>();
    visibleLocks.forEach((lock) => {
      const key = lock.groupLabel || "General handling";
      groups.set(key, [...(groups.get(key) ?? []), lock]);
    });
    return Array.from(groups.entries()).map(([groupLabel, items]) => {
      const zones = new Map<string, LockDevice[]>();
      items.forEach((lock) => {
        const zoneKey = lock.yardZone || "Unmapped Area";
        zones.set(zoneKey, [...(zones.get(zoneKey) ?? []), lock]);
      });

      return {
        groupLabel,
        items: items.sort((left, right) => left.id.localeCompare(right.id)),
        zones: Array.from(zones.entries()).map(([zone, zoneItems]) => ({
          zone,
          count: zoneItems.length
        }))
      };
    });
  }, [visibleLocks]);

  const totalCriticalLocks = visibleLocks.filter((lock) => lock.exceptionLevel === "critical").length;
  const totalWatchLocks = visibleLocks.filter((lock) => lock.exceptionLevel === "watch").length;
  const exceptionLocks = useMemo(
    () => visibleLocks.filter((lock) => lock.exceptionLevel === "critical" || lock.exceptionLevel === "watch"),
    [visibleLocks]
  );
  const myAreaLocks = useMemo(() => visibleLocks.filter((lock) => lock.yardZone === recognizedArea.zone), [recognizedArea.zone, visibleLocks]);

  async function handleRemove(lockId: string) {
    await logAudit("shipment.lock_removed", { lockId, shipmentId: shipmentId ?? "unassigned" });
    setLocks((prev) => prev.filter((lock) => lock.id !== lockId));
    if (focusedLockId === lockId) {
      setFocusedLockId(null);
    }
    setStatusMessage({
      tone: "warning",
      title: "Lock removed from mobile queue",
      message: `${lockId} has been removed from this view.`
    });
  }

  function handleFindLock(lock: LockDevice) {
    setFocusedLockId(lock.id);
    setAroundMeRequested(false);
    setStatusMessage({
      tone: "success",
      title: "Locator ready",
      message: `${lock.id} is staged in ${buildLocationSummary(lock)}.`
    });
  }

  async function handleFindAroundMe() {
    if (!focusedLock) {
      return;
    }

    await logAudit("yard.find_around_me", {
      lockId: focusedLock.id,
      recognizedArea: recognizedArea.zone,
      targetArea: focusedLock.yardZone ?? "unmapped"
    });
    setAroundMeRequested(true);
    setBrowseMode("my_area");

    setStatusMessage({
      tone: "info",
      title: "Area recognized",
      message: buildAroundMeGuidance(focusedLock, recognizedArea)
    });
  }

  function cycleRecognizedArea() {
    setAroundMeRequested(false);
    setRecognizedAreaIndex((current) => (current + 1) % recognizedAreas.length);
  }

  function isGroupCollapsed(groupLabel: string, itemCount: number) {
    const defaultCollapsed = shipmentId ? itemCount > 0 : itemCount > 4;
    if (collapsedGroups[groupLabel] !== undefined) {
      return collapsedGroups[groupLabel];
    }
    return defaultCollapsed;
  }

  function toggleGroup(groupLabel: string, itemCount: number) {
    const defaultCollapsed = shipmentId ? itemCount > 0 : itemCount > 4;
    setCollapsedGroups((current) => ({
      ...current,
      [groupLabel]: !(current[groupLabel] ?? defaultCollapsed)
    }));
  }

  function handlePrimaryLockAction(lock: LockDevice) {
    if (lock.exceptionLevel === "critical") {
      navigation.navigate("ReplacementTask");
      return;
    }
    if (lock.status === "charging") {
      navigation.navigate("PlaceInCharger");
      return;
    }

    navigation.navigate("UnlockForDelivery");
  }

  function getPrimaryActionLabel(lock: LockDevice) {
    if (lock.status === "charging") {
      return "Review Charging";
    }
    if (lock.exceptionLevel === "critical") {
      return "Start Replacement";
    }
    if (lock.shipmentId) {
      return "Prepare Delivery";
    }
    return "Start Assignment";
  }

  function getSecondaryActionLabel(lock: LockDevice) {
    if (lock.exceptionLevel === "critical" || lock.exceptionLevel === "watch") {
      return "Locate and Inspect";
    }
    return "Find in Yard";
  }

  return (
    <Screen
      title={title}
      subtitle={
        shipmentId
          ? `${visibleLocks.length} lock(s) linked to ${shipmentId}, grouped by yard area.`
          : "Find and manage locks by yard zone instead of scanning a long flat list."
      }
    >
      {statusMessage ? <StatusBanner tone={statusMessage.tone} title={statusMessage.title} message={statusMessage.message} /> : null}

      <HelpPanel
        title="How To Use This Screen"
        summary="Browse locks by group, exception, or nearby area."
        detail="Use Find in Yard to focus on one lock, then use the map and Find Around Me to preview how yard navigation could work in the finished product."
      >
        <SecondaryButton label="Open Workflow Help" onPress={() => navigation.navigate("Help")} />
      </HelpPanel>

      {focusedLock ? (
        <Card>
          <SectionLabel text="Dock Worker Locator" />
          <Text style={styles.locatorTitle}>{focusedLock.id}</Text>
          <Text style={styles.locatorText}>Head to {focusedLock.yardZone || "the assigned yard area"}.</Text>
          <Text style={styles.locatorText}>Look for {focusedLock.rowLabel || "the posted row marker"}.</Text>
          <Text style={styles.locatorText}>
            {focusedLock.chargerBank
              ? `Then move to ${focusedLock.chargerBank} and confirm the QR plate on the device.`
              : "Then confirm the QR plate on the lock before proceeding."}
          </Text>
          <Text style={styles.locatorFootnote}>Operational group: {focusedLock.groupLabel || "General handling"}</Text>
          <View style={styles.mapCard}>
            <Text style={styles.mapTitle}>Prototype Yard Map</Text>
            <Text style={styles.mapSubtitle}>Static visual route preview for client review. This is not live GPS.</Text>
            <View style={styles.mapCanvas}>
              <View style={styles.mapRoadHorizontal} />
              <View style={styles.mapRoadVertical} />
              {yardMapZones.map((zone) => {
                const isCurrent = zone.zone === recognizedArea.zone;
                const isTarget = zone.zone === focusedLock.yardZone;
                return (
                  <View
                    key={zone.zone}
                    style={[
                      styles.mapZone,
                      getZonePositionStyle(zone.zone),
                      isCurrent ? styles.mapZoneCurrent : null,
                      isTarget ? styles.mapZoneTarget : null,
                      isCurrent && isTarget ? styles.mapZoneShared : null
                    ]}
                  >
                    <Text style={[styles.mapZoneLabel, isCurrent || isTarget ? styles.mapZoneLabelActive : null]}>{zone.zone}</Text>
                    <Text style={[styles.mapZoneMeta, isCurrent || isTarget ? styles.mapZoneLabelActive : null]}>{zone.landmark}</Text>
                    {isCurrent ? <Text style={styles.mapBadgeCurrent}>You are here</Text> : null}
                    {isTarget ? <Text style={styles.mapBadgeTarget}>Target lock</Text> : null}
                  </View>
                );
              })}
              {aroundMeRequested ? (
                <>
                  <View style={getRouteLineStyle(recognizedArea.zone, focusedLock.yardZone)} />
                  <View style={getCurrentPinStyle(recognizedArea.zone)}>
                    <Text style={styles.pinText}>You</Text>
                  </View>
                  <View style={getTargetPinStyle(focusedLock.yardZone)}>
                    <Text style={styles.pinText}>Lock</Text>
                  </View>
                </>
              ) : null}
            </View>
            <View style={styles.mapLegend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendSwatch, styles.legendSwatchCurrent]} />
                <Text style={styles.legendText}>Current area</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendSwatch, styles.legendSwatchTarget]} />
                <Text style={styles.legendText}>Target lock</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendSwatch, styles.legendSwatchRoute]} />
                <Text style={styles.legendText}>Suggested route</Text>
              </View>
            </View>
          </View>
          <View style={styles.aroundMePanel}>
            <Text style={styles.aroundMeLabel}>Current Recognized Area</Text>
            <Text style={styles.aroundMeHint}>Prototype sensor view of where the dock worker is standing right now.</Text>
            <Text style={styles.aroundMeText}>Recognized area: {recognizedArea.zone}</Text>
            <Text style={styles.aroundMeText}>Nearby marker: {recognizedArea.marker}</Text>
            <Text style={styles.aroundMeText}>{aroundMeRequested ? buildAroundMeGuidance(focusedLock, recognizedArea) : "Use Find Around Me to generate a route from the worker's current position to the target lock."}</Text>
          </View>
          {aroundMeRequested ? (
            <View style={styles.routeCard}>
              <Text style={styles.routeTitle}>Suggested Yard Route</Text>
              {routeSteps.map((step, index) => (
                <Text key={`${focusedLock.id}-route-${index}`} style={styles.routeStep}>
                  {index + 1}. {step}
                </Text>
              ))}
            </View>
          ) : null}
          <PrimaryButton label="Find Around Me" onPress={handleFindAroundMe} />
          <SecondaryButton label="Update Current Area" onPress={cycleRecognizedArea} />
        </Card>
      ) : null}

      <Card>
        <SectionLabel text="Browse Mode" />
        <View style={styles.modeRow}>
          <ModePill label="Operational Groups" active={browseMode === "groups"} onPress={() => setBrowseMode("groups")} />
          <ModePill label="Exceptions" active={browseMode === "exceptions"} onPress={() => setBrowseMode("exceptions")} />
          <ModePill label="My Area" active={browseMode === "my_area"} onPress={() => setBrowseMode("my_area")} />
        </View>
      </Card>

      <Card>
        <SectionLabel text="Search And Quick Filters" />
        <TextInput
          style={styles.searchInput}
          value={searchText}
          onChangeText={setSearchText}
          placeholder="Search lock, group, yard, or row"
          placeholderTextColor={colors.subtext}
        />
        <View style={styles.modeRow}>
          <ModePill label="All" active={quickFilter === "all"} onPress={() => setQuickFilter("all")} />
          <ModePill label="Critical" active={quickFilter === "critical"} onPress={() => setQuickFilter("critical")} />
          <ModePill label="Charging" active={quickFilter === "charging"} onPress={() => setQuickFilter("charging")} />
          <ModePill label="Assigned" active={quickFilter === "assigned"} onPress={() => setQuickFilter("assigned")} />
          <ModePill label="Unassigned" active={quickFilter === "unassigned"} onPress={() => setQuickFilter("unassigned")} />
        </View>
      </Card>

      <Card>
        <SectionLabel text="Grouping View" />
        {browseMode === "groups" ? (
          <>
            <Text style={styles.summaryText}>{locks.length} total lock(s) in the yard dataset</Text>
            <Text style={styles.summaryText}>{groupedLocks.length} operational group(s) in view</Text>
            <Text style={styles.summaryText}>{visibleLocks.length} lock(s) match the current shipment/filter</Text>
            <Text style={styles.summaryText}>{totalCriticalLocks} critical lock(s), {totalWatchLocks} watch item(s)</Text>
          </>
        ) : null}
        {browseMode === "exceptions" ? (
          <>
            <Text style={styles.summaryText}>{locks.length} total lock(s) in the yard dataset</Text>
            <Text style={styles.summaryText}>{exceptionLocks.length} lock(s) need attention first</Text>
            <Text style={styles.summaryText}>{totalCriticalLocks} critical lock(s) should be surfaced ahead of normal inventory</Text>
            <Text style={styles.summaryText}>{Math.max(visibleLocks.length - exceptionLocks.length, 0)} normal lock(s) are intentionally collapsed out of the primary view</Text>
          </>
        ) : null}
        {browseMode === "my_area" ? (
          <>
            <Text style={styles.summaryText}>{locks.length} total lock(s) in the yard dataset</Text>
            <Text style={styles.summaryText}>Recognized area: {recognizedArea.zone}</Text>
            <Text style={styles.summaryText}>{myAreaLocks.length} lock(s) are near the worker right now</Text>
            <Text style={styles.summaryText}>Nearby marker: {recognizedArea.marker}</Text>
          </>
        ) : null}
      </Card>

      {browseMode === "groups" && groupedLocks.length === 0 ? (
        <Card>
          <Text style={styles.emptyTitle}>No matching locks</Text>
          <Text style={styles.emptyText}>
            {shipmentId
              ? "This shipment does not have any locks in the current grouped view yet."
              : "There are no locks that match the selected filter right now."}
          </Text>
        </Card>
      ) : null}

      {browseMode === "groups"
        ? groupedLocks.map((group) => (
        <Card key={group.groupLabel}>
          <View style={styles.groupHeader}>
            <View>
              <Text style={styles.groupTitle}>{group.groupLabel}</Text>
              <Text style={styles.groupSubtitle}>{group.items.length} lock(s) in this operational group</Text>
            </View>
            <Text style={styles.groupBadge}>{group.items.filter((lock) => lock.exceptionLevel === "critical").length} critical</Text>
          </View>

          <View style={styles.zoneRow}>
            {group.zones.map((zone) => (
              <View key={`${group.groupLabel}-${zone.zone}`} style={styles.zoneChip}>
                <Text style={styles.zoneChipLabel}>
                  {zone.zone}: {zone.count}
                </Text>
              </View>
            ))}
          </View>

            <CollapsibleSection
              title="Locks In Group"
              itemCount={group.items.length}
              collapsed={isGroupCollapsed(group.groupLabel, group.items.length)}
              onToggle={() => toggleGroup(group.groupLabel, group.items.length)}
              threshold={0}
            >
            {(isGroupCollapsed(group.groupLabel, group.items.length) ? group.items.slice(0, 4) : group.items).map((item) => (
              <View key={item.id} style={styles.lockRow}>
                <View style={styles.rowTop}>
                  <Text style={styles.id}>{item.id}</Text>
                  <Text style={[styles.badge, getStatusStyle(item.status)]}>{item.status}</Text>
                </View>
                <Text style={styles.meta}>Location: {buildLocationSummary(item)}</Text>
                <Text style={styles.meta}>Battery: {item.batteryPercent}%</Text>
                <Text style={styles.meta}>Last Seen: {item.lastSeen}</Text>
                {item.exceptionLevel && item.exceptionLevel !== "normal" ? (
                  <Text style={[styles.meta, item.exceptionLevel === "critical" ? styles.criticalMeta : styles.watchMeta]}>
                    Exception: {item.exceptionLevel}
                  </Text>
                ) : null}
                <PrimaryButton label={getPrimaryActionLabel(item)} onPress={() => handlePrimaryLockAction(item)} />
                <SecondaryButton label={getSecondaryActionLabel(item)} onPress={() => handleFindLock(item)} />
                <Text style={styles.inlineAction} onPress={() => handleRemove(item.id)}>
                  Remove From Queue
                </Text>
              </View>
            ))}
          </CollapsibleSection>
        </Card>
          ))
        : null}

      {browseMode === "exceptions" ? (
        <Card>
          <SectionLabel text="Exception Queue" />
          {exceptionLocks.length === 0 ? (
            <Text style={styles.emptyText}>No watch or critical locks are in the current view.</Text>
          ) : (
            <CollapsibleSection
              title="Priority Exception Locks"
              itemCount={exceptionLocks.length}
              collapsed={exceptionsCollapsed}
              onToggle={() => setExceptionsCollapsed((current) => !current)}
              threshold={0}
            >
              {(exceptionsCollapsed ? exceptionLocks.slice(0, 4) : exceptionLocks).map((item) => (
                <View key={item.id} style={styles.lockRow}>
                  <View style={styles.rowTop}>
                    <Text style={styles.id}>{item.id}</Text>
                    <Text style={[styles.badge, getStatusStyle(item.status)]}>{item.status}</Text>
                  </View>
                  <Text style={styles.meta}>Group: {item.groupLabel || "General handling"}</Text>
                  <Text style={styles.meta}>Location: {buildLocationSummary(item)}</Text>
                  <Text style={[styles.meta, item.exceptionLevel === "critical" ? styles.criticalMeta : styles.watchMeta]}>
                    Exception: {item.exceptionLevel}
                  </Text>
                  <PrimaryButton label={getPrimaryActionLabel(item)} onPress={() => handlePrimaryLockAction(item)} />
                  <SecondaryButton label={getSecondaryActionLabel(item)} onPress={() => handleFindLock(item)} />
                </View>
              ))}
            </CollapsibleSection>
          )}
        </Card>
      ) : null}

      {browseMode === "my_area" ? (
        <Card>
          <SectionLabel text="Nearby Locks" />
          <Text style={styles.summaryText}>Showing locks in {recognizedArea.zone} first.</Text>
          <Text style={styles.summaryText}>This area is simulated in the prototype to show how location-aware yard finding could work.</Text>
          <SecondaryButton label="Update Current Area" onPress={cycleRecognizedArea} />
          {myAreaLocks.length === 0 ? (
            <Text style={styles.emptyText}>No locks are staged in this recognized area right now.</Text>
          ) : (
            <CollapsibleSection title="Nearby Lock Queue" itemCount={myAreaLocks.length} collapsed={myAreaCollapsed} onToggle={() => setMyAreaCollapsed((current) => !current)} threshold={0}>
              {(myAreaCollapsed ? myAreaLocks.slice(0, 4) : myAreaLocks).map((item) => (
                <View key={item.id} style={styles.lockRow}>
                  <View style={styles.rowTop}>
                    <Text style={styles.id}>{item.id}</Text>
                    <Text style={[styles.badge, getStatusStyle(item.status)]}>{item.status}</Text>
                  </View>
                  <Text style={styles.meta}>Location: {buildLocationSummary(item)}</Text>
                  <Text style={styles.meta}>Group: {item.groupLabel || "General handling"}</Text>
                  <Text style={styles.meta}>Battery: {item.batteryPercent}%</Text>
                  <PrimaryButton label={getPrimaryActionLabel(item)} onPress={() => handlePrimaryLockAction(item)} />
                  <SecondaryButton label={getSecondaryActionLabel(item)} onPress={() => handleFindLock(item)} />
                </View>
              ))}
            </CollapsibleSection>
          )}
        </Card>
      ) : null}

      <PrimaryButton label="Assign Device" onPress={() => navigation.navigate("ScanLock")} />
    </Screen>
  );
}

const recognizedAreas = [
  {
    zone: "Yard A",
    marker: "Blue gate beacon"
  },
  {
    zone: "Yard B",
    marker: "Inspection canopy marker"
  },
  {
    zone: "Yard C",
    marker: "Lane 3 overhead sign"
  },
  {
    zone: "Dock 7",
    marker: "Return cage QR placard"
  }
] as const;

const yardMapZones = [
  { zone: "Yard A", landmark: "Outbound chargers" },
  { zone: "Yard B", landmark: "Inspection queue" },
  { zone: "Yard C", landmark: "Lane 3 staging" },
  { zone: "Yard D", landmark: "West outbound lane" },
  { zone: "Yard E", landmark: "Exception corral" },
  { zone: "Dock 7", landmark: "Returns and review" }
] as const;

const zonePositions: Record<string, { top: number; left: number }> = {
  "Yard A": { top: 14, left: 16 },
  "Yard B": { top: 14, left: 194 },
  "Yard C": { top: 118, left: 16 },
  "Yard D": { top: 118, left: 194 },
  "Yard E": { top: 214, left: 88 },
  "Dock 7": { top: 214, left: 214 }
};

function buildLocationSummary(lock: LockDevice) {
  return [lock.yardZone, lock.rowLabel, lock.chargerBank].filter(Boolean).join(" / ") || lock.location;
}

function buildAroundMeGuidance(lock: LockDevice, recognizedArea: (typeof recognizedAreas)[number]) {
  const targetZone = lock.yardZone || "the target zone";
  if (recognizedArea.zone === targetZone) {
    return `You are already in ${targetZone}. Sweep ${lock.rowLabel || "the current row"} and confirm the QR plate on ${lock.id}.`;
  }

  return `You appear to be near ${recognizedArea.zone}. Move toward ${targetZone}, then head for ${lock.rowLabel || "the posted row marker"}${lock.chargerBank ? ` and ${lock.chargerBank}` : ""}.`;
}

function buildRouteSteps(lock: LockDevice, recognizedArea: (typeof recognizedAreas)[number]) {
  const targetZone = lock.yardZone || "target zone";
  const targetRow = lock.rowLabel || "posted row marker";
  const finalCheckpoint = lock.chargerBank ? `${lock.chargerBank} and confirm the QR plate on ${lock.id}` : `confirm the QR plate on ${lock.id}`;

  if (recognizedArea.zone === targetZone) {
    return [`Stay in ${targetZone}`, `Walk to ${targetRow}`, `At the destination, ${finalCheckpoint}`];
  }

  return [`Leave ${recognizedArea.zone} using the nearest yard lane`, `Move toward ${targetZone} and locate ${targetRow}`, `At the destination, ${finalCheckpoint}`];
}

function getZonePositionStyle(zone: string) {
  return zonePositions[zone] ?? { top: 14, left: 16 };
}

function getPinStyle(zone: string | undefined, variant: "current" | "target") {
  const position = zonePositions[zone || ""] ?? { top: 14, left: 16 };

  return [
    styles.mapPin,
    variant === "current" ? styles.mapPinCurrent : styles.mapPinTarget,
    {
      top: position.top + 18,
      left: position.left + 18
    }
  ];
}

function getCurrentPinStyle(zone: string) {
  return getPinStyle(zone, "current");
}

function getTargetPinStyle(zone: string | undefined) {
  return getPinStyle(zone, "target");
}

function getRouteLineStyle(currentZone: string, targetZone: string | undefined) {
  if (!targetZone || currentZone === targetZone) {
    return [styles.routeLine, styles.routeLineLocal];
  }

  return [styles.routeLine, styles.routeLineCrossYard];
}

function getStatusStyle(status: LockDevice["status"]) {
  switch (status) {
    case "charging":
      return styles.charging;
    case "online":
      return styles.online;
    case "unassigned":
      return styles.unassigned;
    default:
      return styles.offline;
  }
}

function ModePill({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Text onPress={onPress} style={[styles.modePill, active ? styles.modePillActive : null, active ? styles.modePillActiveText : null]}>
      {label}
    </Text>
  );
}

const styles = StyleSheet.create({
  modeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  modePill: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: colors.subtext,
    fontWeight: "700",
    backgroundColor: "#fff"
  },
  modePillActive: {
    backgroundColor: colors.navy,
    borderColor: colors.navy
  },
  modePillActiveText: {
    color: "#fff"
  },
  searchInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
    color: colors.text
  },
  locatorTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 8
  },
  locatorText: {
    color: colors.text,
    lineHeight: 21,
    marginTop: 2
  },
  locatorFootnote: {
    color: colors.subtext,
    marginTop: 10
  },
  aroundMePanel: {
    marginTop: 14,
    padding: 12,
    borderRadius: 10,
    backgroundColor: colors.muted
  },
  mapCard: {
    marginTop: 14,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#f7f9fc",
    borderWidth: 1,
    borderColor: colors.border
  },
  mapTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text
  },
  mapSubtitle: {
    color: colors.subtext,
    marginTop: 4,
    marginBottom: 10
  },
  mapCanvas: {
    height: 290,
    borderRadius: 14,
    backgroundColor: "#eef4ea",
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
    position: "relative"
  },
  mapRoadHorizontal: {
    position: "absolute",
    left: "8%",
    right: "8%",
    top: "48%",
    height: 22,
    borderRadius: 999,
    backgroundColor: "#c9d2dc"
  },
  mapRoadVertical: {
    position: "absolute",
    top: "10%",
    bottom: "10%",
    left: "48%",
    width: 22,
    borderRadius: 999,
    backgroundColor: "#c9d2dc"
  },
  mapZone: {
    position: "absolute",
    width: "34%",
    minHeight: 78,
    borderRadius: 12,
    padding: 10,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: colors.border
  },
  mapZoneCurrent: {
    backgroundColor: "#dcecff",
    borderColor: colors.blue
  },
  mapZoneTarget: {
    backgroundColor: "#ffe9d6",
    borderColor: colors.orange
  },
  mapZoneShared: {
    backgroundColor: "#dff5e5",
    borderColor: colors.green
  },
  mapZoneLabel: {
    color: colors.text,
    fontWeight: "800"
  },
  mapZoneMeta: {
    color: colors.subtext,
    marginTop: 4,
    fontSize: 12
  },
  mapLegend: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 12
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6
  },
  legendSwatch: {
    width: 12,
    height: 12,
    borderRadius: 999
  },
  legendSwatchCurrent: {
    backgroundColor: colors.blue
  },
  legendSwatchTarget: {
    backgroundColor: colors.orange
  },
  legendSwatchRoute: {
    backgroundColor: colors.green
  },
  legendText: {
    color: colors.subtext,
    fontSize: 12,
    fontWeight: "600"
  },
  mapZoneLabelActive: {
    color: colors.navy
  },
  mapBadgeCurrent: {
    marginTop: 8,
    alignSelf: "flex-start",
    backgroundColor: colors.blue,
    color: "#fff",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    fontSize: 11,
    fontWeight: "700"
  },
  mapBadgeTarget: {
    marginTop: 8,
    alignSelf: "flex-start",
    backgroundColor: colors.orange,
    color: "#fff",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    fontSize: 11,
    fontWeight: "700"
  },
  mapPin: {
    position: "absolute",
    minWidth: 40,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center"
  },
  mapPinCurrent: {
    backgroundColor: colors.blue
  },
  mapPinTarget: {
    backgroundColor: colors.orange
  },
  pinText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "800"
  },
  routeLine: {
    position: "absolute",
    backgroundColor: colors.green,
    borderRadius: 999,
    opacity: 0.9
  },
  routeLineLocal: {
    left: "18%",
    right: "18%",
    top: "66%",
    height: 6
  },
  routeLineCrossYard: {
    left: "24%",
    right: "24%",
    top: "49%",
    height: 6
  },
  aroundMeLabel: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 6
  },
  aroundMeHint: {
    color: colors.subtext,
    lineHeight: 18,
    marginBottom: 6
  },
  aroundMeText: {
    color: colors.text,
    lineHeight: 20,
    marginTop: 2
  },
  routeCard: {
    marginTop: 14,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#fff7e6",
    borderWidth: 1,
    borderColor: colors.orange
  },
  routeTitle: {
    color: colors.text,
    fontWeight: "800",
    marginBottom: 6
  },
  routeStep: {
    color: colors.text,
    lineHeight: 20,
    marginTop: 2
  },
  summaryText: {
    color: colors.subtext,
    marginTop: 4
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text
  },
  emptyText: {
    marginTop: 6,
    color: colors.subtext,
    lineHeight: 20
  },
  groupHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12
  },
  groupTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text
  },
  groupSubtitle: {
    color: colors.subtext,
    marginTop: 2
  },
  groupBadge: {
    backgroundColor: "#e8f0ff",
    color: colors.red,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    fontWeight: "700"
  },
  zoneRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  zoneChip: {
    backgroundColor: colors.muted,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6
  },
  zoneChipLabel: {
    color: colors.text,
    fontWeight: "700",
    fontSize: 12
  },
  lockRow: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
    marginTop: 12
  },
  rowTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  id: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    color: "white",
    fontWeight: "700",
    textTransform: "capitalize"
  },
  charging: {
    backgroundColor: colors.blue
  },
  online: {
    backgroundColor: colors.green
  },
  offline: {
    backgroundColor: "#6b7280"
  },
  unassigned: {
    backgroundColor: colors.orange
  },
  meta: {
    marginTop: 5,
    color: colors.subtext
  },
  inlineAction: {
    marginTop: 10,
    color: colors.red,
    fontWeight: "700"
  },
  criticalMeta: {
    color: colors.red,
    fontWeight: "700"
  },
  watchMeta: {
    color: colors.orange,
    fontWeight: "700"
  },
  morePanel: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border
  },
  moreText: {
    color: colors.subtext,
    lineHeight: 20
  }
});
