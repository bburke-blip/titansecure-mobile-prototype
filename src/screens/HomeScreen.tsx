import { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { LockDevice, RootStackParamList, Shipment } from "../types";
import { Card, CollapsibleSection, PrimaryButton, Screen, SecondaryButton, SectionLabel, TaskHeader } from "../components/Ui";
import { useAppContext } from "../context/AppContext";
import { apiClient } from "../services/api";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export function HomeScreen({ navigation }: Props) {
  const { user, offlineMode, queueCount } = useAppContext();
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [locks, setLocks] = useState<LockDevice[]>([]);
  const [shipmentsCollapsed, setShipmentsCollapsed] = useState(true);

  useEffect(() => {
    (async () => {
      const [nextShipments, nextLocks] = await Promise.all([apiClient.getShipments(), apiClient.getLocks()]);
      setShipments(nextShipments);
      setLocks(nextLocks);
    })();
  }, []);

  const activeShipmentCount = shipments.filter((shipment) => shipment.status === "active").length;
  const alertCount = shipments.filter((shipment) => shipment.status === "alert").length;
  const chargingCount = locks.filter((lock) => lock.status === "charging").length;
  const criticalCount = locks.filter((lock) => lock.exceptionLevel === "critical").length;
  const operationalShipments = useMemo(
    () => shipments.filter((shipment) => shipment.status === "active" || shipment.status === "alert"),
    [shipments]
  );
  const visibleOperationalShipments = shipmentsCollapsed ? operationalShipments.slice(0, 4) : operationalShipments;
  const isDockWorker = user?.role === "dock_worker";

  return (
    <Screen title={isDockWorker ? "Dock Work Queue" : "Operations Overview"} subtitle={`Signed in as ${user?.name} (${user?.role.replace("_", " ")})`} showBackButton={false}>
      {isDockWorker ? (
        <TaskHeader
          task="Work the yard by priority, proximity, and exception state"
          step="Start with assigned tasks or critical replacement alerts"
          detail="The dock worker home is organized around what needs action now, not around the full system inventory."
        />
      ) : null}

      <Card>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerLabel}>{isDockWorker ? "Shift Controls" : "Quick Actions"}</Text>
            <Text style={styles.headerText}>
              {isDockWorker ? "Open your queue, handle replacements, or jump directly into scanning." : "Open your profile or review system state."}
            </Text>
          </View>
          <View style={styles.headerActions}>
            <SecondaryButton label="Help" onPress={() => navigation.navigate("Help")} />
            <SecondaryButton label="Profile" onPress={() => navigation.navigate("Profile")} />
          </View>
        </View>
      </Card>

      {offlineMode ? (
        <Card>
          <Text style={styles.offlineTitle}>Offline mode enabled</Text>
          <Text style={styles.offlineText}>{queueCount} actions queued and will sync when online.</Text>
        </Card>
      ) : null}

      <View style={styles.statRow}>
        <StatCard
          label="Active Shipments"
          value={String(activeShipmentCount)}
          color={colors.blue}
          onPress={() => navigation.navigate("ShipmentList", { filter: "active", title: "Active Shipments" })}
        />
        <StatCard
          label="Critical Alerts"
          value={String(criticalCount)}
          color={colors.red}
          onPress={() => navigation.navigate("LocksAssignedList", { title: "Critical Exceptions" })}
        />
        <StatCard
          label="Devices Charging"
          value={String(chargingCount)}
          color={colors.green}
          onPress={() => navigation.navigate("LocksAssignedList", { filter: "charging", title: "Devices Charging" })}
        />
      </View>

      {isDockWorker ? (
        <Card>
          <SectionLabel text="Assigned Tasks" />
          <View style={styles.taskGrid}>
            <TaskTile
              title="Replacement Alert"
              description={`${criticalCount || alertCount} lock(s) need fault or low-battery follow-up`}
              tone="critical"
              onPress={() => navigation.navigate("ReplacementTask")}
            />
            <TaskTile
              title="Find And Work Locks"
              description="Browse by group, exception, or my area"
              tone="neutral"
              onPress={() => navigation.navigate("LocksAssignedList", { title: "Dock Worker Lock Queue" })}
            />
            <TaskTile
              title="Scan New Lock"
              description="Identify a device and start charging or assignment"
              tone="neutral"
              onPress={() => navigation.navigate("ScanLock")}
            />
          </View>
        </Card>
      ) : (
        <View>
          <PrimaryButton label="Scan Lock" onPress={() => navigation.navigate("ScanLock")} />
          <SecondaryButton label="Open Replacement Task" onPress={() => navigation.navigate("ReplacementTask")} />
          {user?.role === "admin" ? <SecondaryButton label="Open Admin Operations" onPress={() => navigation.navigate("AdminOps")} /> : null}
        </View>
      )}

      <Card>
        <View style={styles.sectionHeader}>
          <SectionLabel text={isDockWorker ? "Operational Shipment Queue" : "Shipment Queue"} />
          <Text style={styles.viewAll} onPress={() => navigation.navigate("ShipmentList", { filter: "all", title: "All Shipments" })}>
            View all
          </Text>
        </View>
        <Text style={styles.queueHelp}>
          {isDockWorker
            ? "This queue only surfaces shipments relevant to the yard team. It is intentionally smaller than the enterprise shipment ledger."
            : "This is the mobile operational queue, not the full enterprise ledger."}
        </Text>
        <CollapsibleSection
          title="Priority Shipments"
          itemCount={operationalShipments.length}
          collapsed={shipmentsCollapsed}
          onToggle={() => setShipmentsCollapsed((current) => !current)}
        >
          {visibleOperationalShipments.map((item) => (
            <Pressable
              key={item.id}
              style={styles.shipmentRow}
              onPress={() =>
                navigation.navigate("LocksAssignedList", {
                  shipmentId: item.id,
                  title: `Locks for ${item.id}`
                })
              }
            >
              <View>
                <Text style={styles.shipmentId}>{item.id}</Text>
                <Text style={styles.shipmentRoute}>
                  {item.origin} to {item.destination}
                </Text>
                <Text style={styles.shipmentEta}>ETA: {item.eta}</Text>
              </View>
              <Text
                style={[
                  styles.shipmentStatus,
                  item.status === "arrived" ? styles.arrived : item.status === "alert" ? styles.alert : styles.active
                ]}
              >
                {item.status}
              </Text>
            </Pressable>
          ))}
        </CollapsibleSection>
      </Card>
    </Screen>
  );
}

