const express = require("express");
const productController = require("../controllers/productController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  productController.getAllProducts
);

router.get(
  "/:id",
  authMiddleware,
  productController.getProductById
);

router.post(
  "/",
  authMiddleware,
  productController.createProduct
);

router.put(
  "/:id",
  authMiddleware,
  productController.updateProduct
);

module.exports = router;