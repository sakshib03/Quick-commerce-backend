const pool = require("../config/db");

const createStoreStaff = async (userId, storeId) => {
  const result = await pool.query(
    `INSERT INTO store_staff
      (user_id, store_id)
     VALUES
      ($1, $2)
     RETURNING *`,
    [userId, storeId],
  );

  return result.rows[0];
};

const getStaffByStoreId = async (storeId) => {
  const result = await pool.query(
    `SELECT
      ss.id,
      ss.user_id,
      ss.store_id,
      ss.assigned_at,
      ss.unassigned_at,
      u.name,
      u.email,
      u.phone,
      u.status
   FROM store_staff ss
   JOIN users u ON ss.user_id = u.id
   WHERE ss.store_id = $1
     AND ss.unassigned_at IS NULL
   ORDER BY ss.id`,
    [storeId],
  );

  return result.rows;
};

const unassignStoreStaff = async (staffId) => {
  const result = await pool.query(
    `UPDATE store_staff
     SET unassigned_at = CURRENT_TIMESTAMP
     WHERE id = $1
       AND unassigned_at IS NULL
     RETURNING *`,
    [staffId],
  );

  return result.rows[0];
};

const getActiveStaffAssignment = async (userId, storeId) => {
  const result = await pool.query(
    `SELECT *
     FROM store_staff
     WHERE user_id = $1
       AND store_id = $2
       AND unassigned_at IS NULL
     LIMIT 1`,
    [userId, storeId],
  );

  return result.rows[0];
};

const getStoreStaffById = async (staffId) => {
  const result = await pool.query(
    `SELECT *
     FROM store_staff
     WHERE id = $1`,
    [staffId],
  );

  return result.rows[0];
};

const getUserById = async (userId) => {
  const result = await pool.query(
    `SELECT id, role_id, status
    FROM users
    WHERE id=$1`,
    [userId],
  );

  return result.rows[0];
};

module.exports = {
  createStoreStaff,
  getStaffByStoreId,
  unassignStoreStaff,
  getActiveStaffAssignment,
  getStoreStaffById,
  getUserById,
};
