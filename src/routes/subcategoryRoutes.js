const express = require("express");
const subcategoryController = require("../controllers/subcategoryController");
const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  subcategoryController.getAllSubcategories
);

router.get(
  "/:id",
  authMiddleware,
  subcategoryController.getSubcategoryById
);

router.post(
  "/",
  authMiddleware,
  authorizeRoles(2),
  subcategoryController.createSubcategory
);

router.put(
  "/:id",
  authMiddleware,
  authorizeRoles(2),
  subcategoryController.updateSubcategory
);

router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles(2),
  subcategoryController.deleteSubcategory
);

module.exports = router;