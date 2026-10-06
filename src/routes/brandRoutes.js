const express = require("express");
const brandController = require("../controllers/brandController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  brandController.getAllBrands
);

router.get(
  "/:id",
  authMiddleware,
  brandController.getBrandById
);

router.post(
  "/",
  authMiddleware,
  brandController.createBrand
);

router.put(
  "/:id",
  authMiddleware,
  brandController.updateBrand
);

router.delete(
  "/:id",
  authMiddleware,
  brandController.deleteBrand
);

module.exports = router;