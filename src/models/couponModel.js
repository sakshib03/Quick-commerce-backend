const pool = require("../config/db");

const createCoupon = async (couponData) => {
  const {
    code,
    description,
    discountType,
    discountValue,
    minimumOrderAmount,
    maximumDiscountAmount,
    usageLimit,
    startAt,
    endAt,
    status = "ACTIVE",
  } = couponData;

  const result = await pool.query(
    `INSERT INTO coupons (
      code,
      description,
      discount_type,
      discount_value,
      minimum_order_amount,
      maximum_discount_amount,
      usage_limit,
      start_at,
      end_at,
      status
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
    RETURNING *`,
    [
      code.toUpperCase(),
      description || null,
      discountType,
      discountValue,
      minimumOrderAmount || 0,
      maximumDiscountAmount || null,
      usageLimit || null,
      startAt,
      endAt,
      status,
    ]
  );

  return result.rows[0];
};

const getCouponById = async (id) => {
  const result = await pool.query(
    `SELECT *
     FROM coupons
     WHERE id = $1`,
    [id]
  );

  return result.rows[0];
};

const getCouponByCode = async (code) => {
  const result = await pool.query(
    `SELECT *
     FROM coupons
     WHERE UPPER(code) = UPPER($1)`,
    [code]
  );

  return result.rows[0];
};

const getAllCoupons = async (activeOnly = false) => {
  let query = `SELECT * FROM coupons WHERE 1=1`;
  if (activeOnly) {
    query += ` AND status = 'ACTIVE' AND start_at <= CURRENT_TIMESTAMP AND end_at >= CURRENT_TIMESTAMP`;
  }
  query += ` ORDER BY id DESC`;

  const result = await pool.query(query);
  return result.rows;
};

const incrementCouponUsage = async (id, client = pool) => {
  const db = client || pool;
  const result = await db.query(
    `UPDATE coupons
     SET used_count = used_count + 1,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  return result.rows[0];
};

const updateCoupon = async (id, couponData) => {
  const {
    code,
    description,
    discountType,
    discountValue,
    minimumOrderAmount,
    maximumDiscountAmount,
    usageLimit,
    startAt,
    endAt,
    status,
  } = couponData;

  const result = await pool.query(
    `UPDATE coupons
     SET
       code = COALESCE(UPPER($1), code),
       description = COALESCE($2, description),
       discount_type = COALESCE($3, discount_type),
       discount_value = COALESCE($4, discount_value),
       minimum_order_amount = COALESCE($5, minimum_order_amount),
       maximum_discount_amount = COALESCE($6, maximum_discount_amount),
       usage_limit = COALESCE($7, usage_limit),
       start_at = COALESCE($8, start_at),
       end_at = COALESCE($9, end_at),
       status = COALESCE($10, status),
       updated_at = CURRENT_TIMESTAMP
     WHERE id = $11
     RETURNING *`,
    [
      code,
      description,
      discountType,
      discountValue,
      minimumOrderAmount,
      maximumDiscountAmount,
      usageLimit,
      startAt,
      endAt,
      status,
      id,
    ]
  );

  return result.rows[0];
};

const updateCouponStatus = async (id, status) => {
  const result = await pool.query(
    `UPDATE coupons
     SET status = $1,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $2
     RETURNING *`,
    [status, id]
  );

  return result.rows[0];
};

module.exports = {
  createCoupon,
  getCouponById,
  getCouponByCode,
  getAllCoupons,
  incrementCouponUsage,
  updateCoupon,
  updateCouponStatus,
};
