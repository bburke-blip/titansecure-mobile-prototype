import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { AuditEvent, OfflineAction, RootStackParamList } from "../types";
import { Card, Screen, SectionLabel } from "../components/Ui";
import { readAuditLog } from "../services/audit";
import { getQueuedActions } from "../services/offlineQueue";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "AdminOps">;

const modules = [
  "Dock roster management",
  "Shipment policy templates",
  "SSO provider configuration",
  "Audit export and retention settings",
  "Geofence and route policy management"
];

export function AdminOpsScreen({}: Props) {
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>([]);
  const [queuedActions, setQueuedActions] = useState<OfflineAction[]>([]);

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;

      (async () => {
        const [events, queued] = await Promise.all([readAuditLog(), getQueuedActions()]);
        if (isMounted) {
          setAuditEvents(events);
          setQueuedActions(queued);
        }
      })();

      return () => {
        isMounted = false;
      };
    }, [])
  );

  const latestEvents = auditEvents.slice(-4).reverse();
  const latestHash = auditEvents.length ? auditEvents[auditEvents.length - 1].hash : "GENESIS";

  return (
    <Screen title="Admin Operations" subtitle="Mobile view of controls that primarily live in the web portal.">
      <Card>
        <SectionLabel text="Operational Snapshot" />
        <View style={styles.metricsRow}>
          <Metric value={String(auditEvents.length)} label="Audit Events" />
          <Metric value={String(queuedActions.length)} label="Queued Actions" />
          <Metric value={latestHash.slice(0, 8)} label="Chain Tip" />
        </View>
        <Text style={styles.snapshotText}>
          {auditEvents.length
            ? `Latest audit event ${formatEventTime(auditEvents[auditEvents.length - 1].timestamp)}`
            : "No audit events recorded yet on this device."}
        </Text>
      </Card>

      <Card>
        <SectionLabel text="Admin Modules" />
        {modules.map((item) => (
          <View key={item} style={styles.row}>
            <Text style={styles.item}>{item}</Text>
          </View>
        ))}
      </Card>

      <Card>
        <SectionLabel text="Offline Queue Review" />
        {queuedActions.length ? (
          queuedActions.map((item) => (
            <View key={item.id} style={styles.queueRow}>
              <Text style={styles.rowTitle}>{formatEventType(item.type)}</Text>
              <Text style={styles.rowMeta}>{formatEventTime(item.createdAt)}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No queued actions. Device state is fully synced.</Text>
        )}
      </Card>

      <Card>
        <SectionLabel text="Recent Audit Trail" />
        {latestEvents.length ? (
          latestEvents.map((item) => (
            <View key={item.eventId} style={styles.queueRow}>
              <Text style={styles.rowTitle}>{formatEventType(item.eventType)}</Text>
              <Text style={styles.rowMeta}>
                {formatEventTime(item.timestamp)} | hash {item.hash.slice(0, 8)}
              </Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>Audit entries will appear here as operators use the workflow.</Text>
        )}
      </Card>
    </Screen>
  );
}

function Metric({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  metricsRow: {
    flexDirection: "row",
    gap: 8
  },
  metricCard: {
    flex: 1,
    backgroundColor: colors.page,
    borderRadius: 10,
    padding: 10
  },
  metricValue: {
    color: colors.navy,
    fontSize: 20,
    fontWeight: "900"
  },
  metricLabel: {
    color: colors.subtext,
    fontSize: 12,
    marginTop: 4
  },
  snapshotText: {
    color: colors.subtext,
    marginTop: 10
  },
  row: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: 10
  },
  item: {
    color: colors.text
  },
  queueRow: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: 10
  },
  rowTitle: {
    color: colors.text,
    fontWeight: "700"
  },
  rowMeta: {
    color: colors.subtext,
    marginTop: 2,
    fontSize: 12
  },
  emptyText: {
    color: colors.subtext
  }
});

function formatEventType(eventType: string) {
  return eventType
    .split(".")
    .map((segment) => segment.replace(/_/g, " "))
    .join(" - ");
}

function formatEventTime(timestamp: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(timestamp));
}
