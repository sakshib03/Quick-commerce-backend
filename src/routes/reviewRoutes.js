const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController");
const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Public endpoints
router.get("/product/:productId", reviewController.getProductReviews);
router.get("/my-reviews", authMiddleware, authorizeRoles(1), reviewController.getMyReviews);
router.get("/:id", reviewController.getReviewById);

// Customer endpoints (Role 1 = CUSTOMER)
router.post("/", authMiddleware, authorizeRoles(1), reviewController.createReview);
router.patch("/:id", authMiddleware, authorizeRoles(1), reviewController.updateMyReview);
router.delete("/:id", authMiddleware, authorizeRoles(1, 2), reviewController.deleteReview);

// Admin & Store Owner Moderation endpoints (Role 2 = ADMIN, Role 3 = STORE_OWNER)
router.patch("/:id/status", authMiddleware, authorizeRoles(2, 3), reviewController.updateReviewStatus);
router.get("/", authMiddleware, authorizeRoles(2, 3), reviewController.getAllReviews);

module.exports = router;
