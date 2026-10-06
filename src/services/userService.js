const bcrypt = require("bcrypt");
const userModel = require("../models/userModel");

const getUserById = async (id) => {
  return await userModel.getUserById(id);
};

const getAllUsers = async () => {
  return await userModel.getAllUsers();
};

module.exports = {
  getUserById,
  getAllUsers,
};
