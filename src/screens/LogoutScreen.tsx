import { useState } from "react";
import { StyleSheet, Switch, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types";
import { Card, PrimaryButton, Screen, SecondaryButton, TaskHeader } from "../components/Ui";
import { useAppContext } from "../context/AppContext";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "Logout">;

export function LogoutScreen({ navigation }: Props) {
  const { signOut } = useAppContext();
  const [clearQueue, setClearQueue] = useState(false);

  return (
    <Screen title="Sign out?" subtitle="You will be signed out of TitanSecure on this device.">
      <TaskHeader
        task="End current device session"
        step="Review offline queue handling before sign-out"
        detail="Choose whether queued offline activity should remain available for the next sign-in or be cleared from this device."
      />
      <Card>
        <View style={styles.row}>
          <Text style={styles.clearText}>Clear queued offline actions</Text>
          <Switch value={clearQueue} onValueChange={setClearQueue} />
        </View>
        <PrimaryButton label="Sign Out" onPress={() => signOut(clearQueue)} danger />
        <SecondaryButton label="Return To Previous Screen" onPress={() => navigation.goBack()} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  clearText: {
    fontSize: 16,
    color: colors.text,
    fontWeight: "600"
  }
});
