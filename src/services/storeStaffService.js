const storeStaffModel = require("../models/storeStaffModel");

const createStoreStaff = async (userId, storeId) => {
  const existingAssignment =
    await storeStaffModel.getActiveStaffAssignment(userId, storeId);

  if (existingAssignment) {
    return null;
  }

  return await storeStaffModel.createStoreStaff(userId, storeId);
};

const getStaffByStoreId = async (storeId) => {
  return await storeStaffModel.getStaffByStoreId(storeId);
};

const unassignStoreStaff = async (staffId) => {
  return await storeStaffModel.unassignStoreStaff(staffId);
};

const getStoreStaffById = async (staffId) => {
  return await storeStaffModel.getStoreStaffById(staffId);
};

const getUserById=async(userId)=>{
  return await storeStaffModel.getUserById(userId);
};

module.exports = {
  createStoreStaff,
  getStaffByStoreId,
  unassignStoreStaff,
  getStoreStaffById,
  getUserById,
};