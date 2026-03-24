import { StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types";
import { Card, HelpPanel, PrimaryButton, Screen, SecondaryButton } from "../components/Ui";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "ArrivalCheck">;

const events = [
  "12:15 PM - Geofence Entered",
  "11:58 AM - Unlock Attempt Failed",
  "11:45 AM - Lock Tamper Alert",
  "11:30 AM - Departed Facility"
];

export function ArrivalCheckScreen({ navigation }: Props) {
  return (
    <Screen title="Arrival at Destination" subtitle="TS-000123 arrived">
      <HelpPanel
        title="Screen Guidance"
        summary="This is the destination decision point."
        detail="Use the standard path when the load arrives cleanly, or open an investigation if there are lock or shipment issues."
      >
        <SecondaryButton label="Open Workflow Help" onPress={() => navigation.navigate("Help")} />
      </HelpPanel>

      <View style={styles.row}>
        <Card>
          <Text style={styles.noIssueTitle}>No issues</Text>
          <PrimaryButton label="Unlock and Return" onPress={() => navigation.navigate("UnlockReturn")} />
        </Card>
        <Card>
          <Text style={styles.issueTitle}>Issue detected</Text>
          <PrimaryButton label="Open Investigation" onPress={() => navigation.navigate("InvestigationForm")} danger />
        </Card>
      </View>

      <Card>
        <Text style={styles.eventsTitle}>Recent Events</Text>
        {events.map((item) => (
          <View key={item} style={styles.eventRow}>
            <Text style={styles.eventText}>{item}</Text>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 8
  },
  noIssueTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.green
  },
  issueTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.red
  },
  eventsTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 8
  },
  eventRow: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: 10
  },
  eventText: {
    color: colors.text
  }
});
