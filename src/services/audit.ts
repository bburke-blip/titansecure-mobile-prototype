import AsyncStorage from "@react-native-async-storage/async-storage";
import type { AuditEvent } from "../types";

const AUDIT_KEY = "titansecure_audit_log";

function stableHash(input: string): string {
  let hash = 0;
  for (let index = 0; index < input.length; index += 1) {
    hash = (hash * 31 + input.charCodeAt(index)) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

export async function readAuditLog(): Promise<AuditEvent[]> {
  const raw = await AsyncStorage.getItem(AUDIT_KEY);
  if (!raw) {
    return [];
  }

  try {
    return JSON.parse(raw) as AuditEvent[];
  } catch {
    return [];
  }
}

export async function recordAuditEvent(event: Omit<AuditEvent, "eventId" | "timestamp" | "prevHash" | "hash">): Promise<AuditEvent> {
  const currentLog = await readAuditLog();
  const prevHash = currentLog.length ? currentLog[currentLog.length - 1].hash : "GENESIS";
  const timestamp = new Date().toISOString();
  const eventId = `AUD-${Date.now()}`;
  const hash = stableHash(`${eventId}|${event.eventType}|${event.actorId}|${timestamp}|${prevHash}|${JSON.stringify(event.metadata ?? {})}`);

  const record: AuditEvent = {
    ...event,
    eventId,
    timestamp,
    prevHash,
    hash
  };

  await AsyncStorage.setItem(AUDIT_KEY, JSON.stringify([...currentLog, record]));
  return record;
}
