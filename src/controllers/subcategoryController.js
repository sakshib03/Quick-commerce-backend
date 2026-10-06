const subcategoryService = require("../services/subcategoryService");

const getAllSubcategories = async (req, res) => {
  try {
    const subcategories =
      await subcategoryService.getAllSubcategories();

    res.status(200).json({
      success: true,
      data: subcategories,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getSubcategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Subcategory ID must be a valid number",
      });
    }

    const subcategory =
      await subcategoryService.getSubcategoryById(id);

    if (!subcategory) {
      return res.status(404).json({
        success: false,
        message: "Subcategory not found",
      });
    }

    res.status(200).json({
      success: true,
      data: subcategory,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const createSubcategory = async (req, res) => {
  try {
    const { category_id, name, description, status } = req.body;

    if (!category_id) {
      return res.status(400).json({
        success: false,
        message: "Category ID is required",
      });
    }

    if (!/^\d+$/.test(String(category_id))) {
      return res.status(400).json({
        success: false,
        message: "Category ID must be a valid number",
      });
    }

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Subcategory name is required",
      });
    }

    const subcategory =
      await subcategoryService.createSubcategory({
        category_id,
        name,
        description,
        status,
      });

    res.status(201).json({
      success: true,
      message: "Subcategory created successfully",
      data: subcategory,
    });
  } catch (error) {
    if (error.code === "23503") {
      return res.status(400).json({
        success: false,
        message: "Category not found",
      });
    }

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const updateSubcategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { category_id, name, description, status } = req.body;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Subcategory ID must be a valid number",
      });
    }

    if (!category_id) {
      return res.status(400).json({
        success: false,
        message: "Category ID is required",
      });
    }

    if (!/^\d+$/.test(String(category_id))) {
      return res.status(400).json({
        success: false,
        message: "Category ID must be a valid number",
      });
    }

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Subcategory name is required",
      });
    }

    const subcategory =
      await subcategoryService.updateSubcategory(id, {
        category_id,
        name,
        description,
        status,
      });

    if (!subcategory) {
      return res.status(404).json({
        success: false,
        message: "Subcategory not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Subcategory updated successfully",
      data: subcategory,
    });
  } catch (error) {
    if (error.code === "23503") {
      return res.status(400).json({
        success: false,
        message: "Category not found",
      });
    }

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const deleteSubcategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Subcategory ID must be a valid number",
      });
    }

    const subcategory =
      await subcategoryService.deleteSubcategory(id);

    if (!subcategory) {
      return res.status(404).json({
        success: false,
        message: "Subcategory not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Subcategory deleted successfully",
      data: subcategory,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = {
  getAllSubcategories,
  getSubcategoryById,
  createSubcategory,
  updateSubcategory,
  deleteSubcategory,
};