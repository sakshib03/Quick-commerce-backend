const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const offerController = require("../controllers/offerController");

// Create offer (Admin or Store Owner)
router.post(
  "/",
  authMiddleware,
  authorizeRoles(2, 3),
  offerController.createOffer
);

// Get all offers (Authenticated users)
router.get(
  "/",
  authMiddleware,
  offerController.getAllOffers
);

// Get offer by ID
router.get(
  "/:id",
  authMiddleware,
  offerController.getOfferById
);

// Update offer (Admin or Store Owner)
router.patch(
  "/:id",
  authMiddleware,
  authorizeRoles(2, 3),
  offerController.updateOffer
);

// Update offer status (Admin or Store Owner)
router.patch(
  "/:id/status",
  authMiddleware,
  authorizeRoles(2, 3),
  offerController.updateOfferStatus
);

module.exports = router;
