import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "../theme";

export function Screen({
  title,
  subtitle,
  children,
  scroll = true,
  showBackButton = true
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  scroll?: boolean;
  showBackButton?: boolean;
}) {
  const navigation = useNavigation();
  const Body = scroll ? ScrollView : View;
  return (
    <SafeAreaView style={styles.safeArea}>
      <Body style={styles.body} contentContainerStyle={scroll ? styles.scrollContent : undefined}>
        {showBackButton && navigation.canGoBack() ? (
          <Pressable onPress={() => navigation.goBack()} style={({ pressed }) => [styles.backButton, pressed ? styles.pressed : null]}>
            <Text style={styles.backButtonLabel}>Back</Text>
          </Pressable>
        ) : null}
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        {children}
      </Body>
    </SafeAreaView>
  );
}

export function Card({ children }: { children: React.ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

export function SectionLabel({ text }: { text: string }) {
  return <Text style={styles.sectionLabel}>{text}</Text>;
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
  danger
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.primaryButton,
        danger ? styles.dangerButton : null,
        disabled ? styles.disabledButton : null,
        pressed ? styles.pressed : null
      ]}
    >
      <Text style={styles.primaryButtonLabel}>{label}</Text>
    </Pressable>
  );
}

export function SecondaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.secondaryButton, pressed ? styles.pressed : null]}>
      <Text style={styles.secondaryButtonLabel}>{label}</Text>
    </Pressable>
  );
}

export function CollapsibleSection({
  title,
  itemCount,
  collapsed,
  onToggle,
  threshold = 4,
  children
}: {
  title: string;
  itemCount: number;
  collapsed: boolean;
  onToggle: () => void;
  threshold?: number;
  children: React.ReactNode;
}) {
  const shouldCollapse = itemCount > threshold;

  return (
    <View style={styles.collapsibleSection}>
      <View style={styles.collapsibleHeader}>
        <View>
          <Text style={styles.collapsibleTitle}>{title}</Text>
          <Text style={styles.collapsibleMeta}>{itemCount} item(s)</Text>
        </View>
        {shouldCollapse ? (
          <Pressable onPress={onToggle} style={({ pressed }) => [styles.collapsibleToggle, pressed ? styles.pressed : null]}>
            <Text style={styles.collapsibleToggleLabel}>{collapsed ? "Show All" : "Collapse"}</Text>
          </Pressable>
        ) : null}
      </View>
      {children}
    </View>
  );
}

export function StatusBanner({
  tone = "info",
  title,
  message
}: {
  tone?: "info" | "success" | "warning";
  title: string;
  message: string;
}) {
  return (
    <View
      style={[
        styles.statusBanner,
        tone === "success" ? styles.statusBannerSuccess : null,
        tone === "warning" ? styles.statusBannerWarning : null
      ]}
    >
      <Text style={styles.statusBannerTitle}>{title}</Text>
      <Text style={styles.statusBannerMessage}>{message}</Text>
    </View>
  );
}

export function TaskHeader({
  task,
  step,
  detail
}: {
  task: string;
  step: string;
  detail: string;
}) {
  const [collapsed, setCollapsed] = useState(true);

  return (
    <View style={styles.taskHeader}>
      <View style={styles.taskHeaderTop}>
        <View style={styles.taskHeaderTextWrap}>
          <Text style={styles.taskLabel}>Current Task</Text>
          <Text style={styles.taskTitle}>{task}</Text>
        </View>
        <Pressable onPress={() => setCollapsed((current) => !current)} style={({ pressed }) => [styles.taskToggle, pressed ? styles.pressed : null]}>
          <Text style={styles.taskToggleLabel}>{collapsed ? "Expand" : "Collapse"}</Text>
        </Pressable>
      </View>
      {!collapsed ? (
        <>
          <Text style={styles.taskStep}>{step}</Text>
          <Text style={styles.taskDetail}>{detail}</Text>
        </>
      ) : null}
    </View>
  );
}

