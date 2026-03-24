import { useState } from "react";
import { StyleSheet, Switch, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types";
import { Card, PrimaryButton, Screen, StatusBanner, TaskHeader } from "../components/Ui";
import { useAppContext } from "../context/AppContext";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "UnlockForDelivery">;

export function UnlockForDeliveryScreen({ navigation }: Props) {
  const { logAudit, queueAction, offlineMode } = useAppContext();
  const [inspectLock, setInspectLock] = useState(false);
  const [attachTruck, setAttachTruck] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ tone: "info" | "success" | "warning"; title: string; message: string } | null>(null);

  async function handleUnlock() {
    if (offlineMode) {
      await queueAction("lock.unlock_for_delivery", { lockId: "ORB-A12345" });
    }
    await logAudit("lock.unlock_for_delivery", {
      lockId: "ORB-A12345",
      inspectLock,
      attachTruck,
      engaged
    });
    setStatusMessage({
      tone: "success",
      title: "Lock ready",
      message: "The device is unlocked and ready for driver application."
    });
  }

  return (
    <Screen title="Unlock for Delivery" subtitle="Driver checklist and unlock control">
      {statusMessage ? <StatusBanner tone={statusMessage.tone} title={statusMessage.title} message={statusMessage.message} /> : null}
      <TaskHeader
        task="Prepare lock for outbound delivery handoff"
        step="Delivery workflow: unlock, inspect, and attach"
        detail="Use this step to confirm the lock is ready for the driver before it leaves the yard."
      />
      <Card>
        <View style={styles.hero}>
          <Text style={styles.title}>ORB-A12345</Text>
          <Text style={styles.meta}>Shipment TS-000126 • Yard A / Row 04</Text>
          <View style={styles.summaryRow}>
            <View style={styles.summaryPill}>
              <Text style={styles.summaryLabel}>Battery</Text>
              <Text style={styles.summaryValue}>78%</Text>
            </View>
            <View style={styles.summaryPill}>
              <Text style={styles.summaryLabel}>Last signal</Text>
              <Text style={styles.summaryValue}>5 min ago</Text>
            </View>
          </View>
        </View>

        <SectionLabelText text="Outbound checklist" />
        <View style={styles.toggleRow}>
          <Text style={styles.toggleText}>Inspect lock</Text>
          <Switch value={inspectLock} onValueChange={setInspectLock} />
        </View>
        <View style={styles.toggleRow}>
          <Text style={styles.toggleText}>Attach to truck</Text>
          <Switch value={attachTruck} onValueChange={setAttachTruck} />
        </View>
        <View style={styles.toggleRow}>
          <Text style={styles.toggleText}>Lock engaged</Text>
          <Switch value={engaged} onValueChange={setEngaged} />
        </View>

        <PrimaryButton label="Unlock Device" onPress={handleUnlock} />
        <PrimaryButton label="Continue to Driver Handoff" onPress={() => navigation.navigate("DriverInspectApply")} />
      </Card>
    </Screen>
  );
}

function SectionLabelText({ text }: { text: string }) {
  return <Text style={styles.sectionLabel}>{text}</Text>;
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: 12,
    backgroundColor: colors.muted,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    marginBottom: 12
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text
  },
  meta: {
    color: colors.subtext,
    marginTop: 4
  },
  summaryRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12
  },
  summaryPill: {
    flex: 1,
    borderRadius: 10,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 10
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.subtext,
    textTransform: "uppercase"
  },
  summaryValue: {
    marginTop: 4,
    fontSize: 16,
    fontWeight: "800",
    color: colors.text
  },
  sectionLabel: {
    marginBottom: 4,
    color: colors.text,
    fontSize: 15,
    fontWeight: "800"
  },
  toggleRow: {
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  toggleText: {
    color: colors.text,
    fontWeight: "600"
  }
});
