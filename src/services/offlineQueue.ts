import AsyncStorage from "@react-native-async-storage/async-storage";
import type { OfflineAction } from "../types";

const QUEUE_KEY = "titansecure_offline_queue";

export async function getQueuedActions(): Promise<OfflineAction[]> {
  const raw = await AsyncStorage.getItem(QUEUE_KEY);
  if (!raw) {
    return [];
  }

  try {
    return JSON.parse(raw) as OfflineAction[];
  } catch {
    return [];
  }
}

export async function enqueueOfflineAction(action: Omit<OfflineAction, "id" | "createdAt">): Promise<OfflineAction[]> {
  const queue = await getQueuedActions();
  const next: OfflineAction[] = [
    ...queue,
    {
      ...action,
      id: `${action.type}-${Date.now()}`,
      createdAt: new Date().toISOString()
    }
  ];
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(next));
  return next;
}

export async function clearQueuedActions(): Promise<void> {
  await AsyncStorage.removeItem(QUEUE_KEY);
}

export async function flushQueuedActions(): Promise<number> {
  const queue = await getQueuedActions();
  await AsyncStorage.removeItem(QUEUE_KEY);
  return queue.length;
}
