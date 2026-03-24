import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList, UserRole } from "../types";
import { Card, PrimaryButton, Screen, SecondaryButton, SectionLabel, StatusBanner } from "../components/Ui";
import { useAppContext } from "../context/AppContext";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

export function LoginScreen({}: Props) {
  const { signInWithPassword, signInWithSso, setRole } = useAppContext();
  const [email, setEmail] = useState("daniel.ramirez@amazon.com");
  const [password, setPassword] = useState("password123");
  const [role, chooseRole] = useState<UserRole>("dock_worker");
  const [statusMessage, setStatusMessage] = useState<{ tone: "info" | "warning"; title: string; message: string } | null>(null);

  async function handlePasswordLogin() {
    if (!email.trim() || !password.trim()) {
      setStatusMessage({
        tone: "warning",
        title: "Missing sign-in details",
        message: "Enter both email and password to continue."
      });
      return;
    }
    try {
      setRole(role);
      await signInWithPassword(email.trim(), password);
    } catch {
      setStatusMessage({
        tone: "warning",
        title: "Sign-in failed",
        message: "TitanSecure could not sign you in right now. Try again in a moment."
      });
    }
  }

  async function handleSsoLogin() {
    try {
      setRole(role);
      await signInWithSso();
    } catch {
      setStatusMessage({
        tone: "warning",
        title: "SSO unavailable",
        message: "The prototype could not complete single sign-on right now."
      });
    }
  }

  return (
    <Screen title="Sign in to TitanSecure" subtitle="Dock worker and supervisor access" showBackButton={false}>
      {statusMessage ? <StatusBanner tone={statusMessage.tone} title={statusMessage.title} message={statusMessage.message} /> : null}
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>Powered by TydenBrooks</Text>
        <Text style={styles.heroTitle}>TydenBrooks TitanSecure</Text>
        <Text style={styles.heroBody}>
          Secure dock operations, replacement workflows, and yard navigation presented in an Amazon-inspired field UI.
        </Text>
      </View>

      <Card>
        <SectionLabel text="Role (prototype switch)" />
        <View style={styles.roleRow}>
          <RoleButton selected={role === "dock_worker"} label="Dock Worker" onPress={() => chooseRole("dock_worker")} />
          <RoleButton selected={role === "admin"} label="Admin" onPress={() => chooseRole("admin")} />
        </View>

        <SectionLabel text="Email" />
        <TextInput style={styles.input} value={email} autoCapitalize="none" onChangeText={setEmail} />

        <SectionLabel text="Password" />
        <TextInput style={styles.input} value={password} secureTextEntry onChangeText={setPassword} />

        <PrimaryButton label="Sign In To Workspace" onPress={handlePasswordLogin} />
        <SecondaryButton label="Use Single Sign-On" onPress={handleSsoLogin} />

        <Text style={styles.footer}>Client review prototype with TydenBrooks branding and Amazon-inspired operational theming.</Text>
      </Card>
    </Screen>
  );
}

function RoleButton({ selected, label, onPress }: { selected: boolean; label: string; onPress: () => void }) {
  return (
    <Text onPress={onPress} style={[styles.roleButton, selected ? styles.roleButtonSelected : null]}>
      {label}
    </Text>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 18,
    marginBottom: 12,
    backgroundColor: colors.navy
  },
  eyebrow: {
    color: "#ffb84d",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.5,
    textTransform: "uppercase"
  },
  heroTitle: {
    marginTop: 6,
    color: "white",
    fontSize: 26,
    fontWeight: "900"
  },
  heroBody: {
    marginTop: 8,
    color: "#e5e7eb",
    lineHeight: 20
  },
  roleRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10
  },
  roleButton: {
    flex: 1,
    textAlign: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingVertical: 10,
    color: colors.subtext,
    fontWeight: "700"
  },
  roleButtonSelected: {
    backgroundColor: colors.orange,
    borderColor: colors.orange,
    color: "white"
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: "white",
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8
  },
  footer: {
    marginTop: 14,
    textAlign: "center",
    fontSize: 12,
    color: colors.subtext
  }
});
