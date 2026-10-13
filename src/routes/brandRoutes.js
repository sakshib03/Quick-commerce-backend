const express = require("express");
const brandController = require("../controllers/brandController");
const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.get(
  "/",
  brandController.getAllBrands
);

router.get(
  "/:id",
  brandController.getBrandById
);

router.post(
  "/",
  authMiddleware,
  authorizeRoles(2),
  brandController.createBrand
);

router.put(
  "/:id",
  authMiddleware,
  authorizeRoles(2),
  brandController.updateBrand
);

router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles(2),
  brandController.deleteBrand
);

module.exports = router;