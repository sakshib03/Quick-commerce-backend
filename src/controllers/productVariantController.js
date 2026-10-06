const productVariantService = require("../services/productVariantService");

const getAllProductVariants = async (req, res) => {
  try {
    const variants =
      await productVariantService.getAllProductVariants();

    res.status(200).json({
      success: true,
      data: variants,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getProductVariantById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Product variant ID must be a valid number",
      });
    }

    const variant =
      await productVariantService.getProductVariantById(id);

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: "Product variant not found",
      });
    }

    res.status(200).json({
      success: true,
      data: variant,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const createProductVariant = async (req, res) => {
  try {
    const {
      product_id,
      name,
      sku,
      price,
      status,
    } = req.body;

    if (!product_id) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required",
      });
    }

    if (!/^\d+$/.test(String(product_id))) {
      return res.status(400).json({
        success: false,
        message: "Product ID must be a valid number",
      });
    }

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Variant name is required",
      });
    }

    if (!sku) {
      return res.status(400).json({
        success: false,
        message: "SKU is required",
      });
    }

    if (price === undefined || price === null) {
      return res.status(400).json({
        success: false,
        message: "Price is required",
      });
    }

    const variant =
      await productVariantService.createProductVariant({
        product_id,
        name,
        sku,
        price,
        status,
      });

    res.status(201).json({
      success: true,
      message: "Product variant created successfully",
      data: variant,
    });
  } catch (error) {
    if (error.code === "23503") {
      return res.status(400).json({
        success: false,
        message: "Product not found",
      });
    }

    if (error.code === "23505") {
      return res.status(400).json({
        success: false,
        message: "SKU already exists",
      });
    }

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const updateProductVariant = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      product_id,
      name,
      sku,
      price,
      status,
    } = req.body;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Product variant ID must be a valid number",
      });
    }

    if (!product_id) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required",
      });
    }

    if (!/^\d+$/.test(String(product_id))) {
      return res.status(400).json({
        success: false,
        message: "Product ID must be a valid number",
      });
    }

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Variant name is required",
      });
    }

    if (!sku) {
      return res.status(400).json({
        success: false,
        message: "SKU is required",
      });
    }

    if (price === undefined || price === null) {
      return res.status(400).json({
        success: false,
        message: "Price is required",
      });
    }

    const variant =
      await productVariantService.updateProductVariant(id, {
        product_id,
        name,
        sku,
        price,
        status,
      });

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: "Product variant not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product variant updated successfully",
      data: variant,
    });
  } catch (error) {
    if (error.code === "23503") {
      return res.status(400).json({
        success: false,
        message: "Product not found",
      });
    }

    if (error.code === "23505") {
      return res.status(400).json({
        success: false,
        message: "SKU already exists",
      });
    }

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const deleteProductVariant = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Product variant ID must be a valid number",
      });
    }

    const variant =
      await productVariantService.deleteProductVariant(id);

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: "Product variant not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product variant deleted successfully",
      data: variant,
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
  getAllProductVariants,
  getProductVariantById,
  createProductVariant,
  updateProductVariant,
  deleteProductVariant,
};