const notificationModel = require("../models/notificationModel");

const sendNotification = async ({ title, message, type, data, userIds }) => {
  if (!title || !title.trim()) {
    const error = new Error("Notification title is required");
    error.statusCode = 400;
    throw error;
  }

  if (!message || !message.trim()) {
    const error = new Error("Notification message is required");
    error.statusCode = 400;
    throw error;
  }

  const notification = await notificationModel.createNotification({
    title: title.trim(),
    message: message.trim(),
    type: type ? type.toUpperCase() : "GENERAL",
    data,
    userIds: Array.isArray(userIds) ? userIds : [],
  });

  return notification;
};

const getUserNotifications = async (userId, { isRead, page = 1, limit = 10 } = {}) => {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, parseInt(limit, 10) || 10);

  const [result, unreadCount] = await Promise.all([
    notificationModel.getNotificationsForUser(userId, {
      isRead,
      page: pageNum,
      limit: limitNum,
    }),
    notificationModel.getUnreadCountForUser(userId),
  ]);

  return {
    notifications: result.notifications,
    unreadCount,
    pagination: {
      page: pageNum,
      limit: limitNum,
      totalNotifications: result.total,
      totalPages: Math.ceil(result.total / limitNum) || 1,
    },
  };
};

const getUnreadCount = async (userId) => {
  const unreadCount = await notificationModel.getUnreadCountForUser(userId);
  return { unreadCount };
};

const markAsRead = async (recipientId, userId) => {
  const updated = await notificationModel.markAsRead(recipientId, userId);
  if (!updated) {
    const error = new Error("Notification not found");
    error.statusCode = 404;
    throw error;
  }
  return updated;
};

const markAllAsRead = async (userId) => {
  const updatedRows = await notificationModel.markAllAsRead(userId);
  return { count: updatedRows.length };
};

const deleteNotification = async (recipientId, userId) => {
  const deleted = await notificationModel.deleteNotificationRecipient(
    recipientId,
    userId
  );
  if (!deleted) {
    const error = new Error("Notification not found");
    error.statusCode = 404;
    throw error;
  }
  return deleted;
};

const getSentNotifications = async (page = 1, limit = 10) => {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, parseInt(limit, 10) || 10);

  const result = await notificationModel.getSentNotifications({
    page: pageNum,
    limit: limitNum,
  });

  return {
    sentNotifications: result.sentNotifications,
    pagination: {
      page: pageNum,
      limit: limitNum,
      totalSent: result.total,
      totalPages: Math.ceil(result.total / limitNum) || 1,
    },
  };
};

const deleteSentNotification = async (id) => {
  const deleted = await notificationModel.deleteSentNotification(id);
  if (!deleted) {
    const error = new Error("Sent notification not found");
    error.statusCode = 404;
    throw error;
  }
  return deleted;
};

module.exports = {
  sendNotification,
  getUserNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getSentNotifications,
  deleteSentNotification,
};
