const inventoryHistoryService = require("../services/inventoryHistoryService");
const inventoryService = require("../services/inventoryService");
const storeService = require("../services/storeService");

const getInventoryHistory = async (req, res) => {
  try {
    const { inventoryId } = req.params;

    if (!/^[1-9]\d*$/.test(String(inventoryId))) {
      return res.status(400).json({
        success: false,
        message: "Invalid inventory ID",
      });
    }

    const inventory = await inventoryService.getInventoryById(
      Number(inventoryId)
    );

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: "Inventory not found",
      });
    }

    const store = await storeService.getStoreById(inventory.store_id);

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    if (Number(store.owner_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "You are not the owner of this store",
      });
    }

    const history =
      await inventoryHistoryService.getInventoryHistoryByInventoryId(
        Number(inventoryId)
      );

    return res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    console.error("Get inventory history error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = {
  getInventoryHistory,
};