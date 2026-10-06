const pool = require("../config/db");

const createNotification = async ({ title, message, type = "GENERAL", data = null, userIds = [] }) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const notifRes = await client.query(
      `INSERT INTO notifications (title, message, type, data, created_at)
       VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
       RETURNING *`,
      [title, message, type, data ? JSON.stringify(data) : null]
    );

    const notification = notifRes.rows[0];

    // If userIds is empty, fetch all active user IDs
    let targetUserIds = userIds;
    if (!targetUserIds || targetUserIds.length === 0) {
      const usersRes = await client.query(
        `SELECT id FROM users WHERE status = 'ACTIVE'`
      );
      targetUserIds = usersRes.rows.map((u) => u.id);
    }

    if (targetUserIds.length > 0) {
      const recipientValues = [];
      const queryParams = [];

      targetUserIds.forEach((uId, idx) => {
        const p1 = idx * 2 + 1;
        const p2 = idx * 2 + 2;
        recipientValues.push(`($${p1}, $${p2}, false, CURRENT_TIMESTAMP)`);
        queryParams.push(notification.id, uId);
      });

      const insertRecipientsQuery = `
        INSERT INTO notification_recipients (notification_id, user_id, is_read, created_at)
        VALUES ${recipientValues.join(", ")}
      `;

      await client.query(insertRecipientsQuery, queryParams);
    }

    await client.query("COMMIT");
    return {
      ...notification,
      recipientCount: targetUserIds.length,
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const getNotificationsForUser = async (userId, { isRead, page = 1, limit = 10 } = {}) => {
  const offset = (page - 1) * limit;
  const values = [userId];
  let whereClause = `nr.user_id = $1`;

  if (isRead !== undefined && isRead !== null) {
    values.push(isRead === "true" || isRead === true);
    whereClause += ` AND nr.is_read = $${values.length}`;
  }

  const dataQuery = `
    SELECT nr.id AS recipient_id, nr.notification_id, nr.is_read, nr.read_at, nr.created_at AS received_at,
           n.title, n.message, n.type, n.data
    FROM notification_recipients nr
    JOIN notifications n ON n.id = nr.notification_id
    WHERE ${whereClause}
    ORDER BY nr.created_at DESC
    LIMIT $${values.length + 1} OFFSET $${values.length + 2}
  `;

  const countQuery = `
    SELECT COUNT(*) AS total
    FROM notification_recipients nr
    WHERE ${whereClause}
  `;

  const dataRes = await pool.query(dataQuery, [...values, limit, offset]);
  const countRes = await pool.query(countQuery, values);

  return {
    notifications: dataRes.rows,
    total: parseInt(countRes.rows[0].total, 10),
  };
};

const getUnreadCountForUser = async (userId) => {
  const query = `
    SELECT COUNT(*)::integer AS unread_count
    FROM notification_recipients
    WHERE user_id = $1 AND is_read = false
  `;
  const result = await pool.query(query, [userId]);
  return result.rows[0].unread_count;
};

const markAsRead = async (recipientId, userId) => {
  const query = `
    UPDATE notification_recipients
    SET is_read = true,
        read_at = CURRENT_TIMESTAMP
    WHERE id = $1 AND user_id = $2
    RETURNING *
  `;
  const result = await pool.query(query, [recipientId, userId]);
  return result.rows[0];
};

const markAllAsRead = async (userId) => {
  const query = `
    UPDATE notification_recipients
    SET is_read = true,
        read_at = CURRENT_TIMESTAMP
    WHERE user_id = $1 AND is_read = false
    RETURNING *
  `;
  const result = await pool.query(query, [userId]);
  return result.rows;
};

const deleteNotificationRecipient = async (recipientId, userId) => {
  const query = `
    DELETE FROM notification_recipients
    WHERE id = $1 AND user_id = $2
    RETURNING *
  `;
  const result = await pool.query(query, [recipientId, userId]);
  return result.rows[0];
};

const getSentNotifications = async ({ page = 1, limit = 10 } = {}) => {
  const offset = (page - 1) * limit;

  const dataQuery = `
    SELECT n.*,
           COUNT(nr.id)::integer AS total_recipients,
           COUNT(nr.id) FILTER (WHERE nr.is_read = true)::integer AS read_count
    FROM notifications n
    LEFT JOIN notification_recipients nr ON nr.notification_id = n.id
    GROUP BY n.id
    ORDER BY n.created_at DESC
    LIMIT $1 OFFSET $2
  `;

  const countQuery = `
    SELECT COUNT(*) AS total FROM notifications
  `;

  const [dataRes, countRes] = await Promise.all([
    pool.query(dataQuery, [limit, offset]),
    pool.query(countQuery),
  ]);

  return {
    sentNotifications: dataRes.rows,
    total: parseInt(countRes.rows[0].total, 10),
  };
};

const deleteSentNotification = async (id) => {
  const query = `
    DELETE FROM notifications WHERE id = $1 RETURNING *
  `;
  const result = await pool.query(query, [id]);
  return result.rows[0];
};

module.exports = {
  createNotification,
  getNotificationsForUser,
  getUnreadCountForUser,
  markAsRead,
  markAllAsRead,
  deleteNotificationRecipient,
  getSentNotifications,
  deleteSentNotification,
};
