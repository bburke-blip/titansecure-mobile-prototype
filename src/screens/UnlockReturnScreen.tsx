import { useState } from "react";
import { StyleSheet, Text } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types";
import { Card, HelpPanel, PrimaryButton, Screen, SecondaryButton, StatusBanner, TaskHeader } from "../components/Ui";
import { useAppContext } from "../context/AppContext";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "UnlockReturn">;

export function UnlockReturnScreen({ navigation }: Props) {
  const { logAudit } = useAppContext();
  const [statusMessage, setStatusMessage] = useState<{ tone: "success"; title: string; message: string } | null>(null);

  async function handleReturn() {
    await logAudit("lock.unlock_and_return", { lockId: "ORB-A12345" });
    setStatusMessage({
      tone: "success",
      title: "Return created",
      message: "The lock has been unlocked and moved into return processing."
    });
    navigation.navigate("Profile");
  }

  return (
    <Screen title="Unlock and Return" subtitle="Return lock to Loss Prevention custody.">
      {statusMessage ? <StatusBanner tone={statusMessage.tone} title={statusMessage.title} message={statusMessage.message} /> : null}
      <TaskHeader
        task="Transfer lock into controlled return processing"
        step="Use this when a lock should leave active shipment service"
        detail="This prototype step covers the unlock and return handoff for investigated, damaged, or removed locks."
      />
      <HelpPanel
        title="Screen Guidance"
        summary="This path ends the active workflow for the lock."
        detail="Use it when the lock should return to Loss Prevention custody instead of staying in shipment service."
      />

      <Card>
        <Text style={styles.text}>This will unlock ORB-A12345 and mark it for return processing.</Text>
        <PrimaryButton label="Unlock and Create Return" onPress={handleReturn} />
        <SecondaryButton label="Cancel" onPress={() => navigation.goBack()} />
        <Text style={styles.audit}>Audit saved: user, timestamp, GPS, photo (if any)</Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  text: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "600"
  },
  audit: {
    marginTop: 12,
    color: colors.subtext,
    fontSize: 12
  }
});
