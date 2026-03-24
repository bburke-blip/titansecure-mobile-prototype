import { StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types";
import { Card, PrimaryButton, Screen, SecondaryButton } from "../components/Ui";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "PlaceConfirmation">;

export function PlaceConfirmationScreen({ navigation }: Props) {
  return (
    <Screen title="Placement Confirmed" subtitle="Charging has started successfully.">
      <Card>
        <View style={styles.iconWrap}>
          <Text style={styles.icon}>OK</Text>
        </View>
        <Text style={styles.title}>Placed in Charger</Text>
        <Text style={styles.text}>ORB-A12345 placed in Slot 3.</Text>
        <Text style={styles.helpText}>From here, the worker can inspect the charger inventory or continue linking the lock to a shipment workflow.</Text>
        <PrimaryButton label="View In Charger Queue" onPress={() => navigation.navigate("LocksAssignedList", { filter: "charging", title: "Devices Charging" })} />
        <SecondaryButton label="Add to Shipment" onPress={() => navigation.navigate("AddLockToShipment")} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#dff5e5",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 8
  },
  icon: {
    color: colors.green,
    fontSize: 24,
    fontWeight: "800"
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.text,
    textAlign: "center"
  },
  text: {
    textAlign: "center",
    color: colors.subtext,
    marginTop: 6
  },
  helpText: {
    textAlign: "center",
    color: colors.subtext,
    marginTop: 10,
    lineHeight: 20
  }
});
