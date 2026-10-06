const categoryModel = require("../models/categoryModel");

const getAllCategories = async () => {
  return await categoryModel.getAllCategories();
};

const getCategoryById = async (id) => {
  return await categoryModel.getCategoryById(id);
};

const createCategory = async (categoryData) => {
  return await categoryModel.createCategory(categoryData);
};

const updateCategory = async (id, categoryData) => {
  return await categoryModel.updateCategory(id, categoryData);
};

const deleteCategory = async (id) => {
  return await categoryModel.deleteCategory(id);
};

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
