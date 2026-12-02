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
  userController.getUserById
);

router.patch(
  "/:id/status",
  authMiddleware,
  authorizeRoles(2),
  userController.updateUserStatus
);

module.exports = router;