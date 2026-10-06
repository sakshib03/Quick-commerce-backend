const notificationService = require("../services/notificationService");

const sendNotification = async (req, res) => {
  try {
    const { title, message, type, data, userIds } = req.body;

    const notification = await notificationService.sendNotification({
      title,
      message,
      type,
      data,
      userIds,
    });

    return res.status(201).json({
      success: true,
      message: "Notification sent successfully",
      data: notification,
    });
  } catch (error) {
    console.error("Send notification error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to send notification",
    });
  }
};

const getMyNotifications = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { isRead, page, limit } = req.query;

    const result = await notificationService.getUserNotifications(userId, {
      isRead,
      page,
      limit,
    });

    return res.status(200).json({
      success: true,
      message: "Notifications retrieved successfully",
      data: result.notifications,
      unreadCount: result.unreadCount,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error("Get my notifications error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to retrieve notifications",
    });
  }
};

const getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.userId;

    const result = await notificationService.getUnreadCount(userId);

    return res.status(200).json({
      success: true,
      message: "Unread count retrieved successfully",
      data: result,
    });
  } catch (error) {
    console.error("Get unread count error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to retrieve unread count",
    });
  }
};

const markAsRead = async (req, res) => {
  try {
    const { recipientId } = req.params;
    const userId = req.user.userId;

    const updated = await notificationService.markAsRead(recipientId, userId);

    return res.status(200).json({
      success: true,
      message: "Notification marked as read",
      data: updated,
    });
  } catch (error) {
    console.error("Mark as read error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to mark notification as read",
    });
  }
};

const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.userId;

    const result = await notificationService.markAllAsRead(userId);

    return res.status(200).json({
      success: true,
      message: "All notifications marked as read",
      data: result,
    });
  } catch (error) {
    console.error("Mark all as read error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to mark all notifications as read",
    });
  }
};

const deleteNotification = async (req, res) => {
  try {
    const { recipientId } = req.params;
    const userId = req.user.userId;

    const deleted = await notificationService.deleteNotification(recipientId, userId);

    return res.status(200).json({
      success: true,
      message: "Notification deleted successfully",
      data: deleted,
    });
  } catch (error) {
    console.error("Delete notification error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to delete notification",
    });
  }
};

const getSentNotifications = async (req, res) => {
  try {
    const { page, limit } = req.query;

    const result = await notificationService.getSentNotifications(page, limit);

    return res.status(200).json({
      success: true,
      message: "Sent notifications retrieved successfully",
      data: result.sentNotifications,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error("Get sent notifications error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to retrieve sent notifications",
    });
  }
};

const deleteSentNotification = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await notificationService.deleteSentNotification(id);

    return res.status(200).json({
      success: true,
      message: "Sent notification deleted successfully",
      data: deleted,
    });
  } catch (error) {
    console.error("Delete sent notification error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to delete sent notification",
    });
  }
};

module.exports = {
  sendNotification,
  getMyNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getSentNotifications,
  deleteSentNotification,
};
