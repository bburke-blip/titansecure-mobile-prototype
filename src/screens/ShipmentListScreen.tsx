import { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList, Shipment } from "../types";
import { Card, CollapsibleSection, Screen, SecondaryButton } from "../components/Ui";
import { apiClient } from "../services/api";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "ShipmentList">;

export function ShipmentListScreen({ navigation, route }: Props) {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [collapsed, setCollapsed] = useState(true);
  const filter = route.params?.filter ?? "all";
  const title = route.params?.title ?? "Shipments";

  useEffect(() => {
    (async () => {
      setShipments(await apiClient.getShipments());
    })();
  }, []);

  const visibleShipments = useMemo(
    () => shipments.filter((shipment) => filter === "all" || shipment.status === filter),
    [filter, shipments]
  );
  const displayedShipments = collapsed ? visibleShipments.slice(0, 4) : visibleShipments;

  return (
    <Screen title={title} subtitle={`${visibleShipments.length} matching shipment(s)`}>
      <View style={styles.headerRow}>
        <SecondaryButton label="Back to Home" onPress={() => navigation.navigate("Home")} />
      </View>

      <Card>
        <Text style={styles.helpText}>
          This screen is the mobile shipment work queue, not the enterprise master shipment ledger. Large result sets collapse by default.
        </Text>
        <CollapsibleSection title="Shipment Queue" itemCount={visibleShipments.length} collapsed={collapsed} onToggle={() => setCollapsed((current) => !current)}>
          {displayedShipments.map((item) => (
            <Pressable
              key={item.id}
              style={styles.shipmentRow}
              onPress={() =>
                navigation.navigate("LocksAssignedList", {
                  shipmentId: item.id,
                  title: `Locks for ${item.id}`
                })
              }
            >
              <View>
                <Text style={styles.shipmentId}>{item.id}</Text>
                <Text style={styles.shipmentRoute}>
                  {item.origin} to {item.destination}
                </Text>
                <Text style={styles.shipmentEta}>ETA: {item.eta}</Text>
              </View>
              <Text
                style={[
                  styles.shipmentStatus,
                  item.status === "arrived" ? styles.arrived : item.status === "alert" ? styles.alert : styles.active
                ]}
              >
                {item.status}
              </Text>
            </Pressable>
          ))}
        </CollapsibleSection>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    marginBottom: 8
  },
  helpText: {
    color: colors.subtext,
    lineHeight: 20,
    marginBottom: 10
  },
  shipmentRow: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  shipmentId: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text
  },
  shipmentRoute: {
    color: colors.subtext,
    marginTop: 2
  },
  shipmentEta: {
    color: colors.subtext,
    marginTop: 2,
    fontSize: 12
  },
  shipmentStatus: {
    textTransform: "capitalize",
    fontWeight: "700",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    overflow: "hidden"
  },
  active: {
    backgroundColor: "#dcecff",
    color: colors.blue
  },
  alert: {
    backgroundColor: "#ffe9d6",
    color: colors.orange
  },
  arrived: {
    backgroundColor: "#dff5e5",
    color: colors.green
  }
});
