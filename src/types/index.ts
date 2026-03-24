export type UserRole = "dock_worker" | "admin";

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  authMode: "password" | "sso";
}

export interface LockDevice {
  id: string;
  batteryPercent: number;
  status: "charging" | "online" | "offline" | "unassigned";
  location: string;
  lastSeen: string;
  shipmentId?: string | null;
  yardZone?: string;
  rowLabel?: string;
  chargerBank?: string | null;
  groupLabel?: string;
  exceptionLevel?: "normal" | "watch" | "critical";
}

export interface Shipment {
  id: string;
  origin: string;
  destination: string;
  eta: string;
  status: "active" | "arrived" | "alert";
  lockIds?: string[];
}

export interface InvestigationTicket {
  id: string;
  lockId: string;
  issueType: string;
  notes: string;
  assignedTo: string;
  createdAt: string;
}

export interface OfflineAction {
  id: string;
  type: string;
  payload: Record<string, unknown>;
  createdAt: string;
}

export interface AuditEvent {
  eventId: string;
  eventType: string;
  actorId: string;
  timestamp: string;
  deviceId?: string;
  shipmentId?: string;
  metadata?: Record<string, unknown>;
  prevHash: string;
  hash: string;
}

export type RootStackParamList = {
  Login: undefined;
  Home: undefined;
  Help: undefined;
  ReplacementTask: undefined;
  TrailerLocator: undefined;
  RemoveFaultyLock: undefined;
  InstallReplacementLock: undefined;
  VerifyReplacement: undefined;
  ReturnOldLock: undefined;
  ReplacementComplete: undefined;
  ShipmentList:
    | undefined
    | {
        filter?: "all" | "active" | "alert" | "arrived";
        title?: string;
      };
  ScanLock: undefined;
  PlaceInCharger: undefined;
  PlaceConfirmation: undefined;
  AddLockToShipment: undefined;
  LocksAssignedList:
    | undefined
    | {
        filter?: "all" | "charging" | "online" | "offline" | "unassigned";
        shipmentId?: string;
        title?: string;
      };
  UnlockForDelivery: undefined;
  DriverInspectApply: undefined;
  InTransitMap: undefined;
  ArrivalCheck: undefined;
  InvestigationForm: undefined;
  UnlockReturn: undefined;
  Profile: undefined;
  Logout: undefined;
  AdminOps: undefined;
};
