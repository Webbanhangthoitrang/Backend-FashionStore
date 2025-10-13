const jwt = require("jsonwebtoken");
const db = require("../config/database");
const responseHelper = require("../utils/responseHelper");
const { USER_ROLES } = require("../config/constants");

const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const JWT_SECRET = process.env.JWT_SECRET || "change_this_secret";

/**
 * Middleware xác thực token và attach user
 */
const auth = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");
    if (!token) {
      return responseHelper.unauthorized(res, "Access token required");
    }

    const decoded = jwt.verify(token, JWT_SECRET);

    // Nếu là admin env
    if (decoded.email === ADMIN_EMAIL) {
      req.user = {
        id: 0,
        name: "Admin",
        email: ADMIN_EMAIL,
        roleId: USER_ROLES.ADMIN,
      };
      return next();
    }

    // Lấy user từ DB
    const [rows] = await db.query(
      "SELECT id, name, email, roleId FROM users WHERE id = ? LIMIT 1",
      [decoded.id]
    );
    if (rows.length === 0) {
      return responseHelper.unauthorized(res, "Invalid token - user not found");
    }

    req.user = rows[0];
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return responseHelper.unauthorized(res, "Token expired");
    }
    return responseHelper.unauthorized(res, "Invalid token");
  }
};

/**
 * Middleware kiểm tra role dynamic
 * @param allowedRoles array các roleId được phép
 */
const roleAuth = (allowedRoles = []) => {
  return (req, res, next) => {
    auth(req, res, () => {
      if (!allowedRoles.includes(req.user.roleId)) {
        return responseHelper.forbidden(res, "Access denied");
      }
      next();
    });
  };
};

/**
 * Middleware optionalAuth: có token thì parse user, không có cũng ok
 */
const optionalAuth = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");
    if (token) {
      const decoded = jwt.verify(token, JWT_SECRET);

      if (decoded.email === ADMIN_EMAIL) {
        req.user = {
          id: 0,
          name: "Admin",
          email: ADMIN_EMAIL,
          roleId: USER_ROLES.ADMIN,
        };
      } else {
        const [rows] = await db.query(
          "SELECT id, name, email, roleId FROM users WHERE id = ? LIMIT 1",
          [decoded.id]
        );
        if (rows.length > 0) {
          req.user = rows[0];
        }
      }
    }
  } catch (error) {
    // Không cần token hoặc lỗi token → bỏ qua
  } finally {
    next();
  }
};

// Middleware cho admin
const adminAuth = () => roleAuth([USER_ROLES.ADMIN]);

// Middleware cho customer (và admin cũng được)
const customerAuth = () => roleAuth([USER_ROLES.CUSTOMER]);

module.exports = { auth, adminAuth, customerAuth, optionalAuth };
