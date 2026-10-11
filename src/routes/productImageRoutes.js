const express = require("express");
const productImageController = require("../controllers/productImageController");
const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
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
  authorizeRoles(2),
  upload.single("image"),
  productImageController.createProductImage
);

router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles(2),
  productImageController.deleteProductImage
);

router.put(
  "/:id",
  authMiddleware,
  authorizeRoles(2),
  productImageController.updateProductImage
);

module.exports = router;