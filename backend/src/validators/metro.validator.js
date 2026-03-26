const Joi = require("joi");

const validateEntrySchema = Joi.object({
  stationCode: Joi.string().trim().min(2).max(20).required(),
});

const manualInspectionSchema = Joi.object({
  reason: Joi.string().trim().min(5).max(300).required(),
});

const purchaseTicketSchema = Joi.object({
  type: Joi.string().valid("one-way", "daily", "weekly", "monthly").required(),
  routeId: Joi.string().required(),
  originStationId: Joi.string().required(),
  destinationStationId: Joi.string().required(),
  quantity: Joi.number().integer().min(1).max(10).required(),
  paymentMethod: Joi.string().valid("wallet", "card", "cash", "banking").default("wallet"),
});

const topUpSchema = Joi.object({
  amount: Joi.number().integer().min(10000).max(5000000).required(),
  paymentMethod: Joi.string().valid("banking", "card", "cash").default("banking"),
});

const incidentSchema = Joi.object({
  type: Joi.string().required(),
  title: Joi.string().trim().min(3).max(120).required(),
  description: Joi.string().trim().min(5).max(500).required(),
  stationId: Joi.string().allow(""),
  severity: Joi.string().valid("low", "medium", "high").default("medium"),
});

const gateStatusSchema = Joi.object({
  status: Joi.string().valid("open", "closed", "maintenance").required(),
  mode: Joi.string().valid("entry", "exit").required(),
});

const violationSchema = Joi.object({
  passengerName: Joi.string().trim().min(2).required(),
  passengerIdNumber: Joi.string().trim().min(6).required(),
  violationType: Joi.string().required(),
  description: Joi.string().trim().min(5).required(),
  fineAmount: Joi.number().integer().min(0).required(),
  photoUrl: Joi.string().allow(""),
  signature: Joi.string().allow(""),
  stationId: Joi.string().allow(""),
});

const violationStatusSchema = Joi.object({
  status: Joi.string().valid("paid", "unpaid", "appealed").required(),
});

const quickCheckSchema = Joi.object({
  ticketCode: Joi.string().required(),
  mode: Joi.string().valid("qr", "nfc").required(),
});

const genericCrudSchema = Joi.object().unknown(true);

module.exports = {
  validateEntrySchema,
  manualInspectionSchema,
  purchaseTicketSchema,
  topUpSchema,
  incidentSchema,
  gateStatusSchema,
  violationSchema,
  violationStatusSchema,
  quickCheckSchema,
  genericCrudSchema,
};
