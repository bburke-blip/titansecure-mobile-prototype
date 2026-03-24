import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types";
import { Card, HelpPanel, PrimaryButton, Screen, SecondaryButton, StatusBanner, TaskHeader } from "../components/Ui";
import { useAppContext } from "../context/AppContext";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "TrailerLocator">;

const recognizedAreas = [
  { zone: "Yard B", marker: "Inspection canopy marker" },
  { zone: "Yard A", marker: "Blue gate beacon" },
  { zone: "Yard C", marker: "Lane 3 overhead sign" }
] as const;

export function TrailerLocatorScreen({ navigation }: Props) {
  const { logAudit } = useAppContext();
  const [recognizedAreaIndex, setRecognizedAreaIndex] = useState(0);
  const [statusMessage, setStatusMessage] = useState<{ tone: "info" | "success" | "warning"; title: string; message: string } | null>(null);
  const recognizedArea = recognizedAreas[recognizedAreaIndex];

  async function handleFindAroundMe() {
    await logAudit("replacement.find_trailer", {
      trailerId: "T0371",
      recognizedArea: recognizedArea.zone,
      targetArea: "Yard A"
    });
    setStatusMessage({
      tone: "info",
      title: "Route updated",
      message:
        recognizedArea.zone === "Yard A"
          ? "You are already in Yard A. Sweep Row 04 and confirm trailer T0371."
          : `You appear to be near ${recognizedArea.zone}. Move toward Yard A, then Row 04 to find trailer T0371.`
    });
  }

  return (
    <Screen title="Locate Trailer" subtitle="Navigate to the trailer before replacing the faulty lock">
      {statusMessage ? <StatusBanner tone={statusMessage.tone} title={statusMessage.title} message={statusMessage.message} /> : null}
      <TaskHeader
        task="Navigate to trailer T0371 for replacement"
        step="Step 2 of 7: Find trailer and confirm old lock"
        detail="Use the recognized yard area and trailer markers to get to the right container before removing the old device."
      />

      <HelpPanel
        title="Screen Guidance"
        summary="Current area is simulated in the prototype."
        detail="Use Find Around Me to generate route guidance to the target trailer."
      >
        <SecondaryButton label="Open Workflow Help" onPress={() => navigation.navigate("Help")} />
      </HelpPanel>

      <Card>
        <Text style={styles.title}>Target Trailer</Text>
        <Text style={styles.meta}>Trailer: T0371</Text>
        <Text style={styles.meta}>Container: ABC1234</Text>
        <Text style={styles.meta}>Target Area: Yard A / Row 04</Text>
        <Text style={styles.meta}>Current Recognized Area: {recognizedArea.zone}</Text>
        <Text style={styles.meta}>Nearby Marker: {recognizedArea.marker}</Text>
        <PrimaryButton label="Find Around Me" onPress={() => void handleFindAroundMe()} />
        <SecondaryButton label="Update Current Area" onPress={() => setRecognizedAreaIndex((current) => (current + 1) % recognizedAreas.length)} />
        <PrimaryButton label="Trailer Located" onPress={() => navigation.navigate("RemoveFaultyLock")} />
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
    marginTop: 6,
    color: colors.subtext
  }
});
