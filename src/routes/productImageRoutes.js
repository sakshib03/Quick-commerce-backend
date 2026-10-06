const express = require("express");
const productImageController = require("../controllers/productImageController");
const authMiddleware = require("../middleware/authMiddleware");
const upload=require("../middleware/uploadMiddleware");

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  productImageController.getAllProductImages
);

router.get(
  "/:id",
  authMiddleware,
  productImageController.getProductImageById
);

router.post(
  "/",
  authMiddleware,
  upload.single("image"),
  productImageController.createProductImage
);

router.delete(
  "/:id",
  authMiddleware,
  productImageController.deleteProductImage
);

router.put(
  "/:id",
  authMiddleware,
  productImageController.updateProductImage
);

module.exports = router;