const pool = require("../config/db");

const createInventory = async (inventoryData) => {
  const result = await pool.query(
    `INSERT INTO inventory
      (
        store_id,
        variant_id,
        quantity,
        reserved_quantity,
        available_quantity,
        status
      )
     VALUES
      ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [
      inventoryData.store_id,
      inventoryData.variant_id,
      inventoryData.quantity,
      inventoryData.reserved_quantity,
      inventoryData.available_quantity,
      inventoryData.status,
    ]
  );

  return result.rows[0];
};

const getInventoryByStoreId = async (storeId) => {
  const result = await pool.query(
    `SELECT
        i.id,
        i.store_id,
        i.variant_id,
        i.quantity,
        i.reserved_quantity,
        i.available_quantity,
        i.status,
        i.created_at,
        i.updated_at
     FROM inventory i
     WHERE i.store_id = $1
     ORDER BY i.id`,
    [storeId]
  );

  return result.rows;
};

const getInventoryById = async (id) => {
  const result = await pool.query(
    `SELECT
        i.id,
        i.store_id,
        i.variant_id,
        i.quantity,
        i.reserved_quantity,
        i.available_quantity,
        i.status,
        i.created_at,
        i.updated_at
     FROM inventory i
     WHERE i.id = $1`,
    [id]
  );

  return result.rows[0];
};

const getInventoryByStoreAndVariant = async (storeId, variantId) => {
  const result = await pool.query(
    `SELECT
        i.id,
        i.store_id,
        i.variant_id,
        i.quantity,
        i.reserved_quantity,
        i.available_quantity,
        i.status,
        i.created_at,
        i.updated_at
     FROM inventory i
     WHERE i.store_id = $1
       AND i.variant_id = $2`,
    [storeId, variantId]
  );

  return result.rows[0];
};

const updateInventoryQuantity = async (
  client,
  inventoryId,
  quantity
) => {
  const result = await client.query(
  `UPDATE inventory
   SET
     quantity = $1,
     available_quantity = $1 - reserved_quantity,
     updated_at = CURRENT_TIMESTAMP
   WHERE id = $2
     AND status = 'ACTIVE'
   RETURNING *`,
  [quantity, inventoryId]
);

  return result.rows[0];
};

const getInventoryForUpdate = async (client, inventoryId) => {
  const result = await client.query(
    `SELECT *
     FROM inventory
     WHERE id = $1
     FOR UPDATE`,
    [inventoryId]
  );

  return result.rows[0];
};

const reserveInventory = async (
  client,
  inventoryId,
  reserveQuantity
) => {
  const result = await client.query(
    `UPDATE inventory
     SET
       reserved_quantity = reserved_quantity + $1,
       available_quantity = quantity - (reserved_quantity + $1),
       updated_at = CURRENT_TIMESTAMP
     WHERE id = $2
      AND status = 'ACTIVE'
      AND quantity - (reserved_quantity + $1) >= 0
     RETURNING *`,
    [reserveQuantity, inventoryId]
  );

  return result.rows[0];
};

const releaseInventory = async (
  client,
  inventoryId,
  releaseQuantity
) => {
  const result = await client.query(
    `UPDATE inventory
     SET
       reserved_quantity = reserved_quantity - $1,
       available_quantity = quantity - (reserved_quantity - $1),
       updated_at = CURRENT_TIMESTAMP
     WHERE id = $2
      AND status = 'ACTIVE'
      AND reserved_quantity - $1 >= 0
     RETURNING *`,
    [releaseQuantity, inventoryId]
  );

  return result.rows[0];
};

const updateInventoryStatus = async (client, inventoryId, status) => {
  const result = await client.query(
    `UPDATE inventory
     SET
       status = $1,
       updated_at = CURRENT_TIMESTAMP
     WHERE id = $2
     RETURNING *`,
    [status, inventoryId]
  );

  return result.rows[0];
};

const fulfillInventory = async (client, inventoryId, fulfillQuantity) => {
  const result = await client.query(
    `UPDATE inventory
     SET
       quantity = quantity - $1,
       reserved_quantity = reserved_quantity - $1,
       updated_at = CURRENT_TIMESTAMP
     WHERE id = $2
       AND status = 'ACTIVE'
       AND reserved_quantity - $1 >= 0
       AND quantity - $1 >= 0
     RETURNING *`,
    [fulfillQuantity, inventoryId]
  );

  return result.rows[0];
};

module.exports = {
  createInventory,
  getInventoryByStoreId,
  getInventoryById,
  getInventoryByStoreAndVariant,
  updateInventoryQuantity,
  getInventoryForUpdate,
  reserveInventory,
  releaseInventory,
  fulfillInventory,
  updateInventoryStatus,
};