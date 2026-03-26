const express = require("express");
const {
  getMe,
  updateMe,
  getUsers,
  getUser,
  createManagedUser,
  updateManagedUser,
  deleteManagedUser,
  updateUserRole,
  toggleUserStatus,
} = require("../controllers/user.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorizeRoles } = require("../middlewares/role.middleware");
const { validate } = require("../middlewares/validate.middleware");
const {
  updateRoleSchema,
  getUsersQuerySchema,
  createUserSchema,
  updateUserSchema,
  updateUserStatusSchema,
} = require("../validators/user.validator");

const router = express.Router();

router.get("/me", authenticate, getMe);
router.patch("/me", authenticate, validate(updateUserSchema), updateMe);
router.get(
  "/",
  authenticate,
  authorizeRoles("admin"),
  validate(getUsersQuerySchema, "query"),
  getUsers
);
router.get("/:id", authenticate, authorizeRoles("admin"), getUser);
router.post(
  "/",
  authenticate,
  authorizeRoles("admin"),
  validate(createUserSchema),
  createManagedUser
);
router.patch(
  "/:id",
  authenticate,
  authorizeRoles("admin"),
  validate(updateUserSchema),
  updateManagedUser
);
router.patch(
  "/:id/status",
  authenticate,
  authorizeRoles("admin"),
  validate(updateUserStatusSchema),
  toggleUserStatus
);
router.patch(
  "/:id/role",
  authenticate,
  authorizeRoles("admin"),
  validate(updateRoleSchema),
  updateUserRole
);
router.delete("/:id", authenticate, authorizeRoles("admin"), deleteManagedUser);

module.exports = router;
