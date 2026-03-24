import { Platform, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from "react-native-maps";
import type { RootStackParamList } from "../types";
import { Card, HelpPanel, PrimaryButton, Screen, SecondaryButton } from "../components/Ui";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "InTransitMap">;

const routePath = [
  { latitude: 41.7606, longitude: -88.3201 },
  { latitude: 41.78, longitude: -88.2 },
  { latitude: 41.81, longitude: -88.08 }
];

const configuredMapsKey =
  Platform.OS === "android"
    ? process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_ANDROID
    : process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_IOS;

const hasConfiguredMapsKey = Boolean(
  configuredMapsKey && configuredMapsKey !== "debug-placeholder" && configuredMapsKey !== "replace_me"
);

export function InTransitMapScreen({ navigation }: Props) {
  return (
    <Screen title="In Transit Map" subtitle="Telemetry and geofence monitoring active." scroll={false}>
      <HelpPanel
        title="Screen Guidance"
        summary="This screen demonstrates in-transit visibility."
        detail="When a map key is configured it can render native map tiles; otherwise it falls back to a static route summary for the prototype."
      >
        <SecondaryButton label="Open Workflow Help" onPress={() => navigation.navigate("Help")} />
      </HelpPanel>

      <Card>
        <Text style={styles.unit}>Unit #1045</Text>
        <Text style={styles.meta}>Speed: 58 mph | Last update: 2 minutes ago</Text>
      </Card>

      {hasConfiguredMapsKey ? (
        <View style={styles.mapWrap}>
          <MapView
            provider={PROVIDER_GOOGLE}
            style={StyleSheet.absoluteFill}
            initialRegion={{
              latitude: 41.78,
              longitude: -88.2,
              latitudeDelta: 0.25,
              longitudeDelta: 0.25
            }}
          >
            <Marker coordinate={routePath[0]} title="Current Location" />
            <Polyline coordinates={routePath} strokeColor={colors.blue} strokeWidth={5} />
          </MapView>
        </View>
      ) : (
        <Card>
          <Text style={styles.fallbackTitle}>Map preview unavailable</Text>
          <Text style={styles.meta}>Add a Google Maps API key to enable live map tiles in this prototype.</Text>
          <Text style={styles.routeStop}>Current location: Aurora, IL</Text>
          <Text style={styles.routeStop}>Checkpoint: I-88 corridor</Text>
          <Text style={styles.routeStop}>Destination geofence: Chicago, IL</Text>
        </Card>
      )}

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
  mapWrap: {
    flex: 1,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
    minHeight: 320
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
  routeStop: {
    color: colors.text,
    marginTop: 6
  }
});
