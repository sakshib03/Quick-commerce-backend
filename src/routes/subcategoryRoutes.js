const express = require("express");
const subcategoryController = require("../controllers/subcategoryController");
const authMiddleware = require("../middleware/authMiddleware");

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
  subcategoryController.createSubcategory
);

router.put(
  "/:id",
  authMiddleware,
  subcategoryController.updateSubcategory
);

router.delete(
  "/:id",
  authMiddleware,
  subcategoryController.deleteSubcategory
);

module.exports = router;