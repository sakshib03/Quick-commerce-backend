const storeModel = require("../models/storeModel");

const createStore = async (storeData) => {
  return await storeModel.createStore(storeData);
};

const getStoreByOwnerId = async (ownerId) => {
  return await storeModel.getStoreByOwnerId(ownerId);
};

const getAllStores = async () => {
  return await storeModel.getAllStores();
};

const getStoreById = async (id) => {
  return await storeModel.getStoreById(id);
};

const updateStore = async (id, storeData) => {
  return await storeModel.updateStore(id, storeData);
};

const deactivateStore = async (id) => {
  return await storeModel.deactivateStore(id);
};

module.exports = {
  createStore,
  getStoreByOwnerId,
  getAllStores,
  getStoreById,
  updateStore,
  deactivateStore,
};