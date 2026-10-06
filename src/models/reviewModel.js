const pool = require("../config/db");

const createReview = async (reviewData) => {
  const {
    userId,
    productId,
    orderId,
    rating,
    comment,
    status = "APPROVED",
  } = reviewData;

  const result = await pool.query(
    `INSERT INTO reviews (
      user_id,
      product_id,
      order_id,
      rating,
      comment,
      status,
      created_at,
      updated_at
    )
    VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    RETURNING *`,
    [
      userId,
      productId,
      orderId || null,
      rating,
      comment || null,
      status,
    ]
  );

  return result.rows[0];
};

const findReviewById = async (id) => {
  const result = await pool.query(
    `SELECT r.*, u.name AS user_name, u.email AS user_email, p.name AS product_name
     FROM reviews r
     JOIN users u ON u.id = r.user_id
     JOIN products p ON p.id = r.product_id
     WHERE r.id = $1`,
    [id]
  );

  return result.rows[0];
};

const findExistingReview = async (userId, productId, orderId = null) => {
  let query = `SELECT * FROM reviews WHERE user_id = $1 AND product_id = $2`;
  const params = [userId, productId];

  if (orderId) {
    params.push(orderId);
    query += ` AND order_id = $3`;
  } else {
    query += ` AND order_id IS NULL`;
  }

  const result = await pool.query(query, params);
  return result.rows[0];
};

const verifyDeliveredPurchase = async (userId, productId, orderId = null) => {
  const query = `
    SELECT DISTINCT o.id AS order_id
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.id
    JOIN product_variants pv ON pv.id = oi.variant_id
    WHERE o.user_id = $1
      AND pv.product_id = $2
      AND o.status = 'DELIVERED'
      AND ($3::bigint IS NULL OR o.id = $3::bigint)
    LIMIT 1
  `;

  const result = await pool.query(query, [userId, productId, orderId || null]);
  return result.rows[0];
};

const getReviewsByProduct = async (productId, { page = 1, limit = 10, status = "APPROVED" } = {}) => {
  const offset = (page - 1) * limit;

  const dataQuery = `
    SELECT r.id, r.user_id, r.product_id, r.order_id, r.rating, r.comment, r.status, r.created_at, r.updated_at,
           u.name AS user_name
    FROM reviews r
    JOIN users u ON u.id = r.user_id
    WHERE r.product_id = $1 AND r.status = $2
    ORDER BY r.created_at DESC
    LIMIT $3 OFFSET $4
  `;

  const countQuery = `
    SELECT COUNT(*) AS total
    FROM reviews
    WHERE product_id = $1 AND status = $2
  `;

  const [dataRes, countRes] = await Promise.all([
    pool.query(dataQuery, [productId, status, limit, offset]),
    pool.query(countQuery, [productId, status]),
  ]);

  return {
    reviews: dataRes.rows,
    total: parseInt(countRes.rows[0].total, 10),
  };
};

const getProductRatingSummary = async (productId) => {
  const query = `
    SELECT
      COUNT(*)::integer AS total_reviews,
      COALESCE(ROUND(AVG(rating)::numeric, 1), 0)::float AS average_rating,
      COUNT(*) FILTER (WHERE rating = 5)::integer AS count_5,
      COUNT(*) FILTER (WHERE rating = 4)::integer AS count_4,
      COUNT(*) FILTER (WHERE rating = 3)::integer AS count_3,
      COUNT(*) FILTER (WHERE rating = 2)::integer AS count_2,
      COUNT(*) FILTER (WHERE rating = 1)::integer AS count_1
    FROM reviews
    WHERE product_id = $1 AND status = 'APPROVED'
  `;

  const result = await pool.query(query, [productId]);
  return result.rows[0];
};

const getReviewsByUser = async (userId, { page = 1, limit = 10 } = {}) => {
  const offset = (page - 1) * limit;

  const dataQuery = `
    SELECT r.*, p.name AS product_name
    FROM reviews r
    JOIN products p ON p.id = r.product_id
    WHERE r.user_id = $1
    ORDER BY r.created_at DESC
    LIMIT $2 OFFSET $3
  `;

  const countQuery = `
    SELECT COUNT(*) AS total
    FROM reviews
    WHERE user_id = $1
  `;

  const [dataRes, countRes] = await Promise.all([
    pool.query(dataQuery, [userId, limit, offset]),
    pool.query(countQuery, [userId]),
  ]);

  return {
    reviews: dataRes.rows,
    total: parseInt(countRes.rows[0].total, 10),
  };
};

const getAllReviews = async (filters = {}, { page = 1, limit = 10 } = {}) => {
  const offset = (page - 1) * limit;
  const values = [];
  let whereClauses = [];

  if (filters.productId) {
    values.push(filters.productId);
    whereClauses.push(`r.product_id = $${values.length}`);
  }

  if (filters.userId) {
    values.push(filters.userId);
    whereClauses.push(`r.user_id = $${values.length}`);
  }

  if (filters.status) {
    values.push(filters.status);
    whereClauses.push(`r.status = $${values.length}`);
  }

  if (filters.rating) {
    values.push(filters.rating);
    whereClauses.push(`r.rating = $${values.length}`);
  }

  const whereStr = whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : "";

  const dataQuery = `
    SELECT r.*, u.name AS user_name, u.email AS user_email, p.name AS product_name
    FROM reviews r
    JOIN users u ON u.id = r.user_id
    JOIN products p ON p.id = r.product_id
    ${whereStr}
    ORDER BY r.created_at DESC
    LIMIT $${values.length + 1} OFFSET $${values.length + 2}
  `;

  const countQuery = `
    SELECT COUNT(*) AS total
    FROM reviews r
    ${whereStr}
  `;

  const dataRes = await pool.query(dataQuery, [...values, limit, offset]);
  const countRes = await pool.query(countQuery, values);

  return {
    reviews: dataRes.rows,
    total: parseInt(countRes.rows[0].total, 10),
  };
};

const updateReview = async (id, reviewData) => {
  const { rating, comment, status } = reviewData;

  const result = await pool.query(
    `UPDATE reviews
     SET rating = COALESCE($1, rating),
         comment = COALESCE($2, comment),
         status = COALESCE($3, status),
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $4
     RETURNING *`,
    [rating, comment, status, id]
  );

  return result.rows[0];
};

const updateReviewStatus = async (id, status) => {
  const result = await pool.query(
    `UPDATE reviews
     SET status = $1,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $2
     RETURNING *`,
    [status, id]
  );

  return result.rows[0];
};

const deleteReview = async (id) => {
  const result = await pool.query(
    `DELETE FROM reviews WHERE id = $1 RETURNING *`,
    [id]
  );

  return result.rows[0];
};

module.exports = {
  createReview,
  findReviewById,
  findExistingReview,
  verifyDeliveredPurchase,
  getReviewsByProduct,
  getProductRatingSummary,
  getReviewsByUser,
  getAllReviews,
  updateReview,
  updateReviewStatus,
  deleteReview,
};