function StatCard({ value, label, color, onPress }: { value: string; label: string; color: string; onPress: () => void }) {
  return (
    <Pressable style={[styles.statCard, { backgroundColor: color }]} onPress={onPress}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Pressable>
  );
}

function TaskTile({
  title,
  description,
  tone,
  onPress
}: {
  title: string;
  description: string;
  tone: "neutral" | "critical";
  onPress: () => void;
}) {
  return (
    <Pressable style={[styles.taskTile, tone === "critical" ? styles.taskTileCritical : null]} onPress={onPress}>
      <Text style={styles.taskTileTitle}>{title}</Text>
      <Text style={styles.taskTileDescription}>{description}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  offlineTitle: {
    color: colors.red,
    fontWeight: "800",
    marginBottom: 4
  },
  offlineText: {
    color: colors.subtext,
    fontSize: 13
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12
  },
  headerActions: {
    gap: 8,
    minWidth: 112
  },
  headerLabel: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "800"
  },
  headerText: {
    color: colors.subtext,
    marginTop: 4
  },
  statRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10
  },
  statCard: {
    flex: 1,
    borderRadius: 10,
    padding: 10
  },
  statValue: {
    color: "white",
    fontSize: 20,
    fontWeight: "900"
  },
  statLabel: {
    color: "white",
    fontSize: 12,
    marginTop: 2
  },
  taskGrid: {
    gap: 10
  },
  taskTile: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14
  },
  taskTileCritical: {
    borderColor: colors.red,
    backgroundColor: "#fff5f5"
  },
  taskTileTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "800"
  },
  taskTileDescription: {
    color: colors.subtext,
    marginTop: 4,
    lineHeight: 20
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  viewAll: {
    color: colors.blue,
    fontWeight: "700"
  },
  queueHelp: {
    color: colors.subtext,
    marginBottom: 10,
    lineHeight: 20
  },
  shipmentRow: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  shipmentId: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text
  },
  shipmentRoute: {
    color: colors.subtext,
    marginTop: 2
  },
  shipmentEta: {
    color: colors.subtext,
    marginTop: 2,
    fontSize: 12
  },
  shipmentStatus: {
    textTransform: "capitalize",
    fontWeight: "700",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    overflow: "hidden"
  },
  active: {
    backgroundColor: "#dcecff",
    color: colors.blue
  },
  alert: {
    backgroundColor: "#ffe9d6",
    color: colors.orange
  },
  arrived: {
    backgroundColor: "#dff5e5",
    color: colors.green
  }
});
