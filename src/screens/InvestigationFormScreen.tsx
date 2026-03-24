import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types";
import { Card, HelpPanel, PrimaryButton, Screen, SectionLabel, SecondaryButton, StatusBanner, TaskHeader } from "../components/Ui";
import { apiClient } from "../services/api";
import { useAppContext } from "../context/AppContext";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "InvestigationForm">;

const issueTypes = ["Cut", "Tamper", "Unlock Failure", "Battery Fault"];
const teams = ["Loss Prevention", "Operations", "Security Engineering"];

export function InvestigationFormScreen({ navigation }: Props) {
  const { logAudit } = useAppContext();
  const [issueIndex, setIssueIndex] = useState(0);
  const [teamIndex, setTeamIndex] = useState(0);
  const [notes, setNotes] = useState("");
  const [statusMessage, setStatusMessage] = useState<{ tone: "success"; title: string; message: string } | null>(null);

  async function handleSubmit() {
    const ticket = await apiClient.submitInvestigation({
      lockId: "ORB-A12345",
      issueType: issueTypes[issueIndex],
      notes,
      assignedTo: teams[teamIndex]
    });

    await logAudit("investigation.created", {
      ticketId: ticket.id,
      lockId: ticket.lockId,
      issueType: ticket.issueType
    });

    setStatusMessage({
      tone: "success",
      title: "Investigation created",
      message: `Ticket ${ticket.id} was created and assigned to ${teams[teamIndex]}.`
    });
  }

  return (
    <Screen title="Investigate Lock ORB-A12345" subtitle="Capture issue evidence and assign ownership.">
      {statusMessage ? <StatusBanner tone={statusMessage.tone} title={statusMessage.title} message={statusMessage.message} /> : null}
      <TaskHeader
        task="Capture issue evidence and assign ownership"
        step="Use this when a lock or arrival event needs follow-up"
        detail="The prototype shows how issue type, photos, notes, and team assignment could be captured in one field workflow."
      />
      <HelpPanel
        title="Screen Guidance"
        summary="This is a prototype investigation intake form."
        detail="It is meant to show how issue type, evidence, notes, and team assignment could be captured in one workflow."
      >
        <SecondaryButton label="Open Workflow Help" onPress={() => navigation.navigate("Help")} />
      </HelpPanel>

      <Card>
        <SectionLabel text="Issue Type" />
        <SecondaryButton
          label={issueTypes[issueIndex]}
          onPress={() => setIssueIndex((current) => (current + 1) % issueTypes.length)}
        />

        <SectionLabel text="Photos" />
        <View style={styles.photoRow}>
          <PhotoStub />
          <PhotoStub />
          <PhotoStub />
        </View>

        <SectionLabel text="Notes" />
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="Describe the issue"
          multiline
          style={styles.notes}
        />

        <SectionLabel text="Assign To" />
        <SecondaryButton label={teams[teamIndex]} onPress={() => setTeamIndex((current) => (current + 1) % teams.length)} />

        <PrimaryButton label="Submit Investigation" onPress={handleSubmit} danger />
        <PrimaryButton label="Unlock and Return" onPress={() => navigation.navigate("UnlockReturn")} />

        <Text style={styles.audit}>Audit saved: user, timestamp, GPS</Text>
      </Card>
    </Screen>
  );
}

function PhotoStub() {
  return (
    <View style={styles.photoStub}>
      <Text style={styles.photoText}>Photo</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  photoRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 8
  },
  photoStub: {
    width: 92,
    height: 72,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.muted
  },
  photoText: {
    color: colors.subtext,
    fontWeight: "700"
  },
  notes: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    minHeight: 90,
    paddingHorizontal: 12,
    paddingVertical: 10,
    textAlignVertical: "top",
    backgroundColor: "white"
  },
  audit: {
    marginTop: 8,
    color: colors.subtext,
    fontSize: 12
  }
});
