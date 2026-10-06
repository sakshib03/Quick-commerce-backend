const fs=require("fs");
const path=require("path");

const productImageService = require("../services/productImageService");

const getAllProductImages = async (req, res) => {
  try {
    const images = await productImageService.getAllProductImages();

    res.status(200).json({
      success: true,
      data: images,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getProductImageById = async (req, res) => {
  try {
    const id = req.params.id;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Product image ID must be a valid number",
      });
    }

    const image = await productImageService.getProductImageById(id);

    if (!image) {
      return res.status(404).json({
        success: false,
        message: "Product image not found",
      });
    }

    res.status(200).json({
      success: true,
      data: image,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const createProductImage = async (req, res) => {
  try {
    const { product_id, is_primary } = req.body;

    if (!product_id) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required",
      });
    }

    if (!Number.isInteger(Number(product_id))) {
      return res.status(400).json({
        success: false,
        message: "Product ID must be a valid number",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Product image is required",
      });
    }

    const imageUrl = `/${req.file.path.replace(/\\/g, "/")}`;

    const image = await productImageService.createProductImage({
      product_id,
      image_url:imageUrl,
      is_primary:is_primary==="true",
    });

    res.status(201).json({
      success: true,
      message: "Product image uploaded successfully",
      data: image,
    });
  } catch (error) {
    console.error(error);

    if (error.code === "23503") {
      return res.status(400).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const deleteProductImage = async (req, res) => {
  try {
    const id = req.params.id;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Product image ID must be a valid number",
      });
    }

    const image = await productImageService.getProductImageById(id);

    if (!image) {
      return res.status(404).json({
        success: false,
        message: "Product image not found",
      });
    }

    await productImageService.deleteProductImage(id);

    const filePath = path.join(
      process.cwd(),
      image.image_url.replace(/^\/+/, "")
    );

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    res.status(200).json({
      success: true,
      message: "Product image deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const updateProductImage = async (req, res) => {
  try {
    const id = req.params.id;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Product image ID must be a valid number",
      });
    }

    const { is_primary } = req.body;

    if (is_primary === undefined) {
      return res.status(400).json({
        success: false,
        message: "is_primary is required",
      });
    }

    if (is_primary !== "true" && is_primary !== "false") {
      return res.status(400).json({
        success: false,
        message: "is_primary must be true or false",
      });
    }

    const existingImage =
      await productImageService.getProductImageById(id);

    if (!existingImage) {
      return res.status(404).json({
        success: false,
        message: "Product image not found",
      });
    }

    const image = await productImageService.updateProductImage(id, {
      image_url: existingImage.image_url,
      is_primary: is_primary === "true",
    });

    res.status(200).json({
      success: true,
      message: "Product image updated successfully",
      data: image,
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
  getAllProductImages,
  getProductImageById,
  createProductImage,
  deleteProductImage,
  updateProductImage,
};