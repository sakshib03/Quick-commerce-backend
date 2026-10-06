const storeStaffService = require("../services/storeStaffService");
const storeService = require("../services/storeService");

const assignStaff = async (req, res) => {
  try {
    const { userId, storeId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required",
      });
    }

    if (!storeId) {
      return res.status(400).json({
        success: false,
        message: "Store ID is required",
      });
    }

    if (!/^\d+$/.test(String(userId))) {
      return res.status(400).json({
        success: false,
        message: "User ID must be a valid number",
      });
    }

    if (!/^\d+$/.test(String(storeId))) {
      return res.status(400).json({
        success: false,
        message: "Store ID must be a valid number",
      });
    }

    const user = await storeStaffService.getUserById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (Number(user.role_id) !== 5) {
      return res.status(400).json({
        success: false,
        message: "Only STAFF users can be assigned to a store",
      });
    }

    if (user.status !== "ACTIVE") {
      return res.status(400).json({
        success: false,
        message: "Staff user is not active",
      });
    }

    const store = await storeService.getStoreById(storeId);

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

    const staff = await storeStaffService.createStoreStaff(userId, storeId);

    if (!staff) {
      return res.status(409).json({
        success: false,
        message: "Staff is already assigned to this store",
      });
    }

    res.status(201).json({
      success: true,
      message: "Staff assigned successfully",
      data: staff,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getStaff = async (req, res) => {
  try {
    const { storeId } = req.params;

    if (!/^[1-9]\d*$/.test(storeId)) {
      return res.status(400).json({
        success: false,
        message: "Store ID must be a valid number",
      });
    }

    const store = await storeService.getStoreById(storeId);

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

    const staff = await storeStaffService.getStaffByStoreId(storeId);

    res.status(200).json({
      success: true,
      data: staff,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const unassignStaff = async (req, res) => {
  try {
    const { staffId } = req.params;

   if (!/^[1-9]\d*$/.test(staffId)) { 
      return res.status(400).json({
        success: false,
        message: "Staff ID must be a valid number",
      });
    }

    const staffAssignment = await storeStaffService.getStoreStaffById(staffId);

    if (!staffAssignment) {
      return res.status(404).json({
        success: false,
        message: "Staff assignment not found",
      });
    }

    const store = await storeService.getStoreById(staffAssignment.store_id);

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

    const staff = await storeStaffService.unassignStoreStaff(staffId);

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff assignment not found or already unassigned",
      });
    }

    res.status(200).json({
      success: true,
      message: "Staff unassigned successfully",
      data: staff,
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
  assignStaff,
  getStaff,
  unassignStaff,
};
