const express = require("express");
const categoryController = require("../controllers/categoryController");
const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  categoryController.getAllCategories
);

router.get(
  "/:id",
  authMiddleware,
  categoryController.getCategoryById
);

router.post(
  "/",
  authMiddleware,
  authorizeRoles(2),
  categoryController.createCategory
);

router.put(
  "/:id",
  authMiddleware,
  authorizeRoles(2),
  categoryController.updateCategory
);

router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles(2),
  categoryController.deleteCategory
);

module.exports = router;