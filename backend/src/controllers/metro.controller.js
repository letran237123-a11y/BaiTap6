const AppError = require("../utils/appError");
const { successResponse } = require("../utils/apiResponse");
const {
  addBalanceHistory,
  addIncident,
  addInspection,
  addNotification,
  addStateItem,
  addTicket,
  addTransaction,
  addValidation,
  addViolation,
  findTicketByCode,
  getAdminData,
  getDashboardSummary,
  listNotifications,
  listPassengerData,
  listStateSlice,
  markNotificationRead,
  replaceStateItem,
  updateSettings,
  updateTicket,
  updateUser,
  updateViolation,
} = require("../data/appStore");
const { domainEvents, DOMAIN_EVENTS } = require("../events/domainEvents");

function resolveFare(fares, routeId, type) {
  return fares.find((fare) => fare.routeId === routeId && fare.type === type) || null;
}

async function getDashboard(req, res, next) {
  try {
    const summary = await getDashboardSummary();
    const notifications = await listNotifications(req.user);
    return successResponse(res, "Get dashboard success", {
      ...summary,
      notifications: notifications.slice(0, 10),
      quickStats: {
        passenger: ["Balance", "My tickets", "Transactions"],
        staff: ["Gate validations", "Incidents", "Gate status"],
        inspector: ["Violations", "Inspections", "Quick check"],
        admin: ["Users", "Stations", "Revenue"],
      }[req.user.role],
    });
  } catch (error) {
    return next(error);
  }
}

async function getCatalog(req, res, next) {
  try {
    const adminData = await getAdminData();
    return successResponse(res, "Get catalog success", {
      stations: adminData.stations,
      routes: adminData.routes,
      fares: adminData.fares,
      gates: adminData.gates,
    });
  } catch (error) {
    return next(error);
  }
}

async function purchaseTicket(req, res, next) {
  try {
    const { type, routeId, originStationId, destinationStationId, quantity = 1, paymentMethod = "wallet" } = req.body;
    const { fares } = await getAdminData();
    const fare = resolveFare(fares, routeId, type);
    if (!fare) {
      throw new AppError("Fare configuration not found", 400);
    }
    const unitPrice = fare.price - Math.round((fare.price * (fare.promotionPercent || 0)) / 100);
    const totalPrice = unitPrice * quantity;
    const user = await updateUser(req.user.id, {
      balance: Math.max(0, (req.user.balance || 0) - totalPrice),
    });

    const ticket = await addTicket({
      userId: req.user.id,
      type,
      routeId,
      originStationId,
      destinationStationId,
      quantity,
      unitPrice,
      totalPrice,
      paymentMethod,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    });

    await addTransaction({
      userId: req.user.id,
      type: "ticket_purchase",
      amount: -totalPrice,
      method: paymentMethod,
      status: "success",
      reference: ticket.code,
      description: `Purchased ${type} ticket`,
    });

    await addBalanceHistory({
      userId: req.user.id,
      change: -totalPrice,
      balanceAfter: user.balance,
      type: "ticket_purchase",
      description: `Purchase ${ticket.code}`,
    });

    domainEvents.emit(DOMAIN_EVENTS.TICKET_PURCHASED, {
      ticket,
      user: req.user,
    });

    return successResponse(res, "Purchase ticket success", { ticket, balance: user.balance }, 201);
  } catch (error) {
    return next(error);
  }
}

async function getPassengerOverview(req, res, next) {
  try {
    const overview = await listPassengerData(req.user.id);
    return successResponse(res, "Get passenger overview success", overview);
  } catch (error) {
    return next(error);
  }
}

async function topUpBalance(req, res, next) {
  try {
    const { amount, paymentMethod = "banking" } = req.body;
    const nextBalance = (req.user.balance || 0) + amount;
    const user = await updateUser(req.user.id, { balance: nextBalance });

    const transaction = await addTransaction({
      userId: req.user.id,
      type: "top_up",
      amount,
      method: paymentMethod,
      status: "success",
      reference: `TOPUP-${Date.now()}`,
      description: "Wallet top up",
    });

    await addBalanceHistory({
      userId: req.user.id,
      change: amount,
      balanceAfter: nextBalance,
      type: "top_up",
      description: "Top up wallet",
    });

    return successResponse(res, "Top up success", { balance: user.balance, transaction }, 201);
  } catch (error) {
    return next(error);
  }
}

