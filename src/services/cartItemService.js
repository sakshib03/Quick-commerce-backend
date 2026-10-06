const cartItemModel = require("../models/cartItemModel");

const createCartItem = async (cartId, variantId, quantity) => {
  return await cartItemModel.createCartItem(
    cartId,
    variantId,
    quantity
  );
};

const getCartItemsByCartId = async (cartId) => {
  return await cartItemModel.getCartItemsByCartId(cartId);
};

const getCartItemById = async (itemId) => {
  return await cartItemModel.getCartItemById(itemId);
};

const updateCartItemQuantity = async (itemId, quantity) => {
  return await cartItemModel.updateCartItemQuantity(
    itemId,
    quantity
  );
};

const deleteCartItem = async (itemId) => {
  return await cartItemModel.deleteCartItem(itemId);
};

module.exports = {
  createCartItem,
  getCartItemsByCartId,
  getCartItemById,
  updateCartItemQuantity,
  deleteCartItem,
};