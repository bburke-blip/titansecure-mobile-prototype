import { useState } from "react";
import { StyleSheet, Text, TextInput } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types";
import { Card, PrimaryButton, Screen, StatusBanner, TaskHeader } from "../components/Ui";
import { useAppContext } from "../context/AppContext";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "ReturnOldLock">;

export function ReturnOldLockScreen({ navigation }: Props) {
  const { logAudit } = useAppContext();
  const [slot, setSlot] = useState("Charger Bay 3");
  const [statusMessage, setStatusMessage] = useState<{ tone: "info" | "success" | "warning"; title: string; message: string } | null>(null);

  async function handleReturn() {
    await logAudit("replacement.old_lock_returned", {
      oldLockId: "ORB-10096",
      slot
    });
    setStatusMessage({
      tone: "success",
      title: "Old lock returned",
      message: `Faulty lock ORB-10096 has been routed back to ${slot}.`
    });
    navigation.navigate("ReplacementComplete");
  }

  return (
    <Screen title="Return Old Lock" subtitle="Send the removed lock back to charging or service handling">
      {statusMessage ? <StatusBanner tone={statusMessage.tone} title={statusMessage.title} message={statusMessage.message} /> : null}
      <TaskHeader
        task="Return removed lock to station inventory"
        step="Step 6 of 7: Route old device back to charger"
        detail="The removed lock should be captured back into station handling so it can be recharged, repaired, or retired."
      />

      <Card>
        <Text style={styles.title}>Old Lock ORB-10096</Text>
        <Text style={styles.meta}>Return destination</Text>
        <TextInput style={styles.input} value={slot} onChangeText={setSlot} />
        <PrimaryButton label="Return To Charger" onPress={() => void handleReturn()} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 22,
    fontWeight: "900",
    color: colors.text
  },
  meta: {
    marginTop: 8,
    color: colors.subtext
  },
  input: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: "white",
    paddingHorizontal: 12,
    paddingVertical: 10
  }
});
