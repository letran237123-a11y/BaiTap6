const { verifyAccessToken } = require("../services/token.service");
const AppError = require("../utils/appError");
const { getUserById, sanitizeUser } = require("../data/appStore");

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
      return next(new AppError("Unauthorized", 401));
    }

    const payload = verifyAccessToken(token);
    const user = await getUserById(payload.sub);
    if (!user || !user.isActive) {
      return next(new AppError("Unauthorized", 401));
    }

    req.user = sanitizeUser(user);
    return next();
  } catch (error) {
    return next(new AppError("Unauthorized", 401));
  }
}

module.exports = {
  authenticate,
};
