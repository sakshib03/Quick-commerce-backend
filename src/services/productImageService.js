const productImageModel = require("../models/productImageModel");

const getAllProductImages = async () => {
  return await productImageModel.getAllProductImages();
};

const getProductImageById = async (id) => {
  return await productImageModel.getProductImageById(id);
};

const createProductImage = async (imageData) => {
  return await productImageModel.createProductImage(imageData);
};

const deleteProductImage = async (id) => {
  return await productImageModel.deleteProductImage(id);
};

const updateProductImage = async (id, imageData) => {
  return await productImageModel.updateProductImage(id, imageData);
};

module.exports = {
  getAllProductImages,
  getProductImageById,
  createProductImage,
  deleteProductImage,
  updateProductImage,
};