async function validateEntry(req, res, next) {
  try {
    const ticket = await findTicketByCode(req.params.ticketCode);
    if (!ticket) {
      throw new AppError("Ticket not found", 404);
    }
    const isExpired = new Date(ticket.expiresAt) <= new Date();
    const status = isExpired ? "EXPIRED" : ticket.status === "used" ? "DENY_ENTRY" : "ALLOW_ENTRY";
    if (status === "ALLOW_ENTRY") {
      await updateTicket(ticket.code, { status: "used", validatedAt: new Date().toISOString() });
    }
    const validation = await addValidation({
      ticketCode: ticket.code,
      stationCode: req.body.stationCode,
      result: status,
      checkedBy: req.user,
      checkedAt: new Date().toISOString(),
    });

    domainEvents.emit(DOMAIN_EVENTS.TICKET_ENTRY_VALIDATED, validation);
    return successResponse(res, "Ticket entry validated", { ...validation, status });
  } catch (error) {
    return next(error);
  }
}

async function manualInspection(req, res, next) {
  try {
    const ticket = await findTicketByCode(req.params.ticketCode);
    if (!ticket) {
      throw new AppError("Ticket not found", 404);
    }
    const inspection = await addInspection({
      ticketCode: ticket.code,
      reason: req.body.reason,
      status: "PENDING_SUPERVISOR_REVIEW",
      createdBy: req.user,
      createdAt: new Date().toISOString(),
    });
    domainEvents.emit(DOMAIN_EVENTS.TICKET_MANUAL_INSPECTION_CREATED, inspection);
    return successResponse(res, "Manual inspection recorded", inspection, 201);
  } catch (error) {
    return next(error);
  }
}

async function getStaffOverview(req, res, next) {
  try {
    const validations = await listStateSlice("validations");
    const incidents = await listStateSlice("incidents");
    const gates = await listStateSlice("gates");
    return successResponse(res, "Get staff overview success", {
      validations,
      incidents,
      gates,
    });
  } catch (error) {
    return next(error);
  }
}

async function reportIncident(req, res, next) {
  try {
    const incident = await addIncident({
      ...req.body,
      reportedBy: req.user,
    });
    await addNotification({
      role: "admin",
      type: "incident",
      title: "Su co moi",
      message: incident.title,
    });
    return successResponse(res, "Incident reported", { incident }, 201);
  } catch (error) {
    return next(error);
  }
}

async function updateGateStatus(req, res, next) {
  try {
    const gate = await replaceStateItem("gates", req.params.id, req.body);
    if (!gate) {
      throw new AppError("Gate not found", 404);
    }
    domainEvents.emit(DOMAIN_EVENTS.GATE_STATUS_CHANGED, gate);
    return successResponse(res, "Gate updated", { gate });
  } catch (error) {
    return next(error);
  }
}

