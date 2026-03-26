const bcrypt = require("bcryptjs");
const AppError = require("../utils/appError");
const { successResponse } = require("../utils/apiResponse");
const {
  DEFAULT_PASSWORD,
  createUser,
  deleteUser,
  getUserById,
  listUsers,
  sanitizeUser,
  updateUser,
} = require("../data/appStore");

async function getMe(req, res, next) {
  try {
    return successResponse(res, "Get profile success", { user: req.user });
  } catch (error) {
    return next(error);
  }
}

async function updateMe(req, res, next) {
  try {
    const user = await updateUser(req.user.id, req.body);
    return successResponse(res, "Update profile success", { user });
  } catch (error) {
    return next(error);
  }
}

async function getUsers(req, res, next) {
  try {
    const result = await listUsers(req.query);
    return successResponse(res, "Get users success", result);
  } catch (error) {
    return next(error);
  }
}

async function getUser(req, res, next) {
  try {
    const user = await getUserById(req.params.id);
    if (!user) {
      throw new AppError("User not found", 404);
    }
    return successResponse(res, "Get user success", { user: sanitizeUser(user) });
  } catch (error) {
    return next(error);
  }
}

async function createManagedUser(req, res, next) {
  try {
    const password = await bcrypt.hash(req.body.password || DEFAULT_PASSWORD, 10);
    const user = await createUser({ ...req.body, password });
    return successResponse(res, "Create user success", { user }, 201);
  } catch (error) {
    return next(error);
  }
}

async function updateManagedUser(req, res, next) {
  try {
    const user = await updateUser(req.params.id, req.body);
    if (!user) {
      throw new AppError("User not found", 404);
    }
    return successResponse(res, "Update user success", { user });
  } catch (error) {
    return next(error);
  }
}

async function deleteManagedUser(req, res, next) {
  try {
    const user = await deleteUser(req.params.id);
    if (!user) {
      throw new AppError("User not found", 404);
    }
    return successResponse(res, "Delete user success", { user });
  } catch (error) {
    return next(error);
  }
}

async function updateUserRole(req, res, next) {
  try {
    const user = await updateUser(req.params.id, { role: req.body.role });
    if (!user) {
      throw new AppError("User not found", 404);
    }
    return successResponse(res, "Update role success", { user });
  } catch (error) {
    return next(error);
  }
}

async function toggleUserStatus(req, res, next) {
  try {
    const user = await updateUser(req.params.id, { isActive: req.body.isActive });
    if (!user) {
      throw new AppError("User not found", 404);
    }
    return successResponse(res, "Update user status success", { user });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getMe,
  updateMe,
  getUsers,
  getUser,
  createManagedUser,
  updateManagedUser,
  deleteManagedUser,
  updateUserRole,
  toggleUserStatus,
};
