const pool = require("../config/db");
const inventoryModel = require("../models/inventoryModel");
const inventoryHistoryModel = require("../models/inventoryHistoryModel");

const createInventory = async (inventoryData) => {
  return await inventoryModel.createInventory(inventoryData);
};

const getInventoryByStoreId = async (storeId) => {
  return await inventoryModel.getInventoryByStoreId(storeId);
};

const getInventoryById = async (id) => {
  return await inventoryModel.getInventoryById(id);
};

const getInventoryByStoreAndVariant = async (storeId, variantId) => {
  const result = await inventoryModel.getInventoryByStoreAndVariant(
    storeId,
    variantId,
  );

  return result;
};

const updateInventoryQuantity = async (
  inventoryId,
  newQuantity,
  historyData,
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const inventory = await inventoryModel.getInventoryForUpdate(
      client,
      inventoryId,
    );

    if (!inventory) {
      await client.query("ROLLBACK");
      return null;
    }

    const updatedInventory = await inventoryModel.updateInventoryQuantity(
      client,
      inventoryId,
      newQuantity,
    );

    const updateInventoryQuantity = async (
      inventoryId,
      newQuantity,
      historyData,
    ) => {
      const client = await pool.connect();

      try {
        await client.query("BEGIN");

        const inventory = await inventoryModel.getInventoryForUpdate(
          client,
          inventoryId,
        );

        if (!inventory) {
          await client.query("ROLLBACK");
          return null;
        }

        const updatedInventory = await inventoryModel.updateInventoryQuantity(
          client,
          inventoryId,
          newQuantity,
        );

        await inventoryHistoryModel.createInventoryHistory(client, {
          ...historyData,
          inventory_id: inventoryId,
          quantity_after: newQuantity,
        });

        await client.query("COMMIT");

        return updatedInventory;
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      } finally {
        client.release();
      }
    };

    await client.query("COMMIT");

    return updatedInventory;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const reserveInventory = async (inventoryId, reserveQuantity) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const updatedInventory = await inventoryModel.reserveInventory(
      client,
      inventoryId,
      reserveQuantity,
    );

    if (!updatedInventory) {
      await client.query("ROLLBACK");
      return null;
    }

    await inventoryHistoryModel.createReservationHistory(client, {
      inventory_id: inventoryId,
      change_type: "RESERVE",
      quantity_change: -reserveQuantity,
      quantity_after: updatedInventory.available_quantity,
      reference_type: "RESERVATION",
      reference_id: null,
      note: "Inventory stock reserved",
      created_by: null,
    });

    await client.query("COMMIT");

    return updatedInventory;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const releaseInventory = async (
  inventoryId,
  releaseQuantity,
  createdBy
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const updatedInventory = await inventoryModel.releaseInventory(
      client,
      inventoryId,
      releaseQuantity
    );

    if (!updatedInventory) {
      await client.query("ROLLBACK");
      return null;
    }

    await inventoryHistoryModel.createReleaseHistory(client, {
      inventory_id: inventoryId,
      change_type: "RELEASE",
      quantity_change: releaseQuantity,
      quantity_after: updatedInventory.available_quantity,
      reference_type: "RELEASE",
      reference_id: null,
      note: "Reserved inventory stock released",
      created_by: createdBy,
    });

    await client.query("COMMIT");

    return updatedInventory;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const updateInventoryStatus = async (
  inventoryId,
  status,
  historyData
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const updatedInventory =
      await inventoryModel.updateInventoryStatus(
        client,
        inventoryId,
        status
      );

    if (!updatedInventory) {
      await client.query("ROLLBACK");
      return null;
    }

    await inventoryHistoryModel.createStatusHistory(client, {
      ...historyData,
      inventory_id: inventoryId,
      quantity_after: updatedInventory.quantity,
    });

    await client.query("COMMIT");

    return updatedInventory;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};



module.exports = {
  createInventory,
  getInventoryByStoreId,
  getInventoryById,
  getInventoryByStoreAndVariant,
  updateInventoryQuantity,
  reserveInventory,
  releaseInventory,
  updateInventoryStatus,
};
