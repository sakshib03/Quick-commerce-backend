const subcategoryModel = require("../models/subcategoryModel");

const getAllSubcategories = async () => {
  return await subcategoryModel.getAllSubcategories();
};

const getSubcategoryById = async (id) => {
  return await subcategoryModel.getSubcategoryById(id);
};

const createSubcategory = async (subcategoryData) => {
  return await subcategoryModel.createSubcategory(subcategoryData);
};

const updateSubcategory = async (id, subcategoryData) => {
  return await subcategoryModel.updateSubcategory(
    id,
    subcategoryData
  );
};

const deleteSubcategory = async (id) => {
  return await subcategoryModel.deleteSubcategory(id);
};

module.exports = {
  getAllSubcategories,
  getSubcategoryById,
  createSubcategory,
  updateSubcategory,
  deleteSubcategory,
};