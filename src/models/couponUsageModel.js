const pool = require("../config/db");

const recordCouponUsage = async (usageData, client = pool) => {
  const { couponId, userId, orderId, discountAmount } = usageData;
  const db = client || pool;

  const result = await db.query(
    `INSERT INTO coupon_usage (
      coupon_id,
      user_id,
      order_id,
      discount_amount
    )
    VALUES ($1, $2, $3, $4)
    RETURNING *`,
    [couponId, userId, orderId, discountAmount]
  );

  return result.rows[0];
};

const getCouponUsageByCouponId = async (couponId) => {
  const result = await pool.query(
    `SELECT cu.*, u.name AS user_name, u.email AS user_email, o.order_number
     FROM coupon_usage cu
     JOIN users u ON u.id = cu.user_id
     JOIN orders o ON o.id = cu.order_id
     WHERE cu.coupon_id = $1
     ORDER BY cu.used_at DESC`,
    [couponId]
  );

  return result.rows;
};

const getCouponUsageByUserAndCoupon = async (userId, couponId) => {
  const result = await pool.query(
    `SELECT *
     FROM coupon_usage
     WHERE user_id = $1 AND coupon_id = $2`,
    [userId, couponId]
  );

  return result.rows;
};

module.exports = {
  recordCouponUsage,
  getCouponUsageByCouponId,
  getCouponUsageByUserAndCoupon,
};
