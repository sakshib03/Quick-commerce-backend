const express = require("express");
const productVariantController = require("../controllers/productVariantController");
const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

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
  authorizeRoles(2),
  productVariantController.createProductVariant
);

router.put(
  "/:id",
  authMiddleware,
  authorizeRoles(2),
  productVariantController.updateProductVariant
);

router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles(2),
  productVariantController.deleteProductVariant
);

module.exports = router;