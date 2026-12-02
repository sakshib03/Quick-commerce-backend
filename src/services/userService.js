const bcrypt = require("bcrypt");
const userModel = require("../models/userModel");

const getUserById = async (id) => {
  return await userModel.getUserById(id);
};

const getAllUsers = async () => {
  return await userModel.getAllUsers();
};

const updateUserStatus = async (id, status) => {
  return await userModel.updateUserStatus(id, status);
};

module.exports = {
  getUserById,
  getAllUsers,
  updateUserStatus,
};
