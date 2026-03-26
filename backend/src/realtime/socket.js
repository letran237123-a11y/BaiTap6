const { Server } = require("socket.io");
const { verifyAccessToken } = require("../services/token.service");
const { getUserById, addNotification } = require("../data/appStore");
const { domainEvents, DOMAIN_EVENTS } = require("../events/domainEvents");

let ioInstance = null;

async function socketAuth(socket, next) {
  try {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers?.authorization?.replace("Bearer ", "");

    if (!token) {
      return next(new Error("Unauthorized"));
    }

    const payload = verifyAccessToken(token);
    const user = await getUserById(payload.sub);
    if (!user || !user.isActive) {
      return next(new Error("Unauthorized"));
    }

    socket.user = user;
    return next();
  } catch (error) {
    return next(new Error("Unauthorized"));
  }
}

function initializeSocket(server) {
  if (ioInstance) {
    return ioInstance;
  }

  ioInstance = new Server(server, {
    cors: { origin: "*" },
  });

  ioInstance.use(socketAuth);

  ioInstance.on("connection", (socket) => {
    socket.join(`role:${socket.user.role}`);
    socket.join(`user:${socket.user.id}`);

    socket.emit("socket.ready", {
      userId: socket.user.id,
      role: socket.user.role,
    });
  });

  attachDomainEventListeners(ioInstance);

  return ioInstance;
}

function emitRole(io, role, eventName, payload) {
  io.to(`role:${role}`).emit(eventName, payload);
}

function attachDomainEventListeners(io) {
  if (io.__metroListenersAttached) {
    return;
  }
  io.__metroListenersAttached = true;

  domainEvents.on(DOMAIN_EVENTS.TICKET_PURCHASED, async (payload) => {
    await addNotification({
      role: "staff",
      type: "ticket",
      title: "Ve moi vua duoc mua",
      message: `${payload.ticket.code} duoc mua boi ${payload.user.name}`,
    });
    emitRole(io, "staff", "ticket.purchased", payload);
  });

  domainEvents.on(DOMAIN_EVENTS.TICKET_ENTRY_VALIDATED, async (payload) => {
    emitRole(io, "staff", "ticket.validated", payload);
    emitRole(io, "admin", "dashboard.updated", payload);
  });

  domainEvents.on(DOMAIN_EVENTS.TICKET_MANUAL_INSPECTION_CREATED, async (payload) => {
    await addNotification({
      role: "admin",
      type: "inspection",
      title: "Bien ban kiem tra moi",
      message: `${payload.ticketCode} can duyet bo sung`,
    });
    emitRole(io, "admin", "inspection.created", payload);
  });

  domainEvents.on(DOMAIN_EVENTS.VIOLATION_CREATED, async (payload) => {
    await addNotification({
      role: "admin",
      type: "violation",
      title: "Vi pham moi",
      message: `${payload.passengerName} - ${payload.violationType}`,
    });
    emitRole(io, "admin", "violation.created", payload);
  });

  domainEvents.on(DOMAIN_EVENTS.GATE_STATUS_CHANGED, (payload) => {
    io.emit("gate.status.changed", payload);
  });

  domainEvents.on(DOMAIN_EVENTS.SYSTEM_ALERT, async (payload) => {
    await addNotification({
      broadcast: true,
      type: "system",
      title: payload.title,
      message: payload.message,
    });
    io.emit("system.alert", payload);
  });
}

function getIo() {
  return ioInstance;
}

async function closeSocket() {
  if (ioInstance) {
    await ioInstance.close();
    ioInstance = null;
  }
}

module.exports = {
  initializeSocket,
  getIo,
  closeSocket,
};
