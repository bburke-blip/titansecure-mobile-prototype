import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types";
import { Card, HelpPanel, PrimaryButton, Screen, SecondaryButton, StatusBanner, TaskHeader } from "../components/Ui";
import { useAppContext } from "../context/AppContext";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "ReplacementTask">;

export function ReplacementTaskScreen({ navigation }: Props) {
  const { logAudit } = useAppContext();
  const [statusMessage, setStatusMessage] = useState<{ tone: "info" | "success" | "warning"; title: string; message: string } | null>(null);

  async function acceptTask() {
    await logAudit("replacement.task_accepted", {
      trailerId: "T0371",
      oldLockId: "ORB-10096",
      alertType: "low_battery"
    });
    setStatusMessage({
      tone: "success",
      title: "Task accepted",
      message: "Replacement task assigned for trailer T0371. Proceed to the trailer location."
    });
    navigation.navigate("TrailerLocator");
  }

  return (
    <Screen title="Replacement Task" subtitle="Low battery lock alert assigned to dock worker">
      {statusMessage ? <StatusBanner tone={statusMessage.tone} title={statusMessage.title} message={statusMessage.message} /> : null}
      <TaskHeader
        task="Replace low-power GPS lock on active trailer"
        step="Step 1 of 7: Review alert and accept task"
        detail="Confirm the affected trailer, old lock ID, and replacement priority before heading into the yard."
      />

      <HelpPanel
        title="Need Help?"
        summary="This screen starts the replacement workflow shown in the prototype."
        detail="Open the workflow guide if you want to review the full replacement sequence before accepting the task."
      >
        <SecondaryButton label="Open Workflow Help" onPress={() => navigation.navigate("Help")} />
      </HelpPanel>

      <Card>
        <Text style={styles.alertTitle}>Low Lock Battery Alert</Text>
        <Text style={styles.meta}>Trailer: T0371</Text>
        <Text style={styles.meta}>Container: ABC1234</Text>
        <Text style={styles.meta}>Old Lock: ORB-10096</Text>
        <Text style={styles.meta}>Priority: Replace before outbound release</Text>
        <PrimaryButton label="Accept Task" onPress={() => void acceptTask()} />
        <SecondaryButton
          label="Dismiss For Now"
          onPress={() =>
            setStatusMessage({
              tone: "info",
              title: "Task kept in queue",
              message: "The replacement alert remains visible for reassignment or later action."
            })
          }
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  alertTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: colors.text
  },
  meta: {
    marginTop: 6,
    color: colors.subtext
  },
});