async function getInspectorOverview(req, res, next) {
  try {
    const inspections = await listStateSlice("inspections");
    const violations = await listStateSlice("violations");
    return successResponse(res, "Get inspector overview success", {
      inspections,
      violations,
      stats: {
        totalInspections: inspections.length,
        totalViolations: violations.length,
        violationRate: inspections.length ? Math.round((violations.length / inspections.length) * 100) : 0,
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function createViolation(req, res, next) {
  try {
    const violation = await addViolation({
      ...req.body,
      createdBy: req.user,
      photoUrl: req.body.photoUrl || "simulated-photo.jpg",
      signature: req.body.signature || "Inspector Signature",
      printPreviewUrl: `/violations/${Date.now()}/preview`,
    });
    domainEvents.emit(DOMAIN_EVENTS.VIOLATION_CREATED, violation);
    return successResponse(res, "Violation created", { violation }, 201);
  } catch (error) {
    return next(error);
  }
}

async function updateViolationStatus(req, res, next) {
  try {
    const violation = await updateViolation(req.params.id, { status: req.body.status });
    if (!violation) {
      throw new AppError("Violation not found", 404);
    }
    return successResponse(res, "Violation updated", { violation });
  } catch (error) {
    return next(error);
  }
}

async function quickCheck(req, res, next) {
  try {
    const ticket = await findTicketByCode(req.body.ticketCode);
    return successResponse(res, "Quick check success", {
      mode: req.body.mode,
      isValid: Boolean(ticket),
      ticket,
    });
  } catch (error) {
    return next(error);
  }
}

async function getAdminOverview(req, res, next) {
  try {
    const data = await getAdminData();
    const summary = await getDashboardSummary();
    return successResponse(res, "Get admin overview success", {
      ...data,
      analytics: summary.stats,
    });
  } catch (error) {
    return next(error);
  }
}

async function createAdminEntity(name, prefix, req, res, next) {
  try {
    const item = await addStateItem(name, req.body, prefix);
    return successResponse(res, "Create success", { item }, 201);
  } catch (error) {
    return next(error);
  }
}

async function updateAdminEntity(name, req, res, next) {
  try {
    const item = await replaceStateItem(name, req.params.id, req.body);
    if (!item) {
      throw new AppError("Item not found", 404);
    }
    return successResponse(res, "Update success", { item });
  } catch (error) {
    return next(error);
  }
}

async function deleteAdminEntity(name, req, res, next) {
  try {
    const { deleteStateItem } = require("../data/appStore");
    const item = await deleteStateItem(name, req.params.id);
    if (!item) {
      throw new AppError("Item not found", 404);
    }
    return successResponse(res, "Delete success", { item });
  } catch (error) {
    return next(error);
  }
}

async function getReportsAnalytics(req, res, next) {
  try {
    const summary = await getDashboardSummary();
    const reports = await listStateSlice("reports");
    return successResponse(res, "Get analytics success", {
      charts: {
        salesByType: [
          { label: "One-way", value: 32 },
          { label: "Daily", value: 14 },
          { label: "Weekly", value: 8 },
          { label: "Monthly", value: 5 },
        ],
        gateStatuses: await listStateSlice("gates"),
      },
      metrics: summary.stats,
      reports,
      exports: ["pdf", "excel", "csv"],
    });
  } catch (error) {
    return next(error);
  }
}

async function getNotifications(req, res, next) {
  try {
    const notifications = await listNotifications(req.user);
    return successResponse(res, "Get notifications success", { notifications });
  } catch (error) {
    return next(error);
  }
}

async function readNotification(req, res, next) {
  try {
    const notification = await markNotificationRead(req.params.id, req.user.id);
    if (!notification) {
      throw new AppError("Notification not found", 404);
    }
    return successResponse(res, "Notification updated", { notification });
  } catch (error) {
    return next(error);
  }
}

async function getSettings(req, res, next) {
  try {
    const adminData = await getAdminData();
    return successResponse(res, "Get settings success", { settings: adminData.settings });
  } catch (error) {
    return next(error);
  }
}

async function saveSettings(req, res, next) {
  try {
    const settings = await updateSettings(req.body);
    domainEvents.emit(DOMAIN_EVENTS.SYSTEM_ALERT, {
      title: "System settings updated",
      message: "Configuration has been changed by admin.",
    });
    return successResponse(res, "Update settings success", { settings });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getDashboard,
  getCatalog,
  purchaseTicket,
  getPassengerOverview,
  topUpBalance,
  validateEntry,
  manualInspection,
  getStaffOverview,
  reportIncident,
  updateGateStatus,
  getInspectorOverview,
  createViolation,
  updateViolationStatus,
  quickCheck,
  getAdminOverview,
  createAdminEntity,
  updateAdminEntity,
  deleteAdminEntity,
  getReportsAnalytics,
  getNotifications,
  readNotification,
  getSettings,
  saveSettings,
};
