const cartModel = require("../models/cartModel");

const createCart = async (userId, storeId) => {
  return await cartModel.createCart(userId, storeId);
};

const getCartByUserAndStore = async (userId, storeId) => {
  return await cartModel.getCartByUserAndStore(userId, storeId);
};

const getCartById = async (cartId) => {
  return await cartModel.getCartById(cartId);
};

module.exports = {
  createCart,
  getCartByUserAndStore,
  getCartById,
};