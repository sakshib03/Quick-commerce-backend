const express = require("express");
const userController = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const authorizePermission=require("../middleware/permissionMiddleware");

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  authorizeRoles(2),
  userController.getAllUsers
);

router.get(
  "/:id",
  authMiddleware,
  authorizeRoles(1),
  userController.getUserById
);

module.exports = router;