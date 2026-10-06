const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const couponController = require("../controllers/couponController");

// Create coupon (Admin only)
router.post(
  "/",
  authMiddleware,
  authorizeRoles(2),
  couponController.createCoupon
);

// Get all coupons (Admin only)
router.get(
  "/",
  authMiddleware,
  authorizeRoles(2),
  couponController.getAllCoupons
);

// Get active public coupons (Authenticated users)
router.get(
  "/active",
  authMiddleware,
  couponController.getActiveCoupons
);

// Validate coupon code (Authenticated users / Customers)
router.post(
  "/validate",
  authMiddleware,
  couponController.validateCoupon
);

// Get coupon details by ID (Admin only)
router.get(
  "/:id",
  authMiddleware,
  authorizeRoles(2),
  couponController.getCouponById
);

// Update coupon details (Admin only)
router.patch(
  "/:id",
  authMiddleware,
  authorizeRoles(2),
  couponController.updateCoupon
);

// Update coupon status (Admin only)
router.patch(
  "/:id/status",
  authMiddleware,
  authorizeRoles(2),
  couponController.updateCouponStatus
);

// Get coupon usage history (Admin only)
router.get(
  "/:id/usage",
  authMiddleware,
  authorizeRoles(2),
  couponController.getCouponUsage
);

module.exports = router;
