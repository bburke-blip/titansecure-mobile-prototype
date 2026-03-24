import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types";
import { Card, PrimaryButton, Screen, SecondaryButton, StatusBanner, TaskHeader } from "../components/Ui";
import { useAppContext } from "../context/AppContext";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "InstallReplacementLock">;

const replacementLocks = ["ORB-10188", "ORB-10189", "ORB-10190"];

export function InstallReplacementLockScreen({ navigation }: Props) {
  const { logAudit } = useAppContext();
  const [replacementIndex, setReplacementIndex] = useState(0);
  const [statusMessage, setStatusMessage] = useState<{ tone: "info" | "success" | "warning"; title: string; message: string } | null>(null);
  const replacementLockId = replacementLocks[replacementIndex];

  async function handleRegister() {
    await logAudit("replacement.new_lock_installed", {
      trailerId: "T0371",
      oldLockId: "ORB-10096",
      replacementLockId
    });
    setStatusMessage({
      tone: "success",
      title: "Replacement lock registered",
      message: `${replacementLockId} has been attached and paired to trailer T0371.`
    });
    navigation.navigate("VerifyReplacement");
  }

  return (
    <Screen title="Install New Lock" subtitle="Attach the replacement lock and register it on site">
      {statusMessage ? <StatusBanner tone={statusMessage.tone} title={statusMessage.title} message={statusMessage.message} /> : null}
      <TaskHeader
        task="Install and register replacement lock"
        step="Step 4 of 7: Attach new device and pair it"
        detail="Use a replacement unit from station inventory, then register it immediately against the trailer."
      />

      <Card>
        <View style={styles.cameraMock}>
          <View style={styles.cameraOverlay}>
            <View style={[styles.corner, styles.cornerTopLeft]} />
            <View style={[styles.corner, styles.cornerTopRight]} />
            <View style={[styles.corner, styles.cornerBottomLeft]} />
            <View style={[styles.corner, styles.cornerBottomRight]} />
            <View style={styles.trailerDoor}>
              <View style={styles.verticalBar} />
              <View style={styles.verticalBarRight} />
              <View style={styles.lockHousing}>
                <View style={styles.lockMount} />
                <View style={styles.lockCore}>
                  <Text style={styles.lockCoreText}>{replacementLockId}</Text>
                </View>
              </View>
            </View>
            <Text style={styles.cameraText}>Align replacement lock with trailer hardware and pairing target</Text>
          </View>
        </View>
        <Text style={styles.title}>Replacement Lock Ready</Text>
        <Text style={styles.meta}>New Lock: {replacementLockId}</Text>
        <Text style={styles.meta}>Trailer: T0371</Text>
        <Text style={styles.meta}>Pairing mode active | Field install capture open</Text>
        <SecondaryButton label="Cycle Replacement Lock" onPress={() => setReplacementIndex((current) => (current + 1) % replacementLocks.length)} />
        <PrimaryButton label="Register New Lock" onPress={() => void handleRegister()} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cameraMock: {
    height: 220,
    borderRadius: 12,
    backgroundColor: "#aeb8c4",
    marginBottom: 12,
    overflow: "hidden"
  },
  cameraOverlay: {
    flex: 1,
    backgroundColor: "rgba(18, 32, 48, 0.18)",
    justifyContent: "center",
    alignItems: "center"
  },
  corner: {
    position: "absolute",
    width: 34,
    height: 34,
    borderColor: "white"
  },
  cornerTopLeft: {
    top: 20,
    left: 20,
    borderTopWidth: 4,
    borderLeftWidth: 4
  },
  cornerTopRight: {
    top: 20,
    right: 20,
    borderTopWidth: 4,
    borderRightWidth: 4
  },
  cornerBottomLeft: {
    bottom: 20,
    left: 20,
    borderBottomWidth: 4,
    borderLeftWidth: 4
  },
  cornerBottomRight: {
    bottom: 20,
    right: 20,
    borderBottomWidth: 4,
    borderRightWidth: 4
  },
  trailerDoor: {
    width: 190,
    height: 160,
    borderRadius: 14,
    backgroundColor: "#d97745",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden"
  },
  verticalBar: {
    position: "absolute",
    left: 56,
    top: 0,
    bottom: 0,
    width: 8,
    backgroundColor: "#a6adb8"
  },
  verticalBarRight: {
    position: "absolute",
    right: 56,
    top: 0,
    bottom: 0,
    width: 8,
    backgroundColor: "#a6adb8"
  },
  lockHousing: {
    width: 92,
    height: 86,
    alignItems: "center",
    justifyContent: "center"
  },
  lockMount: {
    position: "absolute",
    width: 60,
    height: 14,
    backgroundColor: "#8a919d",
    borderRadius: 8
  },
  lockCore: {
    width: 74,
    height: 66,
    borderRadius: 14,
    backgroundColor: "#1f2e3c",
    borderWidth: 3,
    borderColor: "#8793a1",
    justifyContent: "center",
    alignItems: "center"
  },
  lockCoreText: {
    color: "white",
    fontWeight: "800",
    fontSize: 11
  },
  cameraText: {
    position: "absolute",
    bottom: 14,
    color: "white",
    fontWeight: "800"
  },
  title: {
    fontSize: 22,
    fontWeight: "900",
    color: colors.text
  },
  meta: {
    marginTop: 6,
    color: colors.subtext
  }
});
