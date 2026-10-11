const express = require("express");
const productController = require("../controllers/productController");
const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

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
  authorizeRoles(2),
  productController.createProduct
);

router.put(
  "/:id",
  authMiddleware,
  authorizeRoles(2),
  productController.updateProduct
);

module.exports = router;