const pool = require("../config/db");

const createAuditLog = async ({ userId, action, entityType, entityId, oldData, newData }) => {
  const result = await pool.query(
    `INSERT INTO audit_logs (
      user_id,
      action,
      entity_type,
      entity_id,
      old_data,
      new_data,
      created_at
    )
    VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
    RETURNING *`,
    [
      userId || null,
      action,
      entityType || null,
      entityId || null,
      oldData ? JSON.stringify(oldData) : null,
      newData ? JSON.stringify(newData) : null,
    ]
  );

  return result.rows[0];
};

const getAuditLogById = async (id) => {
  const result = await pool.query(
    `SELECT a.*, u.name AS user_name, u.email AS user_email
     FROM audit_logs a
     LEFT JOIN users u ON u.id = a.user_id
     WHERE a.id = $1`,
    [id]
  );
  return result.rows[0];
};

const getAllAuditLogs = async (filters = {}, { page = 1, limit = 10 } = {}) => {
  const offset = (page - 1) * limit;
  const values = [];
  let whereClauses = [];

  if (filters.userId) {
    values.push(filters.userId);
    whereClauses.push(`a.user_id = $${values.length}`);
  }

  if (filters.action) {
    values.push(filters.action);
    whereClauses.push(`a.action = $${values.length}`);
  }

  if (filters.entityType) {
    values.push(filters.entityType);
    whereClauses.push(`a.entity_type = $${values.length}`);
  }

  if (filters.entityId) {
    values.push(filters.entityId);
    whereClauses.push(`a.entity_id = $${values.length}`);
  }

  const whereStr = whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : "";

  const dataQuery = `
    SELECT a.*, u.name AS user_name, u.email AS user_email
    FROM audit_logs a
    LEFT JOIN users u ON u.id = a.user_id
    ${whereStr}
    ORDER BY a.created_at DESC
    LIMIT $${values.length + 1} OFFSET $${values.length + 2}
  `;

  const countQuery = `
    SELECT COUNT(*) AS total
    FROM audit_logs a
    ${whereStr}
  `;

  const dataRes = await pool.query(dataQuery, [...values, limit, offset]);
  const countRes = await pool.query(countQuery, values);

  return {
    logs: dataRes.rows,
    total: parseInt(countRes.rows[0].total, 10),
  };
};

module.exports = {
  createAuditLog,
  getAuditLogById,
  getAllAuditLogs,
};
