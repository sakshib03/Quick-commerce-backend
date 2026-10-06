const express = require("express");
const router = express.Router();
const bannerController = require("../controllers/bannerController");
const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const upload = require("../middleware/uploadMiddleware");

// Public endpoints
router.get("/active", bannerController.getActiveBanners);
router.get("/:id", bannerController.getBannerById);

// Admin endpoints (Role 2 = ADMIN)
router.get("/", authMiddleware, authorizeRoles(2), bannerController.getAllBanners);
router.post("/", authMiddleware, authorizeRoles(2), upload.single("image"), bannerController.createBanner);
router.patch("/:id", authMiddleware, authorizeRoles(2), upload.single("image"), bannerController.updateBanner);
router.patch("/:id/status", authMiddleware, authorizeRoles(2), bannerController.updateBannerStatus);
router.delete("/:id", authMiddleware, authorizeRoles(2), bannerController.deleteBanner);

module.exports = router;
