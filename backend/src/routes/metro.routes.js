const express = require("express");
const {
  createAdminEntity,
  createViolation,
  deleteAdminEntity,
  getAdminOverview,
  getCatalog,
  getDashboard,
  getInspectorOverview,
  getNotifications,
  getPassengerOverview,
  getReportsAnalytics,
  getSettings,
  getStaffOverview,
  manualInspection,
  purchaseTicket,
  quickCheck,
  readNotification,
  reportIncident,
  saveSettings,
  topUpBalance,
  updateAdminEntity,
  updateGateStatus,
  updateViolationStatus,
  validateEntry,
} = require("../controllers/metro.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorizeRoles } = require("../middlewares/role.middleware");
const { validate } = require("../middlewares/validate.middleware");
const {
  gateStatusSchema,
  genericCrudSchema,
  incidentSchema,
  manualInspectionSchema,
  purchaseTicketSchema,
  quickCheckSchema,
  topUpSchema,
  validateEntrySchema,
  violationSchema,
  violationStatusSchema,
} = require("../validators/metro.validator");

const router = express.Router();

router.use(authenticate);

router.get("/dashboard", getDashboard);
router.get("/catalog", getCatalog);
router.get("/notifications", getNotifications);
router.patch("/notifications/:id/read", readNotification);

router.get("/passenger/overview", authorizeRoles("passenger", "admin"), getPassengerOverview);
router.post("/passenger/purchase-ticket", authorizeRoles("passenger", "admin"), validate(purchaseTicketSchema), purchaseTicket);
router.post("/passenger/top-up", authorizeRoles("passenger", "admin"), validate(topUpSchema), topUpBalance);

router.get("/staff/overview", authorizeRoles("staff", "admin"), getStaffOverview);
router.post("/staff/incidents", authorizeRoles("staff", "admin"), validate(incidentSchema), reportIncident);
router.patch("/staff/gates/:id", authorizeRoles("staff", "admin"), validate(gateStatusSchema), updateGateStatus);
router.post("/tickets/:ticketCode/validate-entry", authorizeRoles("staff", "admin"), validate(validateEntrySchema), validateEntry);

router.get("/inspector/overview", authorizeRoles("inspector", "admin"), getInspectorOverview);
router.post("/inspector/violations", authorizeRoles("inspector", "admin"), validate(violationSchema), createViolation);
router.patch("/inspector/violations/:id/status", authorizeRoles("inspector", "admin"), validate(violationStatusSchema), updateViolationStatus);
router.post("/inspector/quick-check", authorizeRoles("inspector", "admin"), validate(quickCheckSchema), quickCheck);
router.post("/tickets/:ticketCode/manual-inspection", authorizeRoles("inspector", "admin"), validate(manualInspectionSchema), manualInspection);

router.get("/admin/overview", authorizeRoles("admin"), getAdminOverview);
router.get("/admin/reports-analytics", authorizeRoles("admin"), getReportsAnalytics);
router.get("/admin/settings", authorizeRoles("admin"), getSettings);
router.patch("/admin/settings", authorizeRoles("admin"), validate(genericCrudSchema), saveSettings);

router.post("/admin/stations", authorizeRoles("admin"), validate(genericCrudSchema), (req, res, next) =>
  createAdminEntity("stations", "sta", req, res, next)
);
router.patch("/admin/stations/:id", authorizeRoles("admin"), validate(genericCrudSchema), (req, res, next) =>
  updateAdminEntity("stations", req, res, next)
);
router.delete("/admin/stations/:id", authorizeRoles("admin"), (req, res, next) =>
  deleteAdminEntity("stations", req, res, next)
);

router.post("/admin/routes", authorizeRoles("admin"), validate(genericCrudSchema), (req, res, next) =>
  createAdminEntity("routes", "route", req, res, next)
);
router.patch("/admin/routes/:id", authorizeRoles("admin"), validate(genericCrudSchema), (req, res, next) =>
  updateAdminEntity("routes", req, res, next)
);
router.delete("/admin/routes/:id", authorizeRoles("admin"), (req, res, next) =>
  deleteAdminEntity("routes", req, res, next)
);

router.post("/admin/fares", authorizeRoles("admin"), validate(genericCrudSchema), (req, res, next) =>
  createAdminEntity("fares", "fare", req, res, next)
);
router.patch("/admin/fares/:id", authorizeRoles("admin"), validate(genericCrudSchema), (req, res, next) =>
  updateAdminEntity("fares", req, res, next)
);
router.delete("/admin/fares/:id", authorizeRoles("admin"), (req, res, next) =>
  deleteAdminEntity("fares", req, res, next)
);

router.post("/admin/gates", authorizeRoles("admin"), validate(genericCrudSchema), (req, res, next) =>
  createAdminEntity("gates", "gate", req, res, next)
);
router.patch("/admin/gates/:id", authorizeRoles("admin"), validate(genericCrudSchema), (req, res, next) =>
  updateAdminEntity("gates", req, res, next)
);
router.delete("/admin/gates/:id", authorizeRoles("admin"), (req, res, next) =>
  deleteAdminEntity("gates", req, res, next)
);

module.exports = router;
