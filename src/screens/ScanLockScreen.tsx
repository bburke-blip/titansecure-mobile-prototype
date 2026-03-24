import { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { LockDevice, RootStackParamList } from "../types";
import { Card, HelpPanel, PrimaryButton, Screen, SecondaryButton, SectionLabel, StatusBanner, TaskHeader } from "../components/Ui";
import { useAppContext } from "../context/AppContext";
import { apiClient } from "../services/api";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "ScanLock">;

interface ScanHistoryEntry {
  lockId: string;
  scenarioLabel: string;
  status: LockDevice["status"];
  location: string;
  timestampLabel: string;
}

const scanScenarios: Array<{
  id: string;
  label: string;
  guidance: string;
  nextStepLabel: string;
  nextStepAction: "charge" | "unlock";
}> = [
  {
    id: "ORB-F67890",
    label: "Unassigned Lock",
    guidance: "Newly staged lock ready for charging or assignment.",
    nextStepLabel: "Charge This Lock",
    nextStepAction: "charge"
  },
  {
    id: "ORB-A12345",
    label: "Charging Lock",
    guidance: "This lock is already on charge and tied to an outbound group.",
    nextStepLabel: "Review Charger Placement",
    nextStepAction: "charge"
  },
  {
    id: "ORB-B67890",
    label: "Assigned to Shipment",
    guidance: "This lock is already linked to an active shipment and ready for delivery handling.",
    nextStepLabel: "Go to Unlock for Delivery",
    nextStepAction: "unlock"
  },
  {
    id: "ORB-C34567",
    label: "Exception Lock",
    guidance: "This lock is offline and should be routed for investigation or return handling.",
    nextStepLabel: "Go to Unlock for Delivery",
    nextStepAction: "unlock"
  }
];

export function ScanLockScreen({ navigation }: Props) {
  const { queueAction, offlineMode, logAudit } = useAppContext();
  const [isScanning, setIsScanning] = useState(false);
  const [scannedLock, setScannedLock] = useState<LockDevice | null>(null);
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [scanHistory, setScanHistory] = useState<ScanHistoryEntry[]>([]);
  const [statusMessage, setStatusMessage] = useState<{ tone: "info" | "success" | "warning"; title: string; message: string } | null>(null);

  const selectedScenario = scanScenarios[scenarioIndex];
  const scanStepText = scannedLock ? `Step 2 of 3: Review ${scannedLock.id}` : `Step 1 of 3: Scan and verify ${selectedScenario.id}`;

  async function handleSimulatedScan() {
    try {
      setIsScanning(true);
      const lock = await apiClient.scanLock(selectedScenario.id);
      setScannedLock(lock);
      setScanHistory((previous) =>
        [
          {
            lockId: lock.id,
            scenarioLabel: selectedScenario.label,
            status: lock.status,
            location: lock.location,
            timestampLabel: formatPrototypeTime()
          },
          ...previous
        ].slice(0, 5)
      );
      await logAudit("lock.scan.success", {
        lockId: lock.id,
        location: lock.location,
        scenario: selectedScenario.label
      });
      setStatusMessage({
        tone: "success",
        title: "Scan complete",
        message: `${lock.id} recognized in ${lock.location}.`
      });
    } catch {
      setStatusMessage({
        tone: "warning",
        title: "Scan failed",
        message: "The prototype could not simulate a successful scan."
      });
    } finally {
      setIsScanning(false);
    }
  }

  async function queueLocationSave() {
    const lockId = scannedLock?.id ?? selectedScenario.id;
    const location = scannedLock?.location ?? "Yard B / Row 02 / Inspection table";
    await queueAction("lock.save_location", { lockId, location });
    await logAudit("lock.location.saved", { lockId, location });
    setStatusMessage({
      tone: "success",
      title: "Location saved",
      message: `${lockId} was queued or recorded at ${location}.`
    });
  }

  function advanceScenario() {
    setScenarioIndex((current) => (current + 1) % scanScenarios.length);
    setScannedLock(null);
  }

  function handlePrimaryAction() {
    if (!scannedLock) {
      return;
    }

    if (selectedScenario.nextStepAction === "unlock") {
      navigation.navigate("UnlockForDelivery");
      return;
    }

    navigation.navigate("PlaceInCharger");
  }

  const lockTitle = scannedLock ? `Lock ID: ${scannedLock.id}` : `Ready to scan: ${selectedScenario.label}`;
  const statusText = scannedLock ? `Status: ${scannedLock.status}` : "Status: Waiting for scan";
  const batteryText = scannedLock ? `Battery: ${scannedLock.batteryPercent}%` : "Battery: pending scan";
  const locationText = scannedLock ? `Location: ${scannedLock.location}` : "Location: resolved after scan";
  const scenarioTone = useMemo(() => getScenarioTone(scannedLock?.status), [scannedLock?.status]);

  return (
    <Screen title="Scan Lock" subtitle="Scan the lock QR code or tap NFC to identify the device">
      {statusMessage ? <StatusBanner tone={statusMessage.tone} title={statusMessage.title} message={statusMessage.message} /> : null}
      <TaskHeader
        task="Identify lock and decide next handling step"
        step={scanStepText}
        detail="Use the scan result to determine whether the device should go to charging, shipment handling, or exception review."
      />

      <HelpPanel
        title="Screen Guidance"
        summary="The scan view is a visual prototype. Choose a scenario, simulate a scan, then review the suggested next action."
      >
        <SecondaryButton label="Open Workflow Help" onPress={() => navigation.navigate("Help")} />
      </HelpPanel>

      <Card>
        <View style={[styles.cameraMock, scannedLock ? scenarioTone.cameraStyle : null]}>
          <View style={styles.scannerFrame}>
            <View style={[styles.corner, styles.cornerTopLeft]} />
            <View style={[styles.corner, styles.cornerTopRight]} />
            <View style={[styles.corner, styles.cornerBottomLeft]} />
            <View style={[styles.corner, styles.cornerBottomRight]} />
            <View style={styles.cameraStripTop}>
              <Text style={styles.cameraStripText}>Rear camera</Text>
              <Text style={styles.cameraStripText}>{scannedLock ? "Lock recognized" : "Live scan"}</Text>
            </View>
            <View style={styles.lockScene}>
              <View style={styles.trailerColumnLeft} />
              <View style={styles.trailerColumnRight} />
              <View style={styles.lockBody}>
                <View style={styles.lockShackle} />
                <View style={styles.lockPlate}>
                  <Text style={styles.lockCode}>{scannedLock?.id ?? selectedScenario.id}</Text>
                  <View style={styles.qrBlock}>
                    <View style={styles.qrInset} />
                  </View>
                </View>
              </View>
            </View>
            <Text style={styles.cameraText}>
              {isScanning ? "Scanning..." : scannedLock ? "Scan complete. Lock recognized." : "Align the QR code inside the frame"}
            </Text>
          </View>
        </View>

        {offlineMode ? <Text style={styles.offline}>Offline - actions will queue automatically.</Text> : null}

        <View style={styles.scanFooter}>
          <View style={styles.scenarioCard}>
            <Text style={styles.scenarioLabel}>Active scenario</Text>
            <Text style={styles.scenarioValue}>{selectedScenario.label}</Text>
            <Text style={styles.meta}>{selectedScenario.guidance}</Text>
            {!scannedLock ? <SecondaryButton label="Cycle Scan Scenario" onPress={advanceScenario} /> : null}
          </View>

          {!scannedLock ? (
            <PrimaryButton label={isScanning ? "Scanning Lock..." : "Simulate Successful Scan"} onPress={handleSimulatedScan} disabled={isScanning} />
          ) : null}
        </View>
      </Card>

      <Card>
        <SectionLabel text={scannedLock ? "Recognized Lock" : "Scan Result"} />
        <Text style={styles.lockTitle}>{lockTitle}</Text>
        <View style={styles.detailGrid}>
          <DetailPill label="Battery" value={scannedLock ? `${scannedLock.batteryPercent}%` : "Pending"} />
          <DetailPill label="Status" value={scannedLock ? scannedLock.status : "Waiting"} />
        </View>
        <Text style={styles.meta}>{locationText}</Text>
        {scannedLock?.shipmentId ? <Text style={styles.meta}>Shipment: {scannedLock.shipmentId}</Text> : null}
        <Text style={styles.guidance}>
          {scannedLock
            ? buildPostScanGuidance(scannedLock, selectedScenario.guidance)
            : "Run a scan to reveal lock health, current location, and the next recommended field action."}
        </Text>

        {scannedLock ? <PrimaryButton label={selectedScenario.nextStepLabel} onPress={handlePrimaryAction} /> : null}
        {scannedLock ? <SecondaryButton label="Save Staging Location" onPress={queueLocationSave} /> : null}
      </Card>

      <Card>
        <SectionLabel text="Recent Scan Activity" />
        {scanHistory.length === 0 ? (
          <Text style={styles.historyEmpty}>No simulated scans yet. Run a few scenarios to build activity history.</Text>
        ) : (
          scanHistory.slice(0, 3).map((entry) => (
            <View key={`${entry.lockId}-${entry.timestampLabel}`} style={styles.historyRow}>
              <View style={styles.historyTop}>
                <Text style={styles.historyLockId}>{entry.lockId}</Text>
                <Text style={[styles.historyBadge, getStatusStyle(entry.status)]}>{entry.status}</Text>
              </View>
              <Text style={styles.historyMeta}>{entry.scenarioLabel}</Text>
              <Text style={styles.historyMeta}>{entry.location}</Text>
              <Text style={styles.historyTime}>{entry.timestampLabel}</Text>
            </View>
          ))
        )}
      </Card>
    </Screen>
  );
}

function DetailPill({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailPill}>
      <Text style={styles.detailPillLabel}>{label}</Text>
      <Text style={styles.detailPillValue}>{value}</Text>
    </View>
  );
}

