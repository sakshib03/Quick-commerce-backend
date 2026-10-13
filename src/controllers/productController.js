const productService = require("../services/productService");

const getAllProducts = async (req, res) => {
  try {
    const { store_id } = req.query;

    let products;
    if (store_id) {
      if (!/^\d+$/.test(String(store_id))) {
        return res.status(400).json({
          success: false,
          message: "store_id must be a valid number",
        });
      }
      products = await productService.getProductsByStoreId(Number(store_id));
    } else {
      products = await productService.getAllProducts();
    }

    res.status(200).json({
      success: true,
      data: products,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getProductsByStore = async (req, res) => {
  try {
    const { storeId } = req.params;

    if (!/^\d+$/.test(String(storeId))) {
      return res.status(400).json({
        success: false,
        message: "Store ID must be a valid number",
      });
    }

    const products = await productService.getProductsByStoreId(Number(storeId));

    res.status(200).json({
      success: true,
      data: products,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Product ID must be a valid number",
      });
    }

    const product = await productService.getProductById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const createProduct = async (req, res) => {
  try {
    const {
      brand_id,
      subcategory_id,
      name,
      description,
      status,
    } = req.body;

    if (!brand_id) {
      return res.status(400).json({
        success: false,
        message: "Brand ID is required",
      });
    }

    if (!/^\d+$/.test(String(brand_id))) {
      return res.status(400).json({
        success: false,
        message: "Brand ID must be a valid number",
      });
    }

    if (!subcategory_id) {
      return res.status(400).json({
        success: false,
        message: "Subcategory ID is required",
      });
    }

    if (!/^\d+$/.test(String(subcategory_id))) {
      return res.status(400).json({
        success: false,
        message: "Subcategory ID must be a valid number",
      });
    }

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Product name is required",
      });
    }

    const product = await productService.createProduct({
      brand_id,
      subcategory_id,
      name,
      description,
      status,
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product,
    });
  } catch (error) {
    if (error.code === "23503") {
      return res.status(400).json({
        success: false,
        message: "Brand or subcategory not found",
      });
    }

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      brand_id,
      subcategory_id,
      name,
      description,
      status,
    } = req.body;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Product ID must be a valid number",
      });
    }

    if (!brand_id) {
      return res.status(400).json({
        success: false,
        message: "Brand ID is required",
      });
    }

    if (!/^\d+$/.test(String(brand_id))) {
      return res.status(400).json({
        success: false,
        message: "Brand ID must be a valid number",
      });
    }

    if (!subcategory_id) {
      return res.status(400).json({
        success: false,
        message: "Subcategory ID is required",
      });
    }

    if (!/^\d+$/.test(String(subcategory_id))) {
      return res.status(400).json({
        success: false,
        message: "Subcategory ID must be a valid number",
      });
    }

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Product name is required",
      });
    }

    const product = await productService.updateProduct(id, {
      brand_id,
      subcategory_id,
      name,
      description,
      status,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: product,
    });
  } catch (error) {
    if (error.code === "23503") {
      return res.status(400).json({
        success: false,
        message: "Brand or subcategory not found",
      });
    }

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Product ID must be a valid number",
      });
    }

    const product = await productService.deleteProduct(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
      data: product,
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
  getAllProducts,
  getProductsByStore,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};