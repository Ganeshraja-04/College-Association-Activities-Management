const db = require("../config/db");

// Verify that the user is authenticated and approved
const verifyUserStatus = async (req, res, next) => {
  try {
    const userId = req.headers["x-user-id"] || (req.body && req.body.current_user_id) || (req.query && req.query.current_user_id);

    if (!userId) {
      // If no user ID header is provided, allow request to proceed (for public/unauthenticated endpoints if any)
      return next();
    }

    const [users] = await db.query(
      `SELECT user_id, name, username, email, role, status, position, roll_number
       FROM users
       WHERE user_id = ?`,
      [userId]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: "User not found.",
      });
    }

    const user = users[0];

    if (user.status === "PENDING") {
      return res.status(403).json({
        success: false,
        message: "Your account is pending admin approval.",
      });
    }

    if (user.status === "REJECTED") {
      return res.status(403).json({
        success: false,
        message: "Your account has been rejected by the administrator.",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Auth status verification error:", error);
    res.status(500).json({
      success: false,
      message: "Authentication check failed.",
    });
  }
};

// Middleware to enforce Admin role
const requireAdmin = async (req, res, next) => {
  const userId = req.headers["x-user-id"] || (req.body && req.body.current_user_id) || (req.query && req.query.current_user_id);
  const userRole = req.headers["x-user-role"] || (req.user && req.user.role);

  if (req.user && req.user.role === "ADMIN") {
    return next();
  }

  if (userId) {
    const [users] = await db.query("SELECT role FROM users WHERE user_id = ?", [userId]);
    if (users.length > 0 && users[0].role === "ADMIN") {
      return next();
    }
  }

  return res.status(403).json({
    success: false,
    message: "Access denied. Admin privileges required.",
  });
};

// Check if user is a Treasurer (Role TREASURER or ASSOCIATION_MEMBER with position Treasurer / Joint Treasurer)
const isUserTreasurer = (user) => {
  if (!user) return false;
  if (user.role === "TREASURER") return true;
  if (
    user.role === "ASSOCIATION_MEMBER" &&
    (user.position === "Treasurer" || user.position === "Joint Treasurer")
  ) {
    return true;
  }
  return false;
};

module.exports = {
  verifyUserStatus,
  requireAdmin,
  isUserTreasurer,
};
