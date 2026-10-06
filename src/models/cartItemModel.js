const pool=require("../config/db");

const createCartItem=async(cartId, variantId, quantity)=>{
    const result=await pool.query(
        `INSERT INTO cart_items
            (cart_id, variant_id, quantity)
        VALUES
            ($1, $2, $3)
        RETURNING *`,
        [cartId, variantId, quantity]
    );

    return result.rows[0];
};

const getCartItemsByCartId = async (cartId) => {
  const result = await pool.query(
    `SELECT *
     FROM cart_items
     WHERE cart_id = $1
     ORDER BY id`,
    [cartId]
  );

  return result.rows;
};

const getCartItemById=async(itemId)=>{
    const result=await pool.query(
        `SELECT *
        FROM cart_items
        WHERE id=$1`,
        [itemId]
    );

    return result.rows[0];
};

const updateCartItemQuantity = async (itemId, quantity) => {
  const result = await pool.query(
    `UPDATE cart_items
     SET quantity = $1,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $2
     RETURNING *`,
    [quantity, itemId]
  );

  return result.rows[0];
};

const deleteCartItem = async (itemId) => {
  const result = await pool.query(
    `DELETE FROM cart_items
     WHERE id = $1
     RETURNING *`,
    [itemId]
  );

  return result.rows[0];
};

const deleteCartItemsByCartId = async (cartId, client = pool) => {
  const db = client || pool;
  const result = await db.query(
    `DELETE FROM cart_items
     WHERE cart_id = $1
     RETURNING *`,
    [cartId]
  );

  return result.rows;
};

module.exports = {
  createCartItem,
  getCartItemsByCartId,
  getCartItemById,
  updateCartItemQuantity,
  deleteCartItem,
  deleteCartItemsByCartId,
};