const pool = require("../config/db");

const createInventoryHistory = async (client, historyData) => {
  const result = await client.query(
    `INSERT INTO inventory_history
      (
        inventory_id,
        change_type,
        quantity_change,
        quantity_after,
        reference_type,
        reference_id,
        note,
        created_by
      )
     VALUES
      ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [
      historyData.inventory_id,
      historyData.change_type,
      historyData.quantity_change,
      historyData.quantity_after,
      historyData.reference_type,
      historyData.reference_id,
      historyData.note,
      historyData.created_by,
    ]
  );

  return result.rows[0];
};

const getInventoryHistoryByInventoryId = async (inventoryId) => {
  const result = await pool.query(
    `SELECT
        id,
        inventory_id,
        change_type,
        quantity_change,
        quantity_after,
        reference_type,
        reference_id,
        note,
        created_by,
        created_at
     FROM inventory_history
     WHERE inventory_id = $1
     ORDER BY id DESC`,
    [inventoryId]
  );

  return result.rows;
};

const createReservationHistory = async (client, historyData) => {
  const result = await client.query(
    `INSERT INTO inventory_history
      (
        inventory_id,
        change_type,
        quantity_change,
        quantity_after,
        reference_type,
        reference_id,
        note,
        created_by
      )
     VALUES
      ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [
      historyData.inventory_id,
      historyData.change_type,
      historyData.quantity_change,
      historyData.quantity_after,
      historyData.reference_type,
      historyData.reference_id,
      historyData.note,
      historyData.created_by,
    ]
  );

  return result.rows[0];
};

const createReleaseHistory = async (client, historyData) => {
  const result = await client.query(
    `INSERT INTO inventory_history
      (
        inventory_id,
        change_type,
        quantity_change,
        quantity_after,
        reference_type,
        reference_id,
        note,
        created_by
      )
     VALUES
      ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [
      historyData.inventory_id,
      historyData.change_type,
      historyData.quantity_change,
      historyData.quantity_after,
      historyData.reference_type,
      historyData.reference_id,
      historyData.note,
      historyData.created_by,
    ]
  );

  return result.rows[0];
};

module.exports = {
  createInventoryHistory,
  getInventoryHistoryByInventoryId,
  createReservationHistory,
  createReleaseHistory,
};