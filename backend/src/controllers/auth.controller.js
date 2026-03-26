const bcrypt = require("bcryptjs");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require("../services/token.service");
const AppError = require("../utils/appError");
const { successResponse } = require("../utils/apiResponse");
const {
  DEFAULT_PASSWORD,
  createUser,
  getUserByEmail,
  getUserById,
  sanitizeUser,
  saveRefreshToken,
  findRefreshToken,
  revokeRefreshToken,
  saveResetToken,
  findResetToken,
  markResetTokenUsed,
  saveSession,
  listSessions,
  revokeSession,
  updateUser,
  makeCode,
  makeId,
  nowIso,
} = require("../data/appStore");

function sessionPayload(req, user) {
  return {
    id: makeId("sess"),
    userId: user.id,
    refreshToken: "",
    userAgent: req.headers["user-agent"] || "unknown",
    ipAddress: req.ip,
    lastSeenAt: nowIso(),
    isActive: true,
  };
}

function buildTokenPayload(user) {
  return { sub: user.id, role: user.role };
}

async function createAuthResponse(req, user) {
  const payload = buildTokenPayload(user);
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);
  const session = sessionPayload(req, user);
  session.refreshToken = refreshToken;
  await saveRefreshToken({
    id: makeId("rt"),
    userId: user.id,
    token: refreshToken,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    isRevoked: false,
    sessionId: session.id,
  });
  await saveSession(session);
  return {
    accessToken,
    refreshToken,
    sessionId: session.id,
    user: sanitizeUser(user),
  };
}

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    const existing = await getUserByEmail(email);
    if (existing) {
      throw new AppError("Email already exists", 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await createUser({
      name,
      email,
      password: passwordHash,
      role: "passenger",
      balance: 100000,
    });

    return successResponse(res, "Register success", { user }, 201);
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password, otpCode } = req.body;
    const user = await getUserByEmail(email);
    if (!user || !user.isActive) {
      throw new AppError("Invalid credentials", 401);
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      throw new AppError("Invalid credentials", 401);
    }

    if (user.twoFactorEnabled && otpCode !== user.twoFactorSecret) {
      throw new AppError("OTP code is required or invalid", 401);
    }

    const auth = await createAuthResponse(req, user);
    return successResponse(res, "Login success", auth);
  } catch (error) {
    return next(error);
  }
}

async function refreshAccessToken(req, res, next) {
  try {
    const { refreshToken } = req.body;
    const payload = verifyRefreshToken(refreshToken);
    const record = await findRefreshToken(refreshToken);
    if (!record || record.isRevoked || new Date(record.expiresAt) <= new Date()) {
      throw new AppError("Refresh token invalid or revoked", 401);
    }

    const user = await getUserById(payload.sub);
    if (!user || !user.isActive) {
      throw new AppError("Unauthorized", 401);
    }

    await revokeRefreshToken(refreshToken);
    const auth = await createAuthResponse(req, user);
    return successResponse(res, "Refresh token success", auth);
  } catch (error) {
    return next(error);
  }
}

async function logout(req, res, next) {
  try {
    await revokeRefreshToken(req.body.refreshToken);
    return successResponse(res, "Logout success", {});
  } catch (error) {
    return next(error);
  }
}

async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    const user = await getUserByEmail(email);
    if (!user) {
      return successResponse(res, "If the email exists, a reset link has been generated", {});
    }

    const resetToken = makeCode("RESET");
    await saveResetToken({
      id: makeId("reset"),
      userId: user.id,
      token: resetToken,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      used: false,
    });

    return successResponse(res, "Reset link generated", {
      resetToken,
      resetLink: `https://metro.local/reset-password?token=${resetToken}`,
      previewEmail: {
        to: user.email,
        subject: "Metro password reset",
        body: `Use token ${resetToken} to reset your password.`,
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function resetPassword(req, res, next) {
  try {
    const { token, newPassword } = req.body;
    const resetRecord = await findResetToken(token);
    if (!resetRecord || new Date(resetRecord.expiresAt) <= new Date()) {
      throw new AppError("Reset token invalid or expired", 400);
    }

    const password = await bcrypt.hash(newPassword, 10);
    await updateUser(resetRecord.userId, { password });
    await markResetTokenUsed(token);
    return successResponse(res, "Password reset success", {});
  } catch (error) {
    return next(error);
  }
}

async function changePassword(req, res, next) {
  try {
    const { oldPassword, newPassword } = req.body;
    const user = await getUserById(req.user.id);
    const valid = await bcrypt.compare(oldPassword, user.password);
    if (!valid) {
      throw new AppError("Old password is incorrect", 400);
    }

    const password = await bcrypt.hash(newPassword, 10);
    await updateUser(user.id, { password });
    return successResponse(res, "Change password success", {});
  } catch (error) {
    return next(error);
  }
}

async function setupTwoFactor(req, res, next) {
  try {
    const secret = String(Math.floor(100000 + Math.random() * 900000));
    const user = await updateUser(req.user.id, {
      twoFactorEnabled: false,
      twoFactorSecret: secret,
    });
    return successResponse(res, "2FA setup created", {
      otpSecret: secret,
      qrCodeValue: `otpauth://totp/Metro:${user.email}?secret=${secret}&issuer=Metro`,
    });
  } catch (error) {
    return next(error);
  }
}

async function verifyTwoFactor(req, res, next) {
  try {
    const { otpCode } = req.body;
    const user = await getUserById(req.user.id);
    if (!user.twoFactorSecret || otpCode !== user.twoFactorSecret) {
      throw new AppError("Invalid OTP code", 400);
    }
    await updateUser(user.id, { twoFactorEnabled: true });
    return successResponse(res, "2FA enabled", {});
  } catch (error) {
    return next(error);
  }
}

async function getSessions(req, res, next) {
  try {
    const sessions = await listSessions(req.user.id);
    return successResponse(res, "Get sessions success", { sessions });
  } catch (error) {
    return next(error);
  }
}

async function revokeMySession(req, res, next) {
  try {
    const session = await revokeSession(req.params.sessionId, req.user.id);
    if (!session) {
      throw new AppError("Session not found", 404);
    }
    return successResponse(res, "Session revoked", { session });
  } catch (error) {
    return next(error);
  }
}

async function resetUserPassword(req, res, next) {
  try {
    const password = await bcrypt.hash(DEFAULT_PASSWORD, 10);
    const user = await updateUser(req.params.userId, { password });
    if (!user) {
      throw new AppError("User not found", 404);
    }
    return successResponse(res, "Password reset to default", {
      user,
      temporaryPassword: DEFAULT_PASSWORD,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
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
};
