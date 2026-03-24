import { StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types";
import { Card, HelpPanel, PrimaryButton, Screen, SecondaryButton } from "../components/Ui";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "InTransitMap">;

const routeStops = [
  "Current location: Aurora, IL",
  "Checkpoint: I-88 corridor",
  "Destination geofence: Chicago, IL"
];

export function InTransitMapScreen({ navigation }: Props) {
  return (
    <Screen title="In Transit Map" subtitle="Telemetry and geofence monitoring active." scroll={false}>
      <HelpPanel
        title="Screen Guidance"
        summary="This is a route-monitoring concept screen for the prototype."
        detail="On web it shows a static trip preview; on mobile it can show native tiles if a map key is configured."
      >
        <SecondaryButton label="Open Workflow Help" onPress={() => navigation.navigate("Help")} />
      </HelpPanel>

      <Card>
        <Text style={styles.unit}>Unit #1045</Text>
        <Text style={styles.meta}>Speed: 58 mph | Last update: 2 minutes ago</Text>
      </Card>

      <Card>
        <Text style={styles.fallbackTitle}>Route preview</Text>
        <Text style={styles.meta}>Web demo mode shows the trip summary instead of live native map tiles.</Text>
        {routeStops.map((stop) => (
          <View key={stop} style={styles.routeRow}>
            <View style={styles.dot} />
            <Text style={styles.routeStop}>{stop}</Text>
          </View>
        ))}
      </Card>

      <Card>
        <Text style={styles.events}>3 events pending review</Text>
        <PrimaryButton label="Continue to Arrival Check" onPress={() => navigation.navigate("ArrivalCheck")} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  unit: {
    fontSize: 26,
    fontWeight: "800",
    color: colors.text
  },
  meta: {
    marginTop: 4,
    color: colors.subtext
  },
  events: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text
  },
  fallbackTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 6
  },
  routeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.blue,
    marginRight: 10
  },
  routeStop: {
    color: colors.text
  }
});
