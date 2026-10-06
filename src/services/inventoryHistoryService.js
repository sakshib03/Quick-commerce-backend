const inventoryHistoryModel = require("../models/inventoryHistoryModel");

const createInventoryHistory = async (client, historyData) => {
  return await inventoryHistoryModel.createInventoryHistory(
    client,
    historyData
  );
};

const getInventoryHistoryByInventoryId = async (inventoryId) => {
  return await inventoryHistoryModel.getInventoryHistoryByInventoryId(
    inventoryId
  );
};

module.exports = {
  createInventoryHistory,
  getInventoryHistoryByInventoryId,
};