import { useMemo, useState } from "react";
import { StyleSheet, Switch, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types";
import { Card, HelpPanel, PrimaryButton, Screen, SecondaryButton, StatusBanner, TaskHeader } from "../components/Ui";
import { useAppContext } from "../context/AppContext";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "VerifyReplacement">;

export function VerifyReplacementScreen({ navigation }: Props) {
  const { logAudit } = useAppContext();
  const [batteryGood, setBatteryGood] = useState(true);
  const [signalStrong, setSignalStrong] = useState(true);
  const [secured, setSecured] = useState(true);
  const [statusMessage, setStatusMessage] = useState<{ tone: "info" | "success" | "warning"; title: string; message: string } | null>(null);

  async function handleVerify() {
    await logAudit("replacement.verified", {
      replacementLockId: "ORB-10188",
      batteryGood,
      signalStrong,
      secured
    });
    setStatusMessage({
      tone: "success",
      title: "Replacement verified",
      message: "Battery, signal, and secure state have been confirmed for the new lock."
    });
  }

  return (
    <Screen title="Verify Replacement" subtitle="Confirm the replacement lock is connected and secured">
      {statusMessage ? <StatusBanner tone={statusMessage.tone} title={statusMessage.title} message={statusMessage.message} /> : null}
      <TaskHeader
        task="Verify replacement lock status on site"
        step="Step 5 of 7: Confirm signal and secure state"
        detail="Before leaving the trailer, validate that the new device is connected, reporting healthy battery, and physically secured."
      />

      <HelpPanel
        title="Screen Guidance"
        summary="This is the replacement verification concept."
        detail="The status panel shows the kind of battery, signal, and secure-state confirmation the finished product should surface before trailer release."
      >
        <SecondaryButton label="Open Workflow Help" onPress={() => navigation.navigate("Help")} />
      </HelpPanel>

      <Card>
        <View style={styles.signalPanel}>
          <View style={styles.signalOverlay}>
            <Text style={styles.signalLabel}>Live replacement status</Text>
            <Text style={styles.title}>ORB-10188 assigned to T0371</Text>
            <View style={styles.readingRow}>
              <ReadingCard label="Battery" value={batteryGood ? "92%" : "18%"} tone={batteryGood ? "healthy" : "warning"} />
              <ReadingCard label="Signal" value={signalStrong ? "Strong" : "Weak"} tone={signalStrong ? "healthy" : "warning"} />
              <ReadingCard label="Secure" value={secured ? "Confirmed" : "Needs check"} tone={secured ? "healthy" : "warning"} />
            </View>
            <Text style={styles.signalDetail}>
              {buildVerificationSummary(batteryGood, signalStrong, secured)}
            </Text>
          </View>
        </View>

        <ToggleRow label="Battery good" value={batteryGood} onChange={setBatteryGood} />
        <ToggleRow label="Signal strong" value={signalStrong} onChange={setSignalStrong} />
        <ToggleRow label="Secured" value={secured} onChange={setSecured} />
        <PrimaryButton label="Verify Status" onPress={() => void handleVerify()} />
        <PrimaryButton label="Return Old Lock To Charger" onPress={() => navigation.navigate("ReturnOldLock")} />
        <SecondaryButton
          label="Escalate Issue"
          onPress={() =>
            setStatusMessage({
              tone: "warning",
              title: "Escalation held in prototype",
              message: "In production, this would open a fault escalation tied to the replacement task."
            })
          }
        />
      </Card>
    </Screen>
  );
}

function ReadingCard({ label, value, tone }: { label: string; value: string; tone: "healthy" | "warning" }) {
  const toneStyle = useMemo(() => (tone === "healthy" ? styles.readingHealthy : styles.readingWarning), [tone]);
  const toneTextStyle = useMemo(() => (tone === "healthy" ? styles.readingHealthyText : styles.readingWarningText), [tone]);

  return (
    <View style={[styles.readingCard, toneStyle]}>
      <Text style={styles.readingLabel}>{label}</Text>
      <Text style={[styles.readingValue, toneTextStyle]}>{value}</Text>
    </View>
  );
}

function ToggleRow({ label, value, onChange }: { label: string; value: boolean; onChange: (value: boolean) => void }) {
  return (
    <View style={styles.toggleRow}>
      <Text style={styles.toggleLabel}>{label}</Text>
      <Switch value={value} onValueChange={onChange} />
    </View>
  );
}

function buildVerificationSummary(batteryGood: boolean, signalStrong: boolean, secured: boolean) {
  if (batteryGood && signalStrong && secured) {
    return "All field checks are healthy. The replacement lock is reporting correctly and the trailer can return to service.";
  }

  const issues = [
    batteryGood ? null : "battery health needs attention",
    signalStrong ? null : "wireless signal is weak",
    secured ? null : "physical secure check is incomplete"
  ].filter(Boolean);

  return `Hold trailer release until ${issues.join(", ")}.`;
}

const styles = StyleSheet.create({
  signalPanel: {
    height: 210,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#d9e1ea",
    marginBottom: 4
  },
  signalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    padding: 18,
    backgroundColor: "rgba(18, 28, 38, 0.28)"
  },
  signalLabel: {
    color: "white",
    fontWeight: "700",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginBottom: 8
  },
  title: {
    fontSize: 22,
    fontWeight: "900",
    color: "white"
  },
  readingRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 14
  },
  readingCard: {
    flex: 1,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 12
  },
  readingHealthy: {
    backgroundColor: "rgba(229, 247, 237, 0.94)"
  },
  readingWarning: {
    backgroundColor: "rgba(255, 240, 229, 0.94)"
  },
  readingLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.subtext,
    textTransform: "uppercase",
    letterSpacing: 0.3
  },
  readingValue: {
    marginTop: 4,
    fontSize: 18,
    fontWeight: "900"
  },
  readingHealthyText: {
    color: colors.green
  },
  readingWarningText: {
    color: colors.orange
  },
  signalDetail: {
    marginTop: 14,
    color: "white",
    lineHeight: 20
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
  toggleLabel: {
    color: colors.text,
    fontWeight: "600"
  }
});
