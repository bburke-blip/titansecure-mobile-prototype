import { useEffect, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList, Shipment } from "../types";
import { Card, PrimaryButton, Screen, SectionLabel, SecondaryButton, TaskHeader } from "../components/Ui";
import { apiClient } from "../services/api";
import { useAppContext } from "../context/AppContext";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "AddLockToShipment">;

export function AddLockToShipmentScreen({ navigation }: Props) {
  const { logAudit } = useAppContext();
  const [tab, setTab] = useState<"create" | "existing">("create");
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [shipmentName, setShipmentName] = useState("");
  const [origin, setOrigin] = useState("Los Angeles, CA");
  const [destination, setDestination] = useState("");

  useEffect(() => {
    (async () => {
      setShipments(await apiClient.getShipments());
    })();
  }, []);

  async function addToNewShipment() {
    await logAudit("shipment.create_and_assign_lock", {
      lockId: "ORB-A12345",
      shipmentName,
      origin,
      destination
    });
    navigation.navigate("LocksAssignedList");
  }

  async function addToExisting(shipmentId: string) {
    await logAudit("shipment.assign_lock", { lockId: "ORB-A12345", shipmentId });
    navigation.navigate("LocksAssignedList");
  }

  return (
    <Screen title="Add Lock to Shipment" subtitle="Create a shipment or add to an existing one.">
      <TaskHeader
        task="Assign lock to shipment workflow"
        step="Step 3 of 3: Link the verified lock to a shipment"
        detail="Choose whether this device starts a new shipment or joins an existing operational wave."
      />
      <Card>
        <View style={styles.headerCard}>
          <Text style={styles.headerLabel}>Lock ready to assign</Text>
          <Text style={styles.headerTitle}>ORB-A12345</Text>
          <Text style={styles.headerMeta}>Scanned, verified, and ready to join a shipment queue.</Text>
        </View>

        <View style={styles.tabRow}>
          <TabButton selected={tab === "create"} label="Create New" onPress={() => setTab("create")} />
          <TabButton selected={tab === "existing"} label="Find Existing" onPress={() => setTab("existing")} />
        </View>

        {tab === "create" ? (
          <>
            <SectionLabel text="Shipment Name" />
            <TextInput style={styles.input} placeholder="Shipment Name" value={shipmentName} onChangeText={setShipmentName} />
            <SectionLabel text="Origin" />
            <TextInput style={styles.input} value={origin} onChangeText={setOrigin} />
            <SectionLabel text="Destination" />
            <TextInput style={styles.input} placeholder="Destination" value={destination} onChangeText={setDestination} />
            <PrimaryButton label="Add Lock to New Shipment" onPress={addToNewShipment} />
          </>
        ) : (
          shipments.slice(0, 4).map((item) => (
            <View key={item.id} style={styles.listRow}>
              <Text style={styles.id}>{item.id}</Text>
              <Text style={styles.listMeta}>
                {item.origin} to {item.destination}
              </Text>
              <SecondaryButton label="Add Lock" onPress={() => addToExisting(item.id)} />
            </View>
          ))
        )}
      </Card>
    </Screen>
  );
}

function TabButton({ selected, label, onPress }: { selected: boolean; label: string; onPress: () => void }) {
  return (
    <Text onPress={onPress} style={[styles.tabButton, selected ? styles.tabSelected : null]}>
      {label}
    </Text>
  );
}

const styles = StyleSheet.create({
  headerCard: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.muted,
    padding: 12,
    marginBottom: 12
  },
  headerLabel: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.subtext,
    textTransform: "uppercase",
    letterSpacing: 0.4
  },
  headerTitle: {
    marginTop: 4,
    fontSize: 22,
    fontWeight: "800",
    color: colors.text
  },
  headerMeta: {
    marginTop: 6,
    color: colors.subtext,
    lineHeight: 20
  },
  tabRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 8
  },
  tabButton: {
    flex: 1,
    textAlign: "center",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 10,
    fontWeight: "700",
    color: colors.subtext
  },
  tabSelected: {
    backgroundColor: colors.orange,
    borderColor: colors.orange,
    color: "white"
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "white",
    marginBottom: 6
  },
  listRow: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 10,
    marginTop: 8
  },
  id: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 4
  },
  listMeta: {
    color: colors.subtext,
    marginBottom: 2
  }
});
