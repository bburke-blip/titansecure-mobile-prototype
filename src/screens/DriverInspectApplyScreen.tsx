import { useState } from "react";
import { StyleSheet, Switch, Text, TextInput, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types";
import { Card, PrimaryButton, Screen, SectionLabel, TaskHeader } from "../components/Ui";
import { useAppContext } from "../context/AppContext";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "DriverInspectApply">;

export function DriverInspectApplyScreen({ navigation }: Props) {
  const { logAudit } = useAppContext();
  const [truckId, setTruckId] = useState("");
  const [odometer, setOdometer] = useState("");
  const [sealIntact, setSealIntact] = useState(true);
  const [noDamage, setNoDamage] = useState(true);
  const [lockEngaged, setLockEngaged] = useState(true);

  async function handleConfirm() {
    await logAudit("driver.lock_applied", {
      lockId: "ORB-A12345",
      truckId,
      odometer,
      sealIntact,
      noDamage,
      lockEngaged
    });
    navigation.navigate("InTransitMap");
  }

  return (
    <Screen title="Apply Lock to Truck" subtitle="Capture delivery integrity and handoff evidence.">
      <TaskHeader
        task="Document lock handoff at the trailer"
        step="Step 3 of 4: Confirm install evidence before departure"
        detail="Record the truck reference, visually confirm the seal area, and verify the lock is fully engaged before releasing the load."
      />

      <Card>
        <View style={styles.photoMock}>
          <View style={styles.photoOverlay}>
            <View style={[styles.captureCorner, styles.captureTopLeft]} />
            <View style={[styles.captureCorner, styles.captureTopRight]} />
            <View style={[styles.captureCorner, styles.captureBottomLeft]} />
            <View style={[styles.captureCorner, styles.captureBottomRight]} />
            <View style={styles.trailerPanel}>
              <View style={styles.verticalBar} />
              <View style={styles.verticalBarRight} />
              <View style={styles.lockHousing}>
                <View style={styles.lockIndicator} />
                <View style={styles.lockPlate}>
                  <Text style={styles.lockId}>ORB-A12345</Text>
                </View>
              </View>
            </View>
            <Text style={styles.photoText}>Frame the installed lock and trailer seal area</Text>
          </View>
        </View>

        <SectionLabel text="Truck ID" />
        <TextInput style={styles.input} value={truckId} onChangeText={setTruckId} placeholder="Truck ID" />

        <SectionLabel text="Odometer (Optional)" />
        <TextInput style={styles.input} value={odometer} onChangeText={setOdometer} placeholder="Odometer" keyboardType="numeric" />

        <ToggleRow label="Seal intact" value={sealIntact} onChange={setSealIntact} />
        <ToggleRow label="No damage" value={noDamage} onChange={setNoDamage} />
        <ToggleRow label="Lock engaged" value={lockEngaged} onChange={setLockEngaged} />

        <PrimaryButton label="Confirm Applied" onPress={handleConfirm} />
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
  photoMock: {
    height: 210,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#d7dde3",
    marginBottom: 4
  },
  photoOverlay: {
    flex: 1,
    backgroundColor: "rgba(18, 28, 38, 0.18)",
    justifyContent: "center",
    alignItems: "center"
  },
  captureCorner: {
    position: "absolute",
    width: 28,
    height: 28,
    borderColor: "white"
  },
  captureTopLeft: {
    top: 18,
    left: 18,
    borderTopWidth: 4,
    borderLeftWidth: 4
  },
  captureTopRight: {
    top: 18,
    right: 18,
    borderTopWidth: 4,
    borderRightWidth: 4
  },
  captureBottomLeft: {
    bottom: 18,
    left: 18,
    borderBottomWidth: 4,
    borderLeftWidth: 4
  },
  captureBottomRight: {
    bottom: 18,
    right: 18,
    borderBottomWidth: 4,
    borderRightWidth: 4
  },
  trailerPanel: {
    width: 170,
    height: 150,
    borderRadius: 16,
    backgroundColor: "#bcc6d0",
    alignItems: "center",
    justifyContent: "center"
  },
  verticalBar: {
    position: "absolute",
    left: 44,
    top: 10,
    bottom: 10,
    width: 10,
    borderRadius: 6,
    backgroundColor: "#7d8792"
  },
  verticalBarRight: {
    position: "absolute",
    right: 44,
    top: 10,
    bottom: 10,
    width: 10,
    borderRadius: 6,
    backgroundColor: "#7d8792"
  },
  lockHousing: {
    width: 112,
    height: 76,
    borderRadius: 14,
    backgroundColor: "#202c37",
    borderWidth: 3,
    borderColor: "#7c8895",
    justifyContent: "center",
    alignItems: "center"
  },
  lockIndicator: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 12,
    height: 12,
    borderRadius: 999,
    backgroundColor: "#2fa84f"
  },
  lockPlate: {
    borderRadius: 10,
    backgroundColor: "#eff2f5",
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  lockId: {
    color: "#19232d",
    fontWeight: "900"
  },
  photoText: {
    position: "absolute",
    bottom: 16,
    color: "white",
    fontWeight: "800"
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: "white",
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  toggleRow: {
    marginTop: 10,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  toggleLabel: {
    fontWeight: "600",
    color: colors.text
  }
});
