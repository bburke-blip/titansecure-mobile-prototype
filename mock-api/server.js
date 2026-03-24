const express = require("express");
const cors = require("cors");

const app = express();
const PORT = Number(process.env.PORT || process.env.MOCK_API_PORT || 4000);

app.use(cors());
app.use(express.json({ limit: "5mb" }));

const shipmentSeeds = [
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
];

function padLockNumber(value) {
  return String(value).padStart(5, "0");
}

function buildRowLabel(start, index) {
  return `Row ${String(start + (index % 6)).padStart(2, "0")}`;
}

function buildBattery(index, status) {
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

function buildLastSeen(index, status) {
  if (status === "offline") {
    return `${1 + (index % 3)} hour${index % 3 === 0 ? "" : "s"} ago`;
  }
  return `${4 + (index % 27)} mins ago`;
}

function buildExceptionLevel(status, index) {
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

function buildLocation(zone, rowLabel, chargerBank, status) {
  if (status === "charging" && chargerBank) {
    return `${zone} / ${rowLabel} / ${chargerBank}`;
  }
  if (zone.startsWith("Dock")) {
    return `${zone} / ${rowLabel} / Returns handling`;
  }
  return `${zone} / ${rowLabel} / Staging lane`;
}

function createMockInventory() {
  let lockCounter = 10000;
  const locks = [];
  const shipments = shipmentSeeds.map((seed) => {
    const lockIds = [];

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

const generatedInventory = createMockInventory();

const db = {
  shipments: generatedInventory.shipments,
  locks: generatedInventory.locks,
  investigations: [],
  auditEvents: []
};

function getRoleFromEmail(email) {
  return email && email.endsWith("@tydenbrooks.com") ? "admin" : "dock_worker";
}

function nextShipmentId() {
  const max = db.shipments
    .map((shipment) => Number(shipment.id.replace("TS-", "")))
    .reduce((current, value) => Math.max(current, value), 0);
  return `TS-${String(max + 1).padStart(6, "0")}`;
}

function nextInvestigationId() {
  const year = new Date().getFullYear();
  return `INV-${year}-${1000 + db.investigations.length + 1}`;
}

function findLock(lockId) {
  return db.locks.find((lock) => lock.id === lockId);
}

function respondNotFound(res, entity, id) {
  res.status(404).json({ error: `${entity} ${id} not found` });
}

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "titansecure-mock-api", timestamp: new Date().toISOString() });
});

app.post("/v1/auth/login", (req, res) => {
  const { email } = req.body || {};
  if (!email) {
    res.status(400).json({ error: "email is required" });
    return;
  }

  const role = getRoleFromEmail(email);
  const user = {
    id: "USR-024578",
    name: email.includes("admin") ? "Admin Operator" : "Daniel Ramirez",
    email,
    role,
    authMode: "password"
  };

  res.json({
    accessToken: `mock-access-${Date.now()}`,
    refreshToken: `mock-refresh-${Date.now()}`,
    user
  });
});

app.get("/v1/auth/sso/start", (_req, res) => {
  res.json({
    redirectUrl: `http://localhost:${PORT}/mock/sso/consent`,
    state: `mock-state-${Date.now()}`
  });
});

app.post("/v1/auth/sso/callback", (_req, res) => {
  res.json({
    accessToken: `mock-access-${Date.now()}`,
    refreshToken: `mock-refresh-${Date.now()}`,
    user: {
      id: "USR-024578",
      name: "Daniel Ramirez",
      email: "daniel.ramirez@amazon.com",
      role: "dock_worker",
      authMode: "sso"
    }
  });
});

app.post("/v1/auth/logout", (_req, res) => {
  res.status(204).send();
});

app.get("/v1/shipments", (req, res) => {
  const { status } = req.query;
  const filtered = status ? db.shipments.filter((shipment) => shipment.status === status) : db.shipments;
  res.json({ items: filtered, total: filtered.length });
});

app.post("/v1/shipments", (req, res) => {
  const { origin, destination, eta, name } = req.body || {};
  const shipment = {
    id: nextShipmentId(),
    origin: origin || "Unknown Origin",
    destination: destination || "Unknown Destination",
    eta: eta || "TBD",
    name: name || "New Shipment",
    status: "active",
    lockIds: []
  };
  db.shipments.unshift(shipment);
  res.status(201).json(shipment);
});

app.post("/v1/shipments/:shipmentId/locks", (req, res) => {
  const { shipmentId } = req.params;
  const { lockId } = req.body || {};

  const shipment = db.shipments.find((item) => item.id === shipmentId);
  if (!shipment) {
    respondNotFound(res, "Shipment", shipmentId);
    return;
  }

  const lock = findLock(lockId);
  if (!lock) {
    respondNotFound(res, "Lock", lockId);
    return;
  }

  shipment.lockIds = Array.from(new Set([...(shipment.lockIds || []), lockId]));
  lock.shipmentId = shipmentId;
  lock.lastSeen = "just now";

  res.json({ shipmentId, lockId, assignedAt: new Date().toISOString() });
});

app.get("/v1/shipments/:shipmentId/telemetry", (req, res) => {
  const shipment = db.shipments.find((item) => item.id === req.params.shipmentId);
  if (!shipment) {
    respondNotFound(res, "Shipment", req.params.shipmentId);
    return;
  }

  res.json({
    shipmentId: shipment.id,
    lastUpdate: new Date().toISOString(),
    speedMph: 58,
    route: [
      { latitude: 41.7606, longitude: -88.3201 },
      { latitude: 41.78, longitude: -88.2 },
      { latitude: 41.81, longitude: -88.08 }
    ]
  });
});

app.post("/v1/locks/scan", (req, res) => {
  const { qrValue, nfcTag } = req.body || {};
  const inputId = qrValue || nfcTag;
  if (!inputId) {
    res.status(400).json({ error: "qrValue or nfcTag is required" });
    return;
  }

  const normalized = String(inputId).toUpperCase();
  let lock = findLock(normalized);
  if (!lock) {
    lock = {
      id: normalized,
      batteryPercent: 80,
      status: "unassigned",
      location: "LP Depot A",
      lastSeen: "just now",
      shipmentId: null
    };
    db.locks.unshift(lock);
  }

  res.json(lock);
});

app.get("/v1/locks", (req, res) => {
  const { status } = req.query;
  const filtered = status ? db.locks.filter((lock) => lock.status === status) : db.locks;
  res.json({ items: filtered, total: filtered.length });
});

app.post("/v1/locks/:lockId/charger-placement", (req, res) => {
  const lock = findLock(req.params.lockId);
  if (!lock) {
    respondNotFound(res, "Lock", req.params.lockId);
    return;
  }

  const { slotId } = req.body || {};
  lock.status = "charging";
  lock.location = slotId || "Charger Bay";
  lock.lastSeen = "just now";

  res.json({ lockId: lock.id, status: lock.status, location: lock.location, updatedAt: new Date().toISOString() });
});

app.post("/v1/locks/:lockId/unlock-delivery", (req, res) => {
  const lock = findLock(req.params.lockId);
  if (!lock) {
    respondNotFound(res, "Lock", req.params.lockId);
    return;
  }

  lock.status = "online";
  lock.lastSeen = "just now";

  res.json({
    lockId: lock.id,
    shipmentId: req.body?.shipmentId || lock.shipmentId || null,
    unlockedAt: new Date().toISOString(),
    queueStatus: "processed"
  });
});

app.post("/v1/locks/:lockId/unlock-return", (req, res) => {
  const lock = findLock(req.params.lockId);
  if (!lock) {
    respondNotFound(res, "Lock", req.params.lockId);
    return;
  }

  lock.status = "unassigned";
  lock.shipmentId = null;
  lock.lastSeen = "just now";

  res.json({
    lockId: lock.id,
    returnedAt: new Date().toISOString(),
    reason: req.body?.reason || "return_requested"
  });
});

app.get("/v1/investigations", (_req, res) => {
  res.json({ items: db.investigations, total: db.investigations.length });
});

app.post("/v1/investigations", (req, res) => {
  const { lockId, issueType, notes, assignedTo } = req.body || {};
  if (!lockId || !issueType) {
    res.status(400).json({ error: "lockId and issueType are required" });
    return;
  }

  const ticket = {
    id: nextInvestigationId(),
    lockId,
    issueType,
    notes: notes || "",
    assignedTo: assignedTo || "Loss Prevention",
    createdAt: new Date().toISOString()
  };

  db.investigations.unshift(ticket);
  res.status(201).json(ticket);
});

app.post("/v1/audit/events", (req, res) => {
  const event = {
    eventId: `AUD-${Date.now()}-${db.auditEvents.length + 1}`,
    ...req.body,
    receivedAt: new Date().toISOString()
  };
  db.auditEvents.push(event);
  res.status(201).json(event);
});

app.get("/v1/audit/export", (_req, res) => {
  res.json({ items: db.auditEvents, total: db.auditEvents.length });
});

app.use((err, _req, res, _next) => {
  res.status(500).json({ error: "internal_error", detail: err.message });
});

app.listen(PORT, () => {
  console.log(`TitanSecure mock API listening on http://localhost:${PORT}`);
});
