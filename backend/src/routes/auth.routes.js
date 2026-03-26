const express = require("express");
const {
  register,
  login,
  refreshAccessToken,
  logout,
  forgotPassword,
  resetPassword,
  changePassword,
  setupTwoFactor,
  verifyTwoFactor,
  getSessions,
  revokeMySession,
  resetUserPassword,
} = require("../controllers/auth.controller");
const { validate } = require("../middlewares/validate.middleware");
const { createRateLimit } = require("../middlewares/rateLimit.middleware");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorizeRoles } = require("../middlewares/role.middleware");
const {
  registerSchema,
  loginSchema,
  refreshSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  verifyTwoFactorSchema,
} = require("../validators/auth.validator");

const router = express.Router();

router.post(
  "/register",
  createRateLimit({ windowMs: 60_000, limit: 20 }),
  validate(registerSchema),
  register
);
router.post(
  "/login",
  createRateLimit({ windowMs: 60_000, limit: 10 }),
  validate(loginSchema),
  login
);
router.post("/refresh-token", validate(refreshSchema), refreshAccessToken);
router.post("/logout", validate(refreshSchema), logout);
router.post("/forgot-password", validate(forgotPasswordSchema), forgotPassword);
router.post("/reset-password", validate(resetPasswordSchema), resetPassword);
router.post("/change-password", authenticate, validate(changePasswordSchema), changePassword);
router.post("/2fa/setup", authenticate, setupTwoFactor);
router.post("/2fa/verify", authenticate, validate(verifyTwoFactorSchema), verifyTwoFactor);
router.get("/sessions", authenticate, getSessions);
router.delete("/sessions/:sessionId", authenticate, revokeMySession);
router.post(
  "/admin/users/:userId/reset-password",
  authenticate,
  authorizeRoles("admin"),
  resetUserPassword
);

module.exports = router;
