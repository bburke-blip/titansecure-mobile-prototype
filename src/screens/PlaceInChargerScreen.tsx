import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types";
import { Card, PrimaryButton, Screen, SecondaryButton, SectionLabel, TaskHeader } from "../components/Ui";
import { useAppContext } from "../context/AppContext";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "PlaceInCharger">;

export function PlaceInChargerScreen({ navigation }: Props) {
  const { logAudit } = useAppContext();
  const [slot, setSlot] = useState("Slot 3");

  async function handleConfirm() {
    await logAudit("lock.placed_in_charger", { lockId: "ORB-A12345", slot });
    navigation.navigate("PlaceConfirmation");
  }

  return (
    <Screen title="Place in Charger" subtitle="Capture charger slot for chain-of-custody">
      <TaskHeader
        task="Move lock into charging inventory"
        step="Step 2 of 3: Confirm charger bay placement"
        detail="Record the charger slot so the next worker can locate this lock quickly and the custody trail stays intact."
      />
      <Card>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>Ready for charger placement</Text>
          <Text style={styles.lockText}>ORB-A12345</Text>
          <View style={styles.heroGrid}>
            <View style={styles.heroPill}>
              <Text style={styles.heroPillLabel}>Battery</Text>
              <Text style={styles.heroPillValue}>78%</Text>
            </View>
            <View style={styles.heroPill}>
              <Text style={styles.heroPillLabel}>Recommended bay</Text>
              <Text style={styles.heroPillValue}>Bank 2</Text>
            </View>
          </View>
        </View>

        <SectionLabel text="Charger Slot" />
        <TextInput style={styles.input} value={slot} onChangeText={setSlot} />
        <Text style={styles.audit}>Audit trail will capture worker, time, and location automatically.</Text>
        <PrimaryButton label="Confirm Placement" onPress={handleConfirm} />
        <SecondaryButton label="Use Suggested Slot: Slot 3" onPress={() => setSlot("Slot 3")} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: 12,
    backgroundColor: colors.muted,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    marginBottom: 4
  },
  eyebrow: {
    color: colors.subtext,
    textTransform: "uppercase",
    fontWeight: "800",
    fontSize: 12,
    letterSpacing: 0.4
  },
  lockText: {
    marginTop: 4,
    marginBottom: 10,
    color: colors.text,
    fontWeight: "800",
    fontSize: 22
  },
  heroGrid: {
    flexDirection: "row",
    gap: 8
  },
  heroPill: {
    flex: 1,
    borderRadius: 10,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 10
  },
  heroPillLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.subtext,
    textTransform: "uppercase"
  },
  heroPillValue: {
    marginTop: 4,
    fontSize: 16,
    fontWeight: "800",
    color: colors.text
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: "white",
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  audit: {
    marginTop: 10,
    color: colors.subtext,
    fontSize: 12,
    lineHeight: 18
  }
});
