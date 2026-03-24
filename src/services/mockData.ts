import type { LockDevice, Shipment } from "../types";

type ShipmentSeed = {
  id: string;
  origin: string;
  destination: string;
  eta: string;
  status: Shipment["status"];
  groupLabel: string;
  yardZone: string;
  rowStart: number;
  chargerBank: string | null;
  count: number;
  statusPattern: LockDevice["status"][];
};

const shipmentSeeds: ShipmentSeed[] = [
  {
    id: "TS-000126",
    origin: "Redmond",
    destination: "Dallas",
    eta: "Today, 4:15 PM",
    status: "active",
    groupLabel: "Dallas outbound wave",
    yardZone: "Yard A",
    rowStart: 4,
    chargerBank: "Charger Bank 2",
    count: 24,
    statusPattern: ["charging", "online", "online", "charging", "online"]
  },
  {
    id: "TS-000124",
    origin: "Irving",
    destination: "Little Rock",
    eta: "Today, 5:40 PM",
    status: "active",
    groupLabel: "Little Rock outbound wave",
    yardZone: "Yard C",
    rowStart: 9,
    chargerBank: "Charger Bank 1",
    count: 24,
    statusPattern: ["online", "charging", "online", "online", "charging"]
  },
  {
    id: "TS-000127",
    origin: "Plano",
    destination: "Phoenix",
    eta: "Today, 8:10 PM",
    status: "active",
    groupLabel: "Phoenix outbound wave",
    yardZone: "Yard D",
    rowStart: 1,
    chargerBank: "Charger Bank 4",
    count: 24,
    statusPattern: ["online", "charging", "online", "online", "charging"]
  },
  {
    id: "TS-000129",
    origin: "Memphis",
    destination: "Denver",
    eta: "Today, 9:30 PM",
    status: "active",
    groupLabel: "Denver outbound wave",
    yardZone: "Yard F",
    rowStart: 2,
    chargerBank: "Charger Bank 6",
    count: 24,
    statusPattern: ["charging", "online", "online", "charging", "online"]
  },
  {
    id: "TS-000128",
    origin: "Shreveport",
    destination: "Nashville",
    eta: "Tomorrow, 9:05 AM",
    status: "alert",
    groupLabel: "Nashville alert review",
    yardZone: "Yard E",
    rowStart: 7,
    chargerBank: "Charger Bank 5",
    count: 20,
    statusPattern: ["offline", "unassigned", "charging", "offline", "charging"]
  },
  {
    id: "TS-000130",
    origin: "Tulsa",
    destination: "St. Louis",
    eta: "Tomorrow, 10:20 AM",
    status: "alert",
    groupLabel: "St. Louis alert review",
    yardZone: "Yard G",
    rowStart: 3,
    chargerBank: "Charger Bank 7",
    count: 20,
    statusPattern: ["offline", "charging", "unassigned", "offline", "charging"]
  },
  {
    id: "TS-000123",
    origin: "Tyler",
    destination: "Houston",
    eta: "Arrived",
    status: "arrived",
    groupLabel: "Houston returns",
    yardZone: "Dock 7",
    rowStart: 1,
    chargerBank: null,
    count: 16,
    statusPattern: ["offline", "unassigned", "offline", "unassigned"]
  },
  {
    id: "TS-000131",
    origin: "Austin",
    destination: "San Antonio",
    eta: "Arrived",
    status: "arrived",
    groupLabel: "San Antonio returns",
    yardZone: "Dock 8",
    rowStart: 1,
    chargerBank: null,
    count: 16,
    statusPattern: ["unassigned", "offline", "unassigned", "offline"]
  }
];

const standaloneGroups = [
  {
    groupLabel: "Inspection queue",
    yardZone: "Yard B",
    rowStart: 2,
    chargerBank: "Charger Bank 3",
    count: 16,
    statusPattern: ["unassigned", "charging", "unassigned", "online"]
  },
  {
    groupLabel: "Ready reserve pool",
    yardZone: "Yard H",
    rowStart: 5,
    chargerBank: "Charger Bank 8",
    count: 16,
    statusPattern: ["online", "charging", "online", "unassigned"]
  }
] as const;

