const addressModel = require("../models/addressModel");

const createAddress = async (addressData) => {
  if (addressData.is_default === true) {
    await addressModel.setOtherAddressesNonDefault(addressData.user_id);
  }

  return await addressModel.createAddress(addressData);
};

const getAddressesByUserId = async (userId) => {
  return await addressModel.getAddressesByUserId(userId);
};

const getAddressById = async (id, userId) => {
  return await addressModel.getAddressById(id, userId);
};

const updateAddress = async (id, userId, addressData) => {
  if (addressData.is_default === true) {
    await addressModel.setOtherAddressesNonDefault(userId);
  }

  return await addressModel.updateAddress(id, userId, addressData);
};

const deleteAddress = async (id, userId) => {
  return await addressModel.deleteAddress(id, userId);
};

const getDefaultAddress=async(userId)=>{
  return await addressModel.getDefaultAddress(userId);
};

const setDefaultAddress=async(id, userId)=>{
  return await addressModel.setDefaultAddress(id, userId);
};

module.exports = {
  createAddress,
  getAddressesByUserId,
  getAddressById,
  updateAddress,
  deleteAddress,
  getDefaultAddress,
  setDefaultAddress,
};
