const inventoryService = require("../services/inventoryService");
const storeService = require("../services/storeService");

const createInventory = async (req, res) => {
  try {
    const { store_id, variant_id, quantity, status } = req.body;

    const allowedStatuses = ["ACTIVE", "INACTIVE"];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inventory status",
      });
    }

    if (!store_id || !variant_id) {
      return res.status(400).json({
        success: false,
        message: "store_id and variant_id are required",
      });
    }

    const store = await storeService.getStoreById(Number(store_id));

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

    if (quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: "quantity is required",
      });
    }

    if (!Number.isInteger(Number(quantity)) || Number(quantity) < 0) {
      return res.status(400).json({
        success: false,
        message: "quantity must be a non-negative integer",
      });
    }

    const inventory = await inventoryService.createInventory({
      store_id: Number(store_id),
      variant_id: Number(variant_id),
      quantity: Number(quantity),
      reserved_quantity: 0,
      available_quantity: Number(quantity),
      status: status || "ACTIVE",
    });

    return res.status(201).json({
      success: true,
      message: "Inventory created successfully",
      data: inventory,
    });
  } catch (error) {
    console.error("Create inventory error:", error);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Inventory already exists for this store and variant",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getInventoryByStoreId = async (req, res) => {
  try {
    const { storeId } = req.params;

    if (!/^[1-9]\d*$/.test(String(storeId))) {
      return res.status(400).json({
        success: false,
        message: "Invalid store ID",
      });
    }

    const store = await storeService.getStoreById(Number(storeId));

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

    const inventory = await inventoryService.getInventoryByStoreId(
      Number(storeId),
    );

    return res.status(200).json({
      success: true,
      data: inventory,
    });
  } catch (error) {
    console.error("Get inventory by store error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getInventoryById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(String(id))) {
      return res.status(400).json({
        success: false,
        message: "Invalid inventory ID",
      });
    }

    const inventory = await inventoryService.getInventoryById(Number(id));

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

    return res.status(200).json({
      success: true,
      data: inventory,
    });
  } catch (error) {
    console.error("Get inventory by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getInventoryByStoreAndVariant = async (req, res) => {
  try {
    const { storeId, variantId } = req.params;

    if (!/^[1-9]\d*$/.test(String(storeId))) {
      return res.status(400).json({
        success: false,
        message: "Invalid store ID",
      });
    }

    if (!/^[1-9]\d*$/.test(String(variantId))) {
      return res.status(400).json({
        success: false,
        message: "Invalid variant ID",
      });
    }

    const store = await storeService.getStoreById(Number(storeId));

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

    const inventory = await inventoryService.getInventoryByStoreAndVariant(
      Number(storeId),
      Number(variantId),
    );

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: "Inventory not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: inventory,
    });
  } catch (error) {
    console.error("Get inventory by store and variant error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const updateInventoryQuantity = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    if (!/^[1-9]\d*$/.test(String(id))) {
      return res.status(400).json({
        success: false,
        message: "Invalid inventory ID",
      });
    }

    if (quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: "quantity is required",
      });
    }

    if (!Number.isInteger(Number(quantity)) || Number(quantity) < 0) {
      return res.status(400).json({
        success: false,
        message: "quantity must be a non-negative integer",
      });
    }

    const inventory = await inventoryService.getInventoryById(Number(id));

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: "Inventory not found",
      });
    }

    if (inventory.status !== "ACTIVE") {
      return res.status(400).json({
        success: false,
        message: "Inactive inventory cannot be updated",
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

    const quantityNumber = Number(quantity);
    const oldQuantity = Number(inventory.quantity);

    const updatedInventory = await inventoryService.updateInventoryQuantity(
      Number(id),
      quantityNumber,
      {
        change_type: quantityNumber > oldQuantity ? "ADD" : "REMOVE",
        quantity_change: quantityNumber - oldQuantity,
        reference_type: "MANUAL",
        reference_id: null,
        note: "Manual inventory quantity update",
        created_by: req.user.userId,
      },
    );

    return res.status(200).json({
      success: true,
      message: "Inventory quantity updated successfully",
      data: updatedInventory,
    });
  } catch (error) {
    console.error("Update inventory quantity error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const reserveInventory = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    if (!/^[1-9]\d*$/.test(String(id))) {
      return res.status(400).json({
        success: false,
        message: "Invalid inventory ID",
      });
    }

    if (quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: "quantity is required",
      });
    }

    if (!Number.isInteger(Number(quantity)) || Number(quantity) <= 0) {
      return res.status(400).json({
        success: false,
        message: "quantity must be a positive integer",
      });
    }

    const inventory = await inventoryService.getInventoryById(Number(id));

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: "Inventory not found",
      });
    }

    if (inventory.status !== "ACTIVE") {
      return res.status(400).json({
        success: false,
        message: "Inactive inventory cannot be reserved",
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

    const updatedInventory = await inventoryService.reserveInventory(
      Number(id),
      Number(quantity),
      req.user.userId,
    );

    if (!updatedInventory) {
      return res.status(409).json({
        success: false,
        message: "Insufficient available stock",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Inventory stock reserved successfully",
      data: updatedInventory,
    });
  } catch (error) {
    console.error("Reserve inventory error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const releaseInventory = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    if (!/^[1-9]\d*$/.test(String(id))) {
      return res.status(400).json({
        success: false,
        message: "Invalid inventory ID",
      });
    }

    if (quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: "quantity is required",
      });
    }

    if (!Number.isInteger(Number(quantity)) || Number(quantity) <= 0) {
      return res.status(400).json({
        success: false,
        message: "quantity must be a positive integer",
      });
    }

    const inventory = await inventoryService.getInventoryById(Number(id));

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: "Inventory not found",
      });
    }

    if (inventory.status !== "ACTIVE") {
      return res.status(400).json({
        success: false,
        message: "Inactive inventory cannot be released",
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

    const updatedInventory = await inventoryService.releaseInventory(
      Number(id),
      Number(quantity),
      req.user.userId,
    );

    if (!updatedInventory) {
      return res.status(409).json({
        success: false,
        message: "Cannot release more than reserved stock",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Reserved inventory stock released successfully",
      data: updatedInventory,
    });
  } catch (error) {
    console.error("Release inventory error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const updateInventoryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!/^[1-9]\d*$/.test(String(id))) {
      return res.status(400).json({
        success: false,
        message: "Invalid inventory ID",
      });
    }

    const allowedStatuses = ["ACTIVE", "INACTIVE"];

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inventory status",
      });
    }

    const inventory = await inventoryService.getInventoryById(Number(id));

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

    if (status === "INACTIVE" && Number(inventory.reserved_quantity) > 0) {
      return res.status(400).json({
        success: false,
        message: "Inventory with reserved stock cannot be deactivated",
      });
    }

    const updatedInventory = await inventoryService.updateInventoryStatus(
      Number(id),
      status,
      {
        change_type: "STATUS_CHANGE",
        quantity_change: 0,
        reference_type: "STATUS",
        reference_id: null,
        note: `Inventory status changed to ${status}`,
        created_by: req.user.userId,
      },
    );

    return res.status(200).json({
      success: true,
      message: "Inventory status updated successfully",
      data: updatedInventory,
    });
  } catch (error) {
    console.error("Update inventory status error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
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