function padLockNumber(value: number) {
  return String(value).padStart(5, "0");
}

function buildRowLabel(start: number, index: number) {
  return `Row ${String(start + (index % 6)).padStart(2, "0")}`;
}

function buildBattery(index: number, status: LockDevice["status"]) {
  if (status === "offline") {
    return 18 + (index % 25);
  }
  if (status === "charging") {
    return 62 + (index % 28);
  }
  if (status === "unassigned") {
    return 40 + (index % 35);
  }
  return 70 + (index % 25);
}

function buildLastSeen(index: number, status: LockDevice["status"]) {
  if (status === "offline") {
    return `${1 + (index % 3)} hour${index % 3 === 0 ? "" : "s"} ago`;
  }
  return `${4 + (index % 27)} mins ago`;
}

function buildExceptionLevel(status: LockDevice["status"], index: number): LockDevice["exceptionLevel"] {
  if (status === "offline") {
    return index % 2 === 0 ? "critical" : "watch";
  }
  if (status === "unassigned" && index % 5 === 0) {
    return "watch";
  }
  if (status === "charging" && index % 11 === 0) {
    return "watch";
  }
  return "normal";
}

function buildLocation(zone: string, rowLabel: string, chargerBank: string | null, status: LockDevice["status"]) {
  if (status === "charging" && chargerBank) {
    return `${zone} / ${rowLabel} / ${chargerBank}`;
  }
  if (zone.startsWith("Dock")) {
    return `${zone} / ${rowLabel} / Returns handling`;
  }
  return `${zone} / ${rowLabel} / Staging lane`;
}

function createShipmentLocks() {
  let lockCounter = 10000;
  const locks: LockDevice[] = [];
  const shipments: Shipment[] = shipmentSeeds.map((seed) => {
    const lockIds: string[] = [];

    for (let index = 0; index < seed.count; index += 1) {
      const status = seed.statusPattern[index % seed.statusPattern.length];
      const rowLabel = buildRowLabel(seed.rowStart, index);
      const id = `ORB-${padLockNumber(lockCounter)}`;
      lockCounter += 1;
      lockIds.push(id);

      locks.push({
        id,
        batteryPercent: buildBattery(index, status),
        status,
        location: buildLocation(seed.yardZone, rowLabel, seed.chargerBank, status),
        lastSeen: buildLastSeen(index, status),
        shipmentId: seed.id,
        yardZone: seed.yardZone,
        rowLabel,
        chargerBank: status === "charging" ? seed.chargerBank : null,
        groupLabel: seed.groupLabel,
        exceptionLevel: buildExceptionLevel(status, index)
      });
    }

    return {
      id: seed.id,
      origin: seed.origin,
      destination: seed.destination,
      eta: seed.eta,
      status: seed.status,
      lockIds
    };
  });

  standaloneGroups.forEach((group) => {
    for (let index = 0; index < group.count; index += 1) {
      const status = group.statusPattern[index % group.statusPattern.length];
      const rowLabel = buildRowLabel(group.rowStart, index);
      const id = `ORB-${padLockNumber(lockCounter)}`;
      lockCounter += 1;

      locks.push({
        id,
        batteryPercent: buildBattery(index, status),
        status,
        location: buildLocation(group.yardZone, rowLabel, group.chargerBank, status),
        lastSeen: buildLastSeen(index, status),
        shipmentId: null,
        yardZone: group.yardZone,
        rowLabel,
        chargerBank: status === "charging" ? group.chargerBank : null,
        groupLabel: group.groupLabel,
        exceptionLevel: buildExceptionLevel(status, index)
      });
    }
  });

  return { shipments, locks };
}

const generated = createShipmentLocks();

export const mockShipments: Shipment[] = generated.shipments;
export const mockLocks: LockDevice[] = generated.locks;
