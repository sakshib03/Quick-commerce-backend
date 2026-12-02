const express = require("express");
const router = express.Router();

const storeStaffController = require("../controllers/storeStaffController");
const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

router.post(
  "/",
  authMiddleware,
  authorizeRoles(3),
  storeStaffController.assignStaff
);

router.post(
  "/register",
  authMiddleware,
  authorizeRoles(3),
  storeStaffController.registerAndAssignStaff
);

router.get(
  "/:storeId",
  authMiddleware,
  authorizeRoles(3),
  storeStaffController.getStaff
);

router.patch(
  "/:staffId/unassign",
  authMiddleware,
  authorizeRoles(3),
  storeStaffController.unassignStaff
);

module.exports = router;