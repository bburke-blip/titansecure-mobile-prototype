import { StyleSheet, Text } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types";
import { Card, PrimaryButton, Screen, TaskHeader } from "../components/Ui";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "ReplacementComplete">;

export function ReplacementCompleteScreen({ navigation }: Props) {
  return (
    <Screen title="Replacement Complete" subtitle="The trailer now has a verified replacement lock">
      <TaskHeader
        task="Complete replacement workflow"
        step="Step 7 of 7: Confirm job completion"
        detail="The new lock is installed and verified, and the removed device has been returned for service handling."
      />

      <Card>
        <Text style={styles.title}>Job Done</Text>
        <Text style={styles.meta}>Trailer T0371 secured with replacement lock ORB-10188.</Text>
        <Text style={styles.meta}>Old device ORB-10096 returned to Charger Bay 3.</Text>
        <PrimaryButton label="Back To Home" onPress={() => navigation.navigate("Home")} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 24,
    fontWeight: "900",
    color: colors.text
  },
  meta: {
    marginTop: 8,
    color: colors.subtext,
    lineHeight: 20
  }
});
