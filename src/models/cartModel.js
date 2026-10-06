const pool = require("../config/db");

const createCart = async (userId, storeId) => {
  const result = await pool.query(
    `INSERT INTO carts
      (user_id, store_id)
     VALUES
      ($1, $2)
     RETURNING *`,
    [userId, storeId]
  );

  return result.rows[0];
};

const getCartByUserAndStore = async (userId, storeId) => {
  const result = await pool.query(
    `SELECT *
     FROM carts
     WHERE user_id = $1
       AND store_id = $2`,
    [userId, storeId]
  );

  return result.rows[0];
};

const getCartById = async (cartId) => {
  const result = await pool.query(
    `SELECT *
     FROM carts
     WHERE id = $1`,
    [cartId]
  );

  return result.rows[0];
};

module.exports = {
  createCart,
  getCartByUserAndStore,
  getCartById,
};