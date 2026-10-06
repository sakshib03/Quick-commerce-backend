const pool = require("../config/db");

const authorizePermission = (permission) => {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!permission) {
      return res.status(500).json({
        success: false,
        message: "Permission is not configured",
      });
    }

    try {
      const result = await pool.query(
        `SELECT 1
         FROM role_permissions rp
         JOIN permissions p
           ON rp.permission_id = p.id
         WHERE rp.role_id = $1
           AND p.name = $2`,
        [req.user.roleId, permission]
      );

      if (result.rows.length === 0) {
        return res.status(403).json({
          success: false,
          message: "Permission denied",
        });
      }

      next();
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  };
};

module.exports = authorizePermission;