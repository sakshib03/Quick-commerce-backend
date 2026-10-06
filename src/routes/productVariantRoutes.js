const express = require("express");
const productVariantController = require("../controllers/productVariantController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  productVariantController.getAllProductVariants
);

router.get(
  "/:id",
  authMiddleware,
  productVariantController.getProductVariantById
);

router.post(
  "/",
  authMiddleware,
  productVariantController.createProductVariant
);

router.put(
  "/:id",
  authMiddleware,
  productVariantController.updateProductVariant
);

router.delete(
  "/:id",
  authMiddleware,
  productVariantController.deleteProductVariant
);

module.exports = router;