export function HelpPanel({
  title = "Screen Guidance",
  summary,
  detail,
  children
}: {
  title?: string;
  summary: string;
  detail?: string;
  children?: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(true);

  return (
    <View style={styles.helpPanelCard}>
      <View style={styles.helpPanelTop}>
        <View style={styles.taskHeaderTextWrap}>
          <Text style={styles.helpPanelTitle}>{title}</Text>
          <Text style={styles.helpPanelSummary}>{summary}</Text>
        </View>
        <Pressable onPress={() => setCollapsed((current) => !current)} style={({ pressed }) => [styles.taskToggle, pressed ? styles.pressed : null]}>
          <Text style={styles.taskToggleLabel}>{collapsed ? "Expand" : "Collapse"}</Text>
        </Pressable>
      </View>
      {!collapsed ? (
        <>
          {detail ? <Text style={styles.helpPanelDetail}>{detail}</Text> : null}
          {children}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.page
  },
  body: {
    flex: 1,
    paddingHorizontal: 16
  },
  scrollContent: {
    paddingBottom: 24
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: colors.navy,
    marginTop: 8
  },
  subtitle: {
    marginTop: 6,
    marginBottom: 16,
    fontSize: 15,
    color: colors.subtext
  },
  backButton: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    backgroundColor: "#fff",
    marginTop: 8
  },
  backButtonLabel: {
    color: colors.blue,
    fontWeight: "700"
  },
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    shadowColor: "#111827",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 2
    },
    elevation: 1
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 8,
    marginTop: 4
  },
  primaryButton: {
    backgroundColor: colors.orange,
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: "center",
    marginTop: 10
  },
  dangerButton: {
    backgroundColor: colors.red
  },
  disabledButton: {
    opacity: 0.45
  },
  primaryButtonLabel: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 17
  },
  secondaryButton: {
    borderColor: colors.blue,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 10,
    backgroundColor: "#fdfefe"
  },
  secondaryButtonLabel: {
    color: colors.blue,
    fontWeight: "700",
    fontSize: 17
  },
  collapsibleSection: {
    marginBottom: 12
  },
  collapsibleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8
  },
  collapsibleTitle: {
    color: colors.text,
    fontWeight: "800",
    fontSize: 15
  },
  collapsibleMeta: {
    color: colors.subtext,
    marginTop: 2,
    fontSize: 12
  },
  collapsibleToggle: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  collapsibleToggleLabel: {
    color: colors.blue,
    fontWeight: "700"
  },
  statusBanner: {
    marginBottom: 12,
    borderRadius: 12,
    padding: 12,
    backgroundColor: "#eaf3fb",
    borderWidth: 1,
    borderColor: colors.blue
  },
  statusBannerSuccess: {
    backgroundColor: "#e7f6f2",
    borderColor: colors.green
  },
  statusBannerWarning: {
    backgroundColor: "#fff4e5",
    borderColor: colors.orange
  },
  statusBannerTitle: {
    color: colors.text,
    fontWeight: "800"
  },
  statusBannerMessage: {
    color: colors.text,
    marginTop: 4,
    lineHeight: 20
  },
  taskHeader: {
    marginBottom: 12,
    borderRadius: 12,
    padding: 12,
    backgroundColor: "#fff7e6",
    borderWidth: 1,
    borderColor: colors.orange
  },
  taskHeaderTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10
  },
  taskHeaderTextWrap: {
    flex: 1
  },
  taskLabel: {
    color: colors.orange,
    fontWeight: "800",
    fontSize: 12,
    textTransform: "uppercase"
  },
  taskTitle: {
    color: colors.text,
    fontWeight: "800",
    fontSize: 18,
    marginTop: 4
  },
  taskStep: {
    color: colors.navy,
    fontWeight: "700",
    marginTop: 6
  },
  taskDetail: {
    color: colors.subtext,
    marginTop: 4,
    lineHeight: 20
  },
  taskToggle: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#fff"
  },
  taskToggleLabel: {
    color: colors.blue,
    fontWeight: "700"
  },
  helpPanelCard: {
    marginBottom: 12,
    borderRadius: 12,
    padding: 12,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border
  },
  helpPanelTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10
  },
  helpPanelTitle: {
    color: colors.text,
    fontWeight: "800",
    fontSize: 16
  },
  helpPanelSummary: {
    marginTop: 6,
    color: colors.subtext,
    lineHeight: 20
  },
  helpPanelDetail: {
    marginTop: 10,
    color: colors.text,
    lineHeight: 20
  },
  pressed: {
    opacity: 0.85
  }
});

export function LoadingScreen() {
  return (
    <Screen title="TitanSecure" subtitle="Preparing secure session..." scroll={false} showBackButton={false}>
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={colors.blue} />
      </View>
    </Screen>
  );
}
