const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const deliveryPartnerController = require("../controllers/deliveryPartnerController");

// Create profile (Admin or Delivery Partner self)
router.post(
  "/",
  authMiddleware,
  authorizeRoles(2, 4),
  deliveryPartnerController.createDeliveryPartner
);

// Get all delivery partner profiles (Admin only)
router.get(
  "/",
  authMiddleware,
  authorizeRoles(2),
  deliveryPartnerController.getAllDeliveryPartners
);

// Get logged-in delivery partner profile (Delivery Partner only)
router.get(
  "/me",
  authMiddleware,
  authorizeRoles(4),
  deliveryPartnerController.getMyDeliveryPartnerProfile
);

// Get assigned deliveries for logged-in delivery partner (Delivery Partner only)
router.get(
  "/me/deliveries",
  authMiddleware,
  authorizeRoles(4),
  deliveryPartnerController.getMyDeliveries
);

// Update availability status (Delivery Partner self)
router.patch(
  "/me/availability",
  authMiddleware,
  authorizeRoles(4),
  deliveryPartnerController.updateMyAvailabilityStatus
);

// Get delivery partner profile by ID (Admin or Store Owner)
router.get(
  "/:id",
  authMiddleware,
  authorizeRoles(2, 3),
  deliveryPartnerController.getDeliveryPartnerById
);

// Update verification status (Admin only)
router.patch(
  "/:id/verification",
  authMiddleware,
  authorizeRoles(2),
  deliveryPartnerController.updateVerificationStatus
);

// Update vehicle details (Admin or Delivery Partner self)
router.patch(
  "/:id",
  authMiddleware,
  authorizeRoles(2, 4),
  deliveryPartnerController.updateDeliveryPartner
);

module.exports = router;
