import { useState } from "react";
import { StyleSheet, Switch, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types";
import { Card, PrimaryButton, Screen, StatusBanner, TaskHeader } from "../components/Ui";
import { useAppContext } from "../context/AppContext";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "RemoveFaultyLock">;

export function RemoveFaultyLockScreen({ navigation }: Props) {
  const { logAudit } = useAppContext();
  const [confirmedTrailer, setConfirmedTrailer] = useState(true);
  const [confirmedOldLock, setConfirmedOldLock] = useState(true);
  const [oldLockRemoved, setOldLockRemoved] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ tone: "info" | "success" | "warning"; title: string; message: string } | null>(null);

  async function handleContinue() {
    await logAudit("replacement.old_lock_removed", {
      trailerId: "T0371",
      oldLockId: "ORB-10096",
      confirmedTrailer,
      confirmedOldLock,
      oldLockRemoved
    });
    setStatusMessage({
      tone: "success",
      title: "Old lock removed",
      message: "Faulty lock ORB-10096 has been removed. Install the replacement device next."
    });
    navigation.navigate("InstallReplacementLock");
  }

  return (
    <Screen title="Remove Faulty Lock" subtitle="Confirm the trailer and remove the old lock before installation">
      {statusMessage ? <StatusBanner tone={statusMessage.tone} title={statusMessage.title} message={statusMessage.message} /> : null}
      <TaskHeader
        task="Remove faulty lock from trailer"
        step="Step 3 of 7: Confirm old device and remove it"
        detail="Verify the trailer and old lock ID before taking the failed unit off the door hardware."
      />

      <Card>
        <Text style={styles.title}>Old Lock ORB-10096</Text>
        <Text style={styles.meta}>Trailer: T0371</Text>
        <Text style={styles.meta}>Container: ABC1234</Text>
        <ToggleRow label="Trailer confirmed" value={confirmedTrailer} onChange={setConfirmedTrailer} />
        <ToggleRow label="Old lock ID confirmed" value={confirmedOldLock} onChange={setConfirmedOldLock} />
        <ToggleRow label="Old lock removed" value={oldLockRemoved} onChange={setOldLockRemoved} />
        <PrimaryButton label="Continue To Install New Lock" onPress={() => void handleContinue()} disabled={!confirmedTrailer || !confirmedOldLock || !oldLockRemoved} />
      </Card>
    </Screen>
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

const styles = StyleSheet.create({
  title: {
    fontSize: 22,
    fontWeight: "900",
    color: colors.text
  },
  meta: {
    marginTop: 6,
    color: colors.subtext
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
