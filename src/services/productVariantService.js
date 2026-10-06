const productVariantModel = require("../models/productVariantModel");

const getAllProductVariants = async () => {
  return await productVariantModel.getAllProductVariants();
};

const getProductVariantById = async (id) => {
  return await productVariantModel.getProductVariantById(id);
};

const createProductVariant = async (variantData) => {
  return await productVariantModel.createProductVariant(variantData);
};

const updateProductVariant = async (id, variantData) => {
  return await productVariantModel.updateProductVariant(
    id,
    variantData
  );
};

const deleteProductVariant = async (id) => {
  return await productVariantModel.deleteProductVariant(id);
};

module.exports = {
  getAllProductVariants,
  getProductVariantById,
  createProductVariant,
  updateProductVariant,
  deleteProductVariant,
};