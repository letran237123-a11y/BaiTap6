const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const mongoose = require("mongoose");

const DEFAULT_PASSWORD = "Password@123";
const COLLECTIONS = [
  "users",
  "routes",
  "stations",
  "fares",
  "gates",
  "tickets",
  "balanceHistory",
  "transactions",
  "incidents",
  "validations",
  "inspections",
  "violations",
  "notifications",
  "refreshTokens",
  "resetTokens",
  "sessions",
  "reports",
  "reportExports",
  "systemSettings",
];

function nowIso() {
  return new Date().toISOString();
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function makeId(prefix) {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;
}

function makeCode(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

function withTimestamps(item) {
  const timestamp = nowIso();
  return {
    ...item,
    createdAt: item.createdAt || timestamp,
    updatedAt: item.updatedAt || timestamp,
  };
}

function sanitizeDoc(doc) {
  if (!doc) return null;
  const { _id, __v, ...safe } = doc;
  return safe;
}

function isMongoMode() {
  return mongoose.connection.readyState === 1 && mongoose.connection.db;
}

function collection(name) {
  return mongoose.connection.db.collection(name);
}

let mongoSeedPromise = null;
let statePromise = null;

async function createInitialState() {
  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 10);

  const users = [
    {
      id: "usr_admin",
      name: "Metro Admin",
      email: "admin@metro.com",
      password: passwordHash,
      role: "admin",
      isActive: true,
      twoFactorEnabled: true,
      twoFactorSecret: "246810",
      phone: "0900000001",
      language: "vi",
      theme: "system",
      balance: 0,
    },
    {
      id: "usr_staff",
      name: "Station Staff",
      email: "staff@metro.com",
      password: passwordHash,
      role: "staff",
      isActive: true,
      twoFactorEnabled: false,
      twoFactorSecret: null,
      phone: "0900000002",
      language: "vi",
      theme: "system",
      balance: 0,
    },
    {
      id: "usr_inspector",
      name: "Field Inspector",
      email: "inspector@metro.com",
      password: passwordHash,
      role: "inspector",
      isActive: true,
      twoFactorEnabled: false,
      twoFactorSecret: null,
      phone: "0900000003",
      language: "vi",
      theme: "system",
      balance: 0,
    },
    {
      id: "usr_passenger",
      name: "Daily Passenger",
      email: "passenger@metro.com",
      password: passwordHash,
      role: "passenger",
      isActive: true,
      twoFactorEnabled: false,
      twoFactorSecret: null,
      phone: "0900000004",
      language: "vi",
      theme: "system",
      balance: 250000,
    },
  ].map(withTimestamps);

  const routes = [
    { id: "route_r1", name: "Line 1", code: "L1", stations: ["sta_ben_thanh", "sta_suoi_tien", "sta_thu_duc"], travelMinutes: 28 },
    { id: "route_r2", name: "Line 2", code: "L2", stations: ["sta_cho_lon", "sta_ben_thanh", "sta_tan_binh"], travelMinutes: 34 },
  ].map(withTimestamps);

  const stations = [
    { id: "sta_ben_thanh", name: "Ben Thanh", code: "BEN", address: "District 1, Ho Chi Minh City", routeIds: ["route_r1", "route_r2"] },
    { id: "sta_suoi_tien", name: "Suoi Tien", code: "SUOI", address: "Thu Duc City, Ho Chi Minh City", routeIds: ["route_r1"] },
    { id: "sta_thu_duc", name: "Thu Duc", code: "THUDUC", address: "Thu Duc City, Ho Chi Minh City", routeIds: ["route_r1"] },
    { id: "sta_cho_lon", name: "Cho Lon", code: "CHOLON", address: "District 5, Ho Chi Minh City", routeIds: ["route_r2"] },
    { id: "sta_tan_binh", name: "Tan Binh", code: "TANBINH", address: "Tan Binh District, Ho Chi Minh City", routeIds: ["route_r2"] },
  ].map(withTimestamps);

  const fares = [
    { id: "fare_one_way", type: "one-way", routeId: "route_r1", price: 7000, promotionPercent: 0 },
    { id: "fare_daily", type: "daily", routeId: "route_r1", price: 25000, promotionPercent: 10 },
    { id: "fare_weekly", type: "weekly", routeId: "route_r1", price: 100000, promotionPercent: 5 },
    { id: "fare_monthly", type: "monthly", routeId: "route_r2", price: 300000, promotionPercent: 15 },
  ].map(withTimestamps);

  const gates = [
    { id: "gate_1", name: "Gate A1", stationId: "sta_ben_thanh", status: "open", mode: "entry" },
    { id: "gate_2", name: "Gate B1", stationId: "sta_suoi_tien", status: "closed", mode: "entry" },
    { id: "gate_3", name: "Gate C2", stationId: "sta_cho_lon", status: "open", mode: "exit" },
  ].map(withTimestamps);

  const tickets = [
    {
      id: "ticket_seed_1",
      code: "TKT001",
      userId: "usr_passenger",
      type: "one-way",
      routeId: "route_r1",
      originStationId: "sta_ben_thanh",
      destinationStationId: "sta_suoi_tien",
      quantity: 1,
      unitPrice: 7000,
      totalPrice: 7000,
      status: "active",
      qrCode: "QR-TKT001",
      purchasedAt: nowIso(),
      expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ].map(withTimestamps);

  const balanceHistory = [withTimestamps({ id: makeId("bal"), userId: "usr_passenger", change: 250000, balanceAfter: 250000, type: "seed", description: "Initial wallet balance" })];
  const transactions = [withTimestamps({ id: makeId("txn"), userId: "usr_passenger", type: "ticket_purchase", amount: -7000, method: "wallet", status: "success", reference: "TKT001", description: "Purchased one-way ticket" })];

  return {
    users,
    routes,
    stations,
    fares,
    gates,
    tickets,
    balanceHistory,
    transactions,
    incidents: [],
    validations: [],
    inspections: [],
    violations: [],
    notifications: [],
    refreshTokens: [],
    resetTokens: [],
    sessions: [],
    reports: [],
    reportExports: [],
    systemSettings: [
      withTimestamps({
        id: "settings_default",
        systemName: "Metro Ticket Management",
        supportEmail: "support@metro.com",
        maintenanceMode: false,
        email: { smtpHost: "smtp.metro.com", smtpPort: 587, sender: "noreply@metro.com" },
        notifications: { realtimeEnabled: true, emailAlerts: true, smsAlerts: false },
      }),
    ],
  };
}

async function ensureMongoSeeded() {
  if (!isMongoMode()) return;
  if (!mongoSeedPromise) {
    mongoSeedPromise = (async () => {
      const initial = await createInitialState();
      for (const name of COLLECTIONS) {
        const count = await collection(name).countDocuments();
        if (count === 0) {
          const docs = Array.isArray(initial[name]) ? initial[name] : [initial[name]];
          if (docs.length) {
            await collection(name).insertMany(docs.map((doc) => clone(doc)));
          }
        }
      }
    })();
  }
  await mongoSeedPromise;
}

async function getMemoryState() {
  if (!statePromise) {
    statePromise = createInitialState().then((state) => {
      state.systemSettings = state.systemSettings[0];
      return state;
    });
  }
  return statePromise;
}

async function queryMany(name, query = {}, options = {}) {
  if (isMongoMode()) {
    await ensureMongoSeeded();
    const cursor = collection(name).find(query);
    if (options.sort) cursor.sort(options.sort);
    if (typeof options.skip === "number") cursor.skip(options.skip);
    if (typeof options.limit === "number") cursor.limit(options.limit);
    const items = await cursor.toArray();
    return items.map(sanitizeDoc);
  }
  const state = await getMemoryState();
  return clone(state[name]);
}

async function queryOne(name, query = {}) {
  if (isMongoMode()) {
    await ensureMongoSeeded();
    return sanitizeDoc(await collection(name).findOne(query));
  }
  const state = await getMemoryState();
  return clone(state[name].find((item) => Object.entries(query).every(([key, value]) => item[key] === value)) || null);
}

async function insertOne(name, payload) {
  const doc = withTimestamps(payload);
  if (isMongoMode()) {
    await ensureMongoSeeded();
    await collection(name).insertOne(clone(doc));
    return doc;
  }
  const state = await getMemoryState();
  if (name === "systemSettings") {
    state.systemSettings = doc;
  } else {
    state[name].unshift(doc);
  }
  return clone(doc);
}

async function updateOne(name, filter, patch, options = {}) {
  if (isMongoMode()) {
    await ensureMongoSeeded();
    const nextPatch = options.replace ? patch : { $set: { ...patch, updatedAt: nowIso() } };
    await collection(name).updateOne(filter, nextPatch, { upsert: options.upsert || false });
    return queryOne(name, filter);
  }
  const state = await getMemoryState();
  if (name === "systemSettings") {
    state.systemSettings = { ...state.systemSettings, ...patch, updatedAt: nowIso() };
    return clone(state.systemSettings);
  }
  const item = state[name].find((entry) => Object.entries(filter).every(([key, value]) => entry[key] === value));
  if (!item) return null;
  Object.assign(item, patch, { updatedAt: nowIso() });
  return clone(item);
}

async function deleteOne(name, filter) {
  if (isMongoMode()) {
    await ensureMongoSeeded();
    const existing = await queryOne(name, filter);
    if (!existing) return null;
    await collection(name).deleteOne(filter);
    return existing;
  }
  const state = await getMemoryState();
  const index = state[name].findIndex((entry) => Object.entries(filter).every(([key, value]) => entry[key] === value));
  if (index === -1) return null;
  const [removed] = state[name].splice(index, 1);
  return clone(removed);
}

function sanitizeUser(user) {
  if (!user) return null;
  const { password, twoFactorSecret, ...safeUser } = user;
  return safeUser;
}

async function getUserById(id) {
  return queryOne("users", { id });
}

async function getUserByEmail(email) {
  return queryOne("users", { email: String(email).toLowerCase() });
}

async function listUsers({ page = 1, limit = 10, role, q, sortBy = "createdAt", sortOrder = "desc" }) {
  const users = await queryMany("users");
  let items = users;
  if (role) items = items.filter((user) => user.role === role);
  if (q) {
    const keyword = q.toLowerCase();
    items = items.filter((user) => user.name.toLowerCase().includes(keyword) || user.email.toLowerCase().includes(keyword));
  }
  items = items.sort((a, b) => String(a[sortBy] ?? "").localeCompare(String(b[sortBy] ?? "")) * (sortOrder === "asc" ? 1 : -1));
  const total = items.length;
  const offset = (Number(page) - 1) * Number(limit);
  return {
    users: items.slice(offset, offset + Number(limit)).map(sanitizeUser),
    pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.max(1, Math.ceil(total / Number(limit))) },
  };
}

async function createUser(payload) {
  const user = await insertOne("users", {
    id: makeId("usr"),
    name: payload.name,
    email: payload.email.toLowerCase(),
    password: payload.password,
    role: payload.role || "passenger",
    isActive: payload.isActive ?? true,
    phone: payload.phone || "",
    language: payload.language || "vi",
    theme: payload.theme || "system",
    balance: payload.balance || 0,
    twoFactorEnabled: payload.twoFactorEnabled || false,
    twoFactorSecret: payload.twoFactorSecret || null,
  });
  return sanitizeUser(user);
}

async function updateUser(id, patch) {
  const user = await updateOne("users", { id }, patch);
  return sanitizeUser(user);
}

async function deleteUser(id) {
  return sanitizeUser(await deleteOne("users", { id }));
}

async function saveSession(session) {
  return insertOne("sessions", session);
}

async function listSessions(userId) {
  return queryMany("sessions").then((items) => items.filter((session) => session.userId === userId));
}

async function revokeSession(sessionId, userId) {
  const session = await queryOne("sessions", { id: sessionId });
  if (!session || session.userId !== userId) return null;
  return updateOne("sessions", { id: sessionId }, { isActive: false });
}

async function saveRefreshToken(record) {
  return insertOne("refreshTokens", record);
}

async function findRefreshToken(token) {
  return queryOne("refreshTokens", { token });
}

async function revokeRefreshToken(token) {
  const record = await queryOne("refreshTokens", { token });
  if (!record) return null;
  return updateOne("refreshTokens", { token }, { isRevoked: true });
}

async function saveResetToken(record) {
  return insertOne("resetTokens", record);
}

async function findResetToken(token) {
  const record = await queryOne("resetTokens", { token });
  return record && !record.used ? record : null;
}

async function markResetTokenUsed(token) {
  return updateOne("resetTokens", { token }, { used: true });
}

async function addNotification(notification) {
  return insertOne("notifications", { id: makeId("noti"), read: false, ...notification });
}

async function listNotifications(user) {
  const items = await queryMany("notifications");
  return items.filter((item) => (item.userId && item.userId === user.id) || (item.role && item.role === user.role) || item.broadcast === true);
}

async function markNotificationRead(notificationId, userId) {
  const item = await queryOne("notifications", { id: notificationId });
  if (!item) return null;
  if (item.userId && item.userId !== userId) return null;
  return updateOne("notifications", { id: notificationId }, { read: true });
}

async function addTransaction(transaction) {
  return insertOne("transactions", { id: makeId("txn"), ...transaction });
}

async function addBalanceHistory(record) {
  return insertOne("balanceHistory", { id: makeId("bal"), ...record });
}

async function addTicket(ticket) {
  return insertOne("tickets", {
    id: makeId("ticket"),
    code: makeCode("TKT"),
    status: "active",
    qrCode: makeCode("QR"),
    purchasedAt: nowIso(),
    ...ticket,
  });
}

async function updateTicket(code, patch) {
  return updateOne("tickets", { code }, patch);
}

async function findTicketByCode(code) {
  return queryOne("tickets", { code });
}

async function listPassengerData(userId) {
  const user = await getUserById(userId);
  const tickets = await queryMany("tickets");
  const transactions = await queryMany("transactions");
  const balanceHistory = await queryMany("balanceHistory");
  return {
    balance: user?.balance || 0,
    tickets: tickets.filter((item) => item.userId === userId),
    transactions: transactions.filter((item) => item.userId === userId),
    balanceHistory: balanceHistory.filter((item) => item.userId === userId),
  };
}

async function addValidation(record) {
  return insertOne("validations", { id: makeId("val"), ...record });
}

async function addInspection(record) {
  return insertOne("inspections", { id: makeId("insp"), ...record });
}

async function addIncident(record) {
  return insertOne("incidents", { id: makeId("inc"), status: "open", ...record });
}

async function addViolation(record) {
  return insertOne("violations", { id: makeId("vio"), status: "unpaid", ...record });
}

async function updateViolation(id, patch) {
  return updateOne("violations", { id }, patch);
}

async function createReport(record) {
  return insertOne("reports", { id: makeId("report"), status: "completed", exportedFormats: ["csv", "pdf", "excel"], ...record });
}

async function listReports() {
  return queryMany("reports");
}

async function getReportById(id) {
  return queryOne("reports", { id });
}

async function getAdminData() {
  const [users, stations, routes, fares, gates, settings, reports, notifications] = await Promise.all([
    queryMany("users"),
    queryMany("stations"),
    queryMany("routes"),
    queryMany("fares"),
    queryMany("gates"),
    listStateSlice("systemSettings"),
    queryMany("reports"),
    queryMany("notifications"),
  ]);
  return clone({ users: users.map(sanitizeUser), stations, routes, fares, gates, settings, reports, notifications });
}

async function listStateSlice(name) {
  if (name === "systemSettings") {
    if (isMongoMode()) {
      await ensureMongoSeeded();
      const settings = await collection("systemSettings").findOne({ id: "settings_default" });
      return clone(sanitizeDoc(settings));
    }
    const state = await getMemoryState();
    return clone(state.systemSettings);
  }
  return clone(await queryMany(name));
}

async function replaceStateItem(name, id, patch) {
  return clone(await updateOne(name, { id }, patch));
}

async function addStateItem(name, payload, prefix) {
  return clone(await insertOne(name, { id: makeId(prefix), ...payload }));
}

async function deleteStateItem(name, id) {
  return clone(await deleteOne(name, { id }));
}

async function updateSettings(patch) {
  const current = await listStateSlice("systemSettings");
  const next = {
    ...current,
    ...patch,
    email: { ...(current?.email || {}), ...(patch.email || {}) },
    notifications: { ...(current?.notifications || {}), ...(patch.notifications || {}) },
    updatedAt: nowIso(),
  };
  if (isMongoMode()) {
    await ensureMongoSeeded();
    await collection("systemSettings").updateOne({ id: "settings_default" }, { $set: next }, { upsert: true });
    return clone(next);
  }
  const state = await getMemoryState();
  state.systemSettings = next;
  return clone(next);
}

async function getDashboardSummary() {
  const [tickets, validations, incidents, violations, users, transactions, notifications] = await Promise.all([
    queryMany("tickets"),
    queryMany("validations"),
    queryMany("incidents"),
    queryMany("violations"),
    queryMany("users"),
    queryMany("transactions"),
    queryMany("notifications"),
  ]);
  const openIncidents = incidents.filter((item) => item.status === "open").length;
  const unpaidViolations = violations.filter((item) => item.status === "unpaid").length;
  const unreadNotifications = notifications.filter((item) => !item.read).length;
  return {
    stats: {
      tickets: tickets.length,
      validations: validations.length,
      incidents: incidents.length,
      violations: violations.length,
      activePassengers: users.filter((user) => user.role === "passenger" && user.isActive).length,
      revenue: transactions.filter((item) => item.amount > 0 || item.type === "ticket_purchase").reduce((sum, item) => sum + Math.abs(item.amount), 0),
      openIncidents,
      unpaidViolations,
      unreadNotifications,
    },
    recentActivities: [
      ...transactions.slice(0, 4).map((item) => ({ id: item.id, type: item.type, title: item.description, createdAt: item.createdAt })),
      ...incidents.slice(0, 4).map((item) => ({ id: item.id, type: "incident", title: item.title, createdAt: item.createdAt })),
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 8),
  };
}

module.exports = {
  DEFAULT_PASSWORD,
  sanitizeUser,
  getUserById,
  getUserByEmail,
  listUsers,
  createUser,
  updateUser,
  deleteUser,
  saveSession,
  listSessions,
  revokeSession,
  saveRefreshToken,
  findRefreshToken,
  revokeRefreshToken,
  saveResetToken,
  findResetToken,
  markResetTokenUsed,
  addNotification,
  listNotifications,
  markNotificationRead,
  addTransaction,
  addBalanceHistory,
  addTicket,
  updateTicket,
  findTicketByCode,
  listPassengerData,
  addValidation,
  addInspection,
  addIncident,
  addViolation,
  updateViolation,
  createReport,
  listReports,
  getReportById,
  getAdminData,
  listStateSlice,
  replaceStateItem,
  addStateItem,
  deleteStateItem,
  updateSettings,
  getDashboardSummary,
  makeCode,
  makeId,
  nowIso,
  ensureMongoSeeded,
};
