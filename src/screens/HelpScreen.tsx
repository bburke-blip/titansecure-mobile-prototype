import { StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types";
import { Card, PrimaryButton, Screen, SecondaryButton, SectionLabel, TaskHeader } from "../components/Ui";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "Help">;

export function HelpScreen({ navigation }: Props) {
  return (
    <Screen title="Help And Workflow Guide" subtitle="Use this screen to explain what the prototype is showing and how a dock worker moves through it.">
      <TaskHeader
        task="Orient the user before they explore the prototype"
        step="Start here if a screen or button feels unclear"
        detail="This guide explains the intended user flows, what is simulated, and which prototype features are visual demonstrations rather than live integrations."
      />

      <Card>
        <SectionLabel text="Primary Dock Worker Flows" />
        <FlowRow
          title="1. Scan and stage a lock"
          body="Scan Lock -> review the recognized device -> send it to charging or save its staging location."
        />
        <FlowRow
          title="2. Assign a lock to a shipment"
          body="Scan Lock -> Place In Charger or Add Lock To Shipment -> open the shipment lock view."
        />
        <FlowRow
          title="3. Handle a critical replacement"
          body="Replacement Task -> Locate Trailer -> Remove Faulty Lock -> Install New Lock -> Verify Replacement -> Return Old Lock."
        />
        <FlowRow
          title="4. Find a lock in the yard"
          body="Open a lock list -> Find in Yard -> review the Prototype Yard Map -> use Find Around Me for the suggested route."
        />
      </Card>

      <Card>
        <SectionLabel text="What The Prototype Map Means" />
        <Text style={styles.bodyText}>
          The yard map is a visual product concept, not a live GPS map. It is there to show how the app could guide a dock worker through a large yard without forcing them to read a giant list of locks.
        </Text>
        <View style={styles.helpPanel}>
          <Text style={styles.helpLabel}>Update Current Area</Text>
          <Text style={styles.helpText}>Simulates where the worker is currently standing in the yard.</Text>
          <Text style={styles.helpLabel}>Find Around Me</Text>
          <Text style={styles.helpText}>Generates a prototype route from the worker's current area to the selected lock.</Text>
          <Text style={styles.helpLabel}>Prototype Yard Map</Text>
          <Text style={styles.helpText}>Shows the current area, target lock area, and a suggested route for client review.</Text>
        </View>
      </Card>

      <Card>
        <SectionLabel text="What Is Simulated" />
        <Text style={styles.bodyText}>Some features are intentionally mocked so we can evaluate workflow and screen design before final integrations are built.</Text>
        <View style={styles.helpPanel}>
          <Text style={styles.helpText}>Scan results are simulated to show likely lock states and next actions.</Text>
          <Text style={styles.helpText}>The yard map and location recognition are visual prototypes, not live location services.</Text>
          <Text style={styles.helpText}>Some buttons confirm a concept with in-app feedback instead of opening a finished backend workflow.</Text>
        </View>
      </Card>

      <Card>
        <SectionLabel text="Where To Start In A Demo" />
        <Text style={styles.bodyText}>For client review, the strongest starting points are the dock-worker home screen, the critical replacement task, and the lock locator with the map.</Text>
        <PrimaryButton label="Go To Dock Work Queue" onPress={() => navigation.navigate("Home")} />
        <SecondaryButton label="Open Replacement Task" onPress={() => navigation.navigate("ReplacementTask")} />
      </Card>
    </Screen>
  );
}

function FlowRow({ title, body }: { title: string; body: string }) {
  return (
    <View style={styles.flowRow}>
      <Text style={styles.flowTitle}>{title}</Text>
      <Text style={styles.flowBody}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flowRow: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 10,
    marginTop: 10
  },
  flowTitle: {
    color: colors.text,
    fontWeight: "800",
    fontSize: 16
  },
  flowBody: {
    marginTop: 4,
    color: colors.subtext,
    lineHeight: 20
  },
  bodyText: {
    color: colors.text,
    lineHeight: 21
  },
  helpPanel: {
    marginTop: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.muted,
    padding: 12
  },
  helpLabel: {
    color: colors.text,
    fontWeight: "800",
    marginTop: 8
  },
  helpText: {
    color: colors.subtext,
    lineHeight: 20,
    marginTop: 2
  }
});
