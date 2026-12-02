const bcrypt = require("bcrypt");
const storeStaffModel = require("../models/storeStaffModel");
const userModel = require("../models/userModel");

const createStoreStaff = async (userId, storeId) => {
  const existingAssignment =
    await storeStaffModel.getActiveStaffAssignment(userId, storeId);

  if (existingAssignment) {
    return null;
  }

  return await storeStaffModel.createStoreStaff(userId, storeId);
};

const registerAndAssignStaff = async ({ name, email, phone, password, storeId }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await userModel.getUserByEmail(normalizedEmail);
  if (existingUser) {
    throw new Error("Email already exists");
  }

  let role = await userModel.getRoleByName("STAFF");
  if (!role) {
    role = await userModel.getRoleById(5);
  }
  if (!role) {
    throw new Error("Staff role not found");
  }

  const passwordHash = await bcrypt.hash(password, 10);

  return await storeStaffModel.createAndAssignStaff({
    name: name.trim(),
    email: normalizedEmail,
    phone: phone ? String(phone).trim() : null,
    password_hash: passwordHash,
    role_id: role.id,
    store_id: storeId,
  });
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

const getUserById = async (userId) => {
  return await storeStaffModel.getUserById(userId);
};

module.exports = {
  createStoreStaff,
  registerAndAssignStaff,
  getStaffByStoreId,
  unassignStoreStaff,
  getStoreStaffById,
  getUserById,
};
