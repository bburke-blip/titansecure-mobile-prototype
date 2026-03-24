import Constants from "expo-constants";
import { Platform } from "react-native";
import { mockLocks, mockShipments } from "./mockData";
import type { InvestigationTicket, LockDevice, Shipment, UserRole, UserSession } from "../types";

const configuredBaseUrl =
  (Constants.expoConfig?.extra?.apiBaseUrl as string | undefined) || process.env.EXPO_PUBLIC_API_BASE_URL;

const defaultLocalBaseUrl = Platform.select({
  android: "http://10.0.2.2:4000",
  ios: "http://127.0.0.1:4000",
  default: "http://127.0.0.1:4000"
});

const apiBaseUrl = configuredBaseUrl?.trim() || defaultLocalBaseUrl;

export const endpointCatalog = {
  auth: {
    passwordLogin: "/v1/auth/login",
    ssoStart: "/v1/auth/sso/start",
    ssoCallback: "/v1/auth/sso/callback",
    logout: "/v1/auth/logout"
  },
  shipments: {
    list: "/v1/shipments",
    create: "/v1/shipments",
    assignLock: "/v1/shipments/{shipmentId}/locks",
    telemetry: "/v1/shipments/{shipmentId}/telemetry"
  },
  locks: {
    scan: "/v1/locks/scan",
    list: "/v1/locks",
    placeInCharger: "/v1/locks/{lockId}/charger-placement",
    unlockForDelivery: "/v1/locks/{lockId}/unlock-delivery",
    unlockAndReturn: "/v1/locks/{lockId}/unlock-return"
  },
  investigations: {
    create: "/v1/investigations",
    list: "/v1/investigations"
  },
  audit: {
    append: "/v1/audit/events",
    export: "/v1/audit/export"
  }
};

interface LoginEnvelope {
  accessToken: string;
  refreshToken: string;
  user: UserSession;
}

interface ListEnvelope<T> {
  items: T[];
  total: number;
}

function getRoleFromEmail(email: string): UserRole {
  return email.endsWith("@tydenbrooks.com") ? "admin" : "dock_worker";
}

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    }
  });

  if (!response.ok) {
    let detail = "request failed";
    try {
      const body = (await response.json()) as { error?: string };
      detail = body.error || detail;
    } catch {
      // noop
    }
    throw new Error(`${response.status} ${detail}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const apiClient = {
  baseUrl: apiBaseUrl,
  endpoints: endpointCatalog,

  async loginWithPassword(email: string, password: string): Promise<UserSession> {
    try {
      const data = await apiRequest<LoginEnvelope>(endpointCatalog.auth.passwordLogin, {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
      return data.user;
    } catch {
      return {
        id: "USR-024578",
        name: email.includes("admin") ? "Admin Operator" : "Daniel Ramirez",
        email,
        role: getRoleFromEmail(email),
        authMode: "password"
      };
    }
  },

  async startSsoLogin(): Promise<{ redirectUrl: string }> {
    try {
      return await apiRequest<{ redirectUrl: string }>(endpointCatalog.auth.ssoStart);
    } catch {
      return {
        redirectUrl: `${apiBaseUrl}${endpointCatalog.auth.ssoStart}`
      };
    }
  },

  async completeSsoLogin(): Promise<UserSession> {
    try {
      const data = await apiRequest<LoginEnvelope>(endpointCatalog.auth.ssoCallback, {
        method: "POST",
        body: JSON.stringify({ code: "mock-code", state: "mock-state" })
      });
      return data.user;
    } catch {
      return {
        id: "USR-024578",
        name: "Daniel Ramirez",
        email: "daniel.ramirez@amazon.com",
        role: "dock_worker",
        authMode: "sso"
      };
    }
  },

  async getShipments(): Promise<Shipment[]> {
    try {
      const data = await apiRequest<ListEnvelope<Shipment>>(endpointCatalog.shipments.list);
      return data.items;
    } catch {
      return mockShipments;
    }
  },

  async getLocks(): Promise<LockDevice[]> {
    try {
      const data = await apiRequest<ListEnvelope<LockDevice>>(endpointCatalog.locks.list);
      return data.items;
    } catch {
      return mockLocks;
    }
  },

  async scanLock(inputId: string): Promise<LockDevice> {
    try {
      return await apiRequest<LockDevice>(endpointCatalog.locks.scan, {
        method: "POST",
        body: JSON.stringify({ qrValue: inputId })
      });
    } catch {
      const normalizedId = inputId.trim().toUpperCase();
      const existingLock = mockLocks.find((lock) => lock.id === normalizedId);
      if (existingLock) {
        return existingLock;
      }

      return {
        id: normalizedId,
        batteryPercent: 80,
        status: "unassigned",
        location: "Yard B / Row 02 / Inspection table",
        lastSeen: "just now",
        shipmentId: null,
        yardZone: "Yard B",
        rowLabel: "Row 02",
        chargerBank: null,
        groupLabel: "Inspection queue"
      };
    }
  },

  async submitInvestigation(payload: {
    lockId: string;
    issueType: string;
    notes: string;
    assignedTo: string;
  }): Promise<InvestigationTicket> {
    try {
      return await apiRequest<InvestigationTicket>(endpointCatalog.investigations.create, {
        method: "POST",
        body: JSON.stringify(payload)
      });
    } catch {
      return {
        id: `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        lockId: payload.lockId,
        issueType: payload.issueType,
        notes: payload.notes,
        assignedTo: payload.assignedTo,
        createdAt: new Date().toISOString()
      };
    }
  }
};
