import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { apiClient } from "../services/api";
import { clearQueuedActions, enqueueOfflineAction, flushQueuedActions, getQueuedActions } from "../services/offlineQueue";
import { recordAuditEvent } from "../services/audit";
import type { UserRole, UserSession } from "../types";

interface AppContextValue {
  user: UserSession | null;
  isReady: boolean;
  offlineMode: boolean;
  queueCount: number;
  signInWithPassword: (email: string, password: string) => Promise<void>;
  signInWithSso: () => Promise<void>;
  signOut: (clearQueue: boolean) => Promise<void>;
  setRole: (role: UserRole) => void;
  queueAction: (type: string, payload: Record<string, unknown>) => Promise<void>;
  syncQueue: () => Promise<number>;
  setOfflineMode: (value: boolean) => void;
  logAudit: (eventType: string, metadata?: Record<string, unknown>) => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);
const OFFLINE_MODE_KEY = "titansecure_offline_mode";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSession | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [offlineMode, setOfflineMode] = useState(false);
  const [queueCount, setQueueCount] = useState(0);
  const [forcedRole, setForcedRole] = useState<UserRole | null>(null);

  useEffect(() => {
    (async () => {
      try {
        await AsyncStorage.removeItem("titansecure_session");
        const storedOfflineMode = await AsyncStorage.getItem(OFFLINE_MODE_KEY);
        setOfflineMode(storedOfflineMode === "true");
        const queue = await getQueuedActions();
        setQueueCount(queue.length);
      } finally {
        setIsReady(true);
      }
    })();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(OFFLINE_MODE_KEY, offlineMode ? "true" : "false").catch(() => {
      // Ignore storage failures in the prototype and keep the in-memory toggle responsive.
    });
  }, [offlineMode]);

  const signInWithPassword = useCallback(
    async (email: string, password: string) => {
      const session = await apiClient.loginWithPassword(email, password);
      const role = forcedRole ?? session.role;
      const nextSession = { ...session, role };
      setUser(nextSession);
      await recordAuditEvent({
        actorId: nextSession.id,
        eventType: "auth.login.password",
        metadata: { role }
      });
    },
    [forcedRole]
  );

  const signInWithSso = useCallback(async () => {
    await apiClient.startSsoLogin();
    const session = await apiClient.completeSsoLogin();
    const role = forcedRole ?? session.role;
    const nextSession = { ...session, role };
    setUser(nextSession);
    await recordAuditEvent({
      actorId: nextSession.id,
      eventType: "auth.login.sso",
      metadata: { role }
    });
  }, [forcedRole]);

  const signOut = useCallback(
    async (clearQueue: boolean) => {
      if (clearQueue) {
        await clearQueuedActions();
        setQueueCount(0);
      }
      if (user) {
        await recordAuditEvent({
          actorId: user.id,
          eventType: "auth.logout",
          metadata: { clearQueue }
        });
      }
      setUser(null);
      setForcedRole(null);
      await AsyncStorage.removeItem("titansecure_session");
    },
    [user]
  );

  const queueAction = useCallback(async (type: string, payload: Record<string, unknown>) => {
    const queue = await enqueueOfflineAction({ type, payload });
    setQueueCount(queue.length);
  }, []);

  const syncQueue = useCallback(async () => {
    const flushed = await flushQueuedActions();
    setQueueCount(0);
    if (user && flushed > 0) {
      await recordAuditEvent({
        actorId: user.id,
        eventType: "offline.sync.complete",
        metadata: { flushed }
      });
    }
    return flushed;
  }, [user]);

  const logAudit = useCallback(
    async (eventType: string, metadata?: Record<string, unknown>) => {
      if (!user) {
        return;
      }
      await recordAuditEvent({
        actorId: user.id,
        eventType,
        metadata
      });
    },
    [user]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      isReady,
      offlineMode,
      queueCount,
      signInWithPassword,
      signInWithSso,
      signOut,
      setRole: setForcedRole,
      queueAction,
      syncQueue,
      setOfflineMode,
      logAudit
    }),
    [isReady, logAudit, offlineMode, queueAction, queueCount, signInWithPassword, signInWithSso, signOut, syncQueue, user]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within AppProvider");
  }
  return context;
}
