const brandModel = require("../models/brandModel");

const getAllBrands = async () => {
  return await brandModel.getAllBrands();
};

const getBrandById = async (id) => {
  return await brandModel.getBrandById(id);
};

const createBrand = async (brandData) => {
  return await brandModel.createBrand(brandData);
};

const updateBrand = async (id, brandData) => {
  return await brandModel.updateBrand(id, brandData);
};

const deleteBrand = async (id) => {
  return await brandModel.deleteBrand(id);
};

module.exports = {
  getAllBrands,
  getBrandById,
  createBrand,
  updateBrand,
  deleteBrand,
};