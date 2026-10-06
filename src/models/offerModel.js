const pool = require("../config/db");

const createOffer = async (offerData) => {
  const {
    storeId,
    productId,
    title,
    description,
    discountType,
    discountValue,
    startAt,
    endAt,
    status = "ACTIVE",
  } = offerData;

  const result = await pool.query(
    `INSERT INTO offers (
      store_id,
      product_id,
      title,
      description,
      discount_type,
      discount_value,
      start_at,
      end_at,
      status
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING *`,
    [
      storeId || null,
      productId || null,
      title,
      description || null,
      discountType,
      discountValue,
      startAt,
      endAt,
      status,
    ]
  );

  return result.rows[0];
};

const getOfferById = async (id) => {
  const result = await pool.query(
    `SELECT *
     FROM offers
     WHERE id = $1`,
    [id]
  );

  return result.rows[0];
};

const getAllOffers = async (filters = {}) => {
  let query = `SELECT o.*, s.name AS store_name, p.name AS product_name
               FROM offers o
               LEFT JOIN stores s ON s.id = o.store_id
               LEFT JOIN products p ON p.id = o.product_id
               WHERE 1=1`;
  const values = [];

  if (filters.storeId) {
    values.push(filters.storeId);
    query += ` AND (o.store_id = $${values.length} OR o.store_id IS NULL)`;
  }

  if (filters.productId) {
    values.push(filters.productId);
    query += ` AND (o.product_id = $${values.length} OR o.product_id IS NULL)`;
  }

  if (filters.activeOnly) {
    query += ` AND o.status = 'ACTIVE' AND o.start_at <= CURRENT_TIMESTAMP AND o.end_at >= CURRENT_TIMESTAMP`;
  }

  query += ` ORDER BY o.id DESC`;

  const result = await pool.query(query, values);
  return result.rows;
};

const updateOffer = async (id, offerData) => {
  const {
    storeId,
    productId,
    title,
    description,
    discountType,
    discountValue,
    startAt,
    endAt,
    status,
  } = offerData;

  const result = await pool.query(
    `UPDATE offers
     SET
       store_id = COALESCE($1, store_id),
       product_id = COALESCE($2, product_id),
       title = COALESCE($3, title),
       description = COALESCE($4, description),
       discount_type = COALESCE($5, discount_type),
       discount_value = COALESCE($6, discount_value),
       start_at = COALESCE($7, start_at),
       end_at = COALESCE($8, end_at),
       status = COALESCE($9, status),
       updated_at = CURRENT_TIMESTAMP
     WHERE id = $10
     RETURNING *`,
    [
      storeId,
      productId,
      title,
      description,
      discountType,
      discountValue,
      startAt,
      endAt,
      status,
      id,
    ]
  );

  return result.rows[0];
};

const updateOfferStatus = async (id, status) => {
  const result = await pool.query(
    `UPDATE offers
     SET status = $1,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $2
     RETURNING *`,
    [status, id]
  );

  return result.rows[0];
};

module.exports = {
  createOffer,
  getOfferById,
  getAllOffers,
  updateOffer,
  updateOfferStatus,
};
