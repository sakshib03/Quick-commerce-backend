const storeService = require("../services/storeService");

const createStore = async (req, res) => {
  try {
    const {
      name,
      latitude,
      longitude,
      phone,
      address_line1,
      address_line2,
      city,
      state,
      pincode,
      store_type,
      status,
    } = req.body;

    const allowedStoreTypes = [
      "GROCERY",
      "PHARMACY",
      "ELECTRONICS",
      "FASHION",
      "GENERAL",
    ];

    if (store_type && !allowedStoreTypes.includes(store_type)) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid store type. Allowed types: GROCERY, PHARMACY, ELECTRONICS, FASHION, GENERAL",
      });
    }

    const allowedStatuses = ["ACTIVE", "INACTIVE"];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid store status. Allowed statuses: ACTIVE, INACTIVE",
      });
    }

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Store name is required",
      });
    }

    if (!address_line1) {
      return res.status(400).json({
        success: false,
        message: "Address line 1 is required",
      });
    }

    const ownerId = Number(req.user.roleId) === 2 && req.body.owner_id ? req.body.owner_id : req.user.userId;

    const existingStore = await storeService.getStoreByOwnerId(ownerId);

    if (existingStore) {
      return res.status(409).json({
        success: false,
        message: "Store already exists for this owner",
      });
    }

    const store = await storeService.createStore({
      name,
      latitude,
      longitude,
      phone,
      address_line1,
      address_line2,
      city,
      state,
      pincode,
      store_type,
      status,
      owner_id: ownerId,
    });

    res.status(201).json({
      success: true,
      message: "Store created successfully",
      data: store,
    });
  } catch (error) {
    console.error(error);

    if (error.code === "23503") {
      return res.status(400).json({
        success: false,
        message: "Store owner not found",
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getAllStores = async (req, res) => {
  try {
    const stores = await storeService.getAllStores();

    res.status(200).json({
      success: true,
      data: stores,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getStoreById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Store ID must be a valid number",
      });
    }

    const store = await storeService.getStoreById(id);

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    res.status(200).json({
      success: true,
      data: store,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const updateStore = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Store ID must be a valid number",
      });
    }

    const {
      name,
      latitude,
      longitude,
      phone,
      address_line1,
      address_line2,
      city,
      state,
      pincode,
      store_type,
      status,
    } = req.body;

    const allowedStoreTypes = [
      "GROCERY",
      "PHARMACY",
      "ELECTRONICS",
      "FASHION",
      "GENERAL",
    ];

    if (store_type && !allowedStoreTypes.includes(store_type)) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid store type. Allowed types: GROCERY, PHARMACY, ELECTRONICS, FASHION, GENERAL",
      });
    }

    const allowedStatuses = ["ACTIVE", "INACTIVE"];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid store status. Allowed statuses: ACTIVE, INACTIVE",
      });
    }

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Store name is required",
      });
    }

    if (!address_line1) {
      return res.status(400).json({
        success: false,
        message: "Address line 1 is required",
      });
    }

    const existingStore = await storeService.getStoreById(id);

    if (!existingStore) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    if (Number(req.user.roleId) !== 2 && Number(existingStore.owner_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "You are not the owner of this store",
      });
    }

    const store = await storeService.updateStore(id, {
      name,
      latitude,
      longitude,
      phone,
      address_line1,
      address_line2,
      city,
      state,
      pincode,
      store_type,
      status,
    });

    res.status(200).json({
      success: true,
      message: "Store updated successfully",
      data: store,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const deactivateStore = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Store ID must be a valid number",
      });
    }

    const existingStore = await storeService.getStoreById(id);

    if (!existingStore) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    if (Number(req.user.roleId) !== 2 && Number(existingStore.owner_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "You are not the owner of this store",
      });
    }

    if (existingStore.status === "INACTIVE") {
      return res.status(400).json({
        success: false,
        message: "Store is already inactive",
      });
    }

    const store = await storeService.deactivateStore(id);

    res.status(200).json({
      success: true,
      message: "Store deactivated successfully",
      data: store,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = {
  createStore,
  getAllStores,
  getStoreById,
  updateStore,
  deactivateStore,
};
