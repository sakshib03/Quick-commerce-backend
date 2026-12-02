const pool = require("../config/db");

const getUserById = async (id) => {
  const result = await pool.query(
    "SELECT id, name, email, phone, role_id, store_id, status FROM users WHERE id = $1",
    [id],
  );
  return result.rows[0];
};

const getAllUsers=async()=>{
  const result=await pool.query(
    "SELECT id, name, email, phone, role_id, store_id, status FROM users ORDER BY id"
  );
  return result.rows;
}

const createUser = async (userData) => {
  const result = await pool.query(
    `INSERT INTO users
      (name, email, phone, password_hash, role_id, status)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, name, email, phone, role_id, store_id, status`,
    [
      userData.name,
      userData.email,
      userData.phone,
      userData.password_hash,
      userData.role_id,
      userData.status || "ACTIVE",
    ]
  );

  return result.rows[0];
};

const getRoleById = async (roleId) => {
  const result = await pool.query(
    "SELECT id, name FROM roles WHERE id = $1",
    [roleId]
  );

  return result.rows[0];
};

const getUserByEmail=async(email)=>{
  const result=await pool.query(
    "SELECT id, name, email, phone, role_id, store_id, status FROM users WHERE email=$1",
    [email]
  );

  return result.rows[0];
};

const getRoleByName = async (name) => {
  const result = await pool.query(
    "SELECT id, name FROM roles WHERE name = $1",
    [name]
  );

  return result.rows[0];
};

const getUserForLogin=async(email)=>{
  const result=await pool.query(
     `SELECT id, name, email, phone, password_hash, role_id, store_id, status
     FROM users
     WHERE email = $1`,
     [email]
  );

  return result.rows[0];
};

const updateUserStatus = async (id, status) => {
  const result = await pool.query(
    `UPDATE users
     SET status = $1,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $2
     RETURNING id, name, email, phone, role_id, store_id, status`,
    [status, id]
  );

  return result.rows[0];
};

module.exports = {
  getUserById,
  getAllUsers,
  createUser,
  getRoleById,
  getRoleByName,
  getUserByEmail,
  getUserForLogin,
  updateUserStatus,
};