function buildPostScanGuidance(lock: LockDevice, scenarioGuidance: string) {
  if (lock.status === "offline") {
    return "Exception path: this lock is not reporting normally. Route it to investigation or return handling.";
  }

  if (lock.shipmentId) {
    return `Shipment-linked path: ${scenarioGuidance}`;
  }

  if (lock.status === "charging") {
    return "Charging path: confirm the bay and charger bank before sending it back into service.";
  }

  return scenarioGuidance;
}

function getScenarioTone(status: LockDevice["status"] | undefined) {
  switch (status) {
    case "offline":
      return { cameraStyle: styles.cameraAlert };
    case "charging":
      return { cameraStyle: styles.cameraInfo };
    case "online":
      return { cameraStyle: styles.cameraSuccess };
    case "unassigned":
      return { cameraStyle: styles.cameraNeutral };
    default:
      return { cameraStyle: styles.cameraNeutral };
  }
}

function getStatusStyle(status: LockDevice["status"]) {
  switch (status) {
    case "charging":
      return styles.historyCharging;
    case "online":
      return styles.historyOnline;
    case "unassigned":
      return styles.historyUnassigned;
    default:
      return styles.historyOffline;
  }
}

function formatPrototypeTime() {
  return new Date().toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit"
  });
}

const styles = StyleSheet.create({
  cameraMock: {
    borderRadius: 10,
    height: 260,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#cad2db",
    overflow: "hidden"
  },
  cameraSuccess: {
    backgroundColor: "#bfe5cc"
  },
  cameraInfo: {
    backgroundColor: "#cdddf9"
  },
  cameraAlert: {
    backgroundColor: "#f7d1d1"
  },
  cameraNeutral: {
    backgroundColor: "#d8dde4"
  },
  scannerFrame: {
    width: "100%",
    height: "100%",
    justifyContent: "flex-end",
    alignItems: "center",
    backgroundColor: "rgba(16, 25, 40, 0.16)"
  },
  cameraStripTop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 42,
    paddingHorizontal: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "rgba(13, 19, 28, 0.45)"
  },
  cameraStripText: {
    color: "white",
    fontWeight: "700"
  },
  lockScene: {
    width: 180,
    height: 150,
    marginBottom: 42,
    justifyContent: "center",
    alignItems: "center"
  },
  trailerColumnLeft: {
    position: "absolute",
    left: 24,
    top: 0,
    bottom: 0,
    width: 12,
    borderRadius: 999,
    backgroundColor: "#7c8791"
  },
  trailerColumnRight: {
    position: "absolute",
    right: 24,
    top: 0,
    bottom: 0,
    width: 12,
    borderRadius: 999,
    backgroundColor: "#7c8791"
  },
  corner: {
    position: "absolute",
    width: 32,
    height: 32,
    borderColor: "white"
  },
  cornerTopLeft: {
    top: 26,
    left: 26,
    borderTopWidth: 4,
    borderLeftWidth: 4
  },
  cornerTopRight: {
    top: 26,
    right: 26,
    borderTopWidth: 4,
    borderRightWidth: 4
  },
  cornerBottomLeft: {
    bottom: 54,
    left: 26,
    borderBottomWidth: 4,
    borderLeftWidth: 4
  },
  cornerBottomRight: {
    bottom: 54,
    right: 26,
    borderBottomWidth: 4,
    borderRightWidth: 4
  },
  lockBody: {
    alignItems: "center",
    transform: [{ rotate: "-4deg" }]
  },
  lockShackle: {
    width: 68,
    height: 54,
    borderWidth: 8,
    borderBottomWidth: 0,
    borderColor: "#697586",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginBottom: -6
  },
  lockPlate: {
    width: 130,
    height: 120,
    borderRadius: 18,
    backgroundColor: "#1f2d3d",
    borderWidth: 3,
    borderColor: "#6d7b8c",
    alignItems: "center",
    justifyContent: "center",
    padding: 12
  },
  lockCode: {
    color: "white",
    fontWeight: "800",
    marginBottom: 12
  },
  qrBlock: {
    width: 58,
    height: 58,
    backgroundColor: "white",
    padding: 6
  },
  qrInset: {
    flex: 1,
    backgroundColor: "#1b2330",
    borderWidth: 4,
    borderColor: "white"
  },
  cameraText: {
    position: "absolute",
    bottom: 18,
    color: "white",
    fontWeight: "700"
  },
  scenarioLabel: {
    fontSize: 13,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    color: colors.subtext,
    fontWeight: "800"
  },
  scenarioValue: {
    marginTop: 4,
    fontSize: 20,
    fontWeight: "800",
    color: colors.text
  },
  scanFooter: {
    marginTop: 12
  },
  scenarioCard: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.muted,
    padding: 12
  },
  lockTitle: {
    marginTop: 4,
    fontSize: 20,
    fontWeight: "800",
    color: colors.text
  },
  detailGrid: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
    marginBottom: 4
  },
  detailPill: {
    flex: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.muted,
    borderWidth: 1,
    borderColor: colors.border
  },
  detailPillLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.subtext,
    textTransform: "uppercase",
    letterSpacing: 0.3
  },
  detailPillValue: {
    marginTop: 4,
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
    textTransform: "capitalize"
  },
  meta: {
    marginTop: 4,
    color: colors.subtext
  },
  guidance: {
    marginTop: 10,
    color: colors.text,
    lineHeight: 20
  },
  historyEmpty: {
    color: colors.subtext,
    lineHeight: 20
  },
  historyRow: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
    marginTop: 12
  },
  historyTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  historyLockId: {
    fontSize: 17,
    fontWeight: "800",
    color: colors.text
  },
  historyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    color: "white",
    fontWeight: "700",
    textTransform: "capitalize"
  },
  historyCharging: {
    backgroundColor: colors.blue
  },
  historyOnline: {
    backgroundColor: colors.green
  },
  historyOffline: {
    backgroundColor: "#6b7280"
  },
  historyUnassigned: {
    backgroundColor: colors.orange
  },
  historyMeta: {
    marginTop: 4,
    color: colors.subtext
  },
  historyTime: {
    marginTop: 6,
    color: colors.text,
    fontWeight: "600"
  },
  offline: {
    marginTop: 8,
    color: colors.red,
    fontWeight: "700"
  },
});
