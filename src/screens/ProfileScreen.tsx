import { useCallback, useMemo, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { StyleSheet, Switch, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { AuditEvent, RootStackParamList } from "../types";
import { Card, PrimaryButton, Screen, SecondaryButton, SectionLabel, StatusBanner } from "../components/Ui";
import { useAppContext } from "../context/AppContext";
import { readAuditLog } from "../services/audit";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "Profile">;

export function ProfileScreen({ navigation }: Props) {
  const { user, queueCount, offlineMode, setOfflineMode, syncQueue } = useAppContext();
  const [notifications, setNotifications] = useState(true);
  const [recentEvents, setRecentEvents] = useState<AuditEvent[]>([]);
  const [statusMessage, setStatusMessage] = useState<{ tone: "info" | "success" | "warning"; title: string; message: string } | null>(null);

  const syncText = useMemo(() => {
    if (queueCount === 0) {
      return "Queue empty";
    }
    return `${queueCount} queued action(s)`;
  }, [queueCount]);

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;

      (async () => {
        const events = await readAuditLog();
        if (isMounted) {
          setRecentEvents(events.slice(-5).reverse());
        }
      })();

      return () => {
        isMounted = false;
      };
    }, [])
  );

  async function handleSyncQueue() {
    const flushed = await syncQueue();
    if (flushed === 0) {
      setStatusMessage({
        tone: "info",
        title: "Queue empty",
        message: "There were no offline actions waiting to sync."
      });
      return;
    }
    setStatusMessage({
      tone: "success",
      title: "Sync complete",
      message: `${flushed} queued action(s) synced successfully.`
    });
  }

  return (
    <Screen title="Profile" subtitle="Personal settings and sync status">
      {statusMessage ? <StatusBanner tone={statusMessage.tone} title={statusMessage.title} message={statusMessage.message} /> : null}

      <Card>
        <View style={styles.topActions}>
          <SecondaryButton label="Back to Home" onPress={() => navigation.navigate("Home")} />
          <SecondaryButton label="Help" onPress={() => navigation.navigate("Help")} />
        </View>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.meta}>{user?.role.replace("_", " ")}</Text>
        <Text style={styles.meta}>{user?.email}</Text>
        <SecondaryButton
          label="Edit Profile"
          onPress={() =>
            setStatusMessage({
              tone: "info",
              title: "Profile editing",
              message: "Profile editing is not implemented in this prototype yet."
            })
          }
        />
      </Card>

      <Card>
        <View style={styles.rowBetween}>
          <SectionLabel text="Notification Preferences" />
          <Switch value={notifications} onValueChange={setNotifications} />
        </View>

        <View style={styles.rowBetween}>
          <SectionLabel text="Offline Mode" />
          <Switch value={offlineMode} onValueChange={setOfflineMode} />
        </View>

        <Text style={styles.sync}>{syncText}</Text>
        <SecondaryButton label="Sync Offline Queue" onPress={() => void handleSyncQueue()} />
      </Card>

      <Card>
        <SectionLabel text="Recent Audit Activity" />
        {recentEvents.length ? (
          recentEvents.map((item) => (
            <View key={item.eventId} style={styles.activityRow}>
              <Text style={styles.actionTitle}>{formatEventType(item.eventType)}</Text>
              <Text style={styles.actionMeta}>{formatEventTime(item.timestamp)}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No audit events yet. Workflow actions will appear here.</Text>
        )}
      </Card>

      <PrimaryButton label="Logout" onPress={() => navigation.navigate("Logout")} danger />
    </Screen>
  );
}

const styles = StyleSheet.create({
  name: {
    fontSize: 24,
    fontWeight: "900",
    color: colors.text
  },
  meta: {
    marginTop: 4,
    color: colors.subtext,
    textTransform: "capitalize"
  },
  topActions: {
    marginBottom: 8
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  sync: {
    color: colors.subtext,
    marginVertical: 6
  },
  activityRow: {
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border
  },
  actionTitle: {
    color: colors.text,
    fontWeight: "700"
  },
  actionMeta: {
    color: colors.subtext,
    marginTop: 2,
    fontSize: 12
  },
  emptyText: {
    color: colors.text,
    paddingVertical: 4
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
