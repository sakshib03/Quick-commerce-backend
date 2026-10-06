const express = require("express");
const router = express.Router();
const notificationController = require("../controllers/notificationController");
const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// All notification endpoints require authentication
router.use(authMiddleware);

// User notification inbox endpoints
router.get("/unread-count", notificationController.getUnreadCount);
router.patch("/read-all", notificationController.markAllAsRead);
router.patch("/:recipientId/read", notificationController.markAsRead);
router.delete("/:recipientId", notificationController.deleteNotification);
router.get("/", notificationController.getMyNotifications);

// Admin & Store Owner dispatch endpoints (Role 2 = ADMIN, Role 3 = STORE_OWNER)
router.post("/", authorizeRoles(2, 3), notificationController.sendNotification);

// Admin sent notifications management (Role 2 = ADMIN)
router.get("/sent", authorizeRoles(2), notificationController.getSentNotifications);
router.delete("/sent/:id", authorizeRoles(2), notificationController.deleteSentNotification);

module.exports = router;
