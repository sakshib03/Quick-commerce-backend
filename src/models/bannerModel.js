const pool = require("../config/db");

const createBanner = async (bannerData) => {
  const {
    title,
    imageUrl,
    redirectType,
    redirectId,
    startAt,
    endAt,
    status = "ACTIVE",
  } = bannerData;

  const result = await pool.query(
    `INSERT INTO banners (
      title,
      image_url,
      redirect_type,
      redirect_id,
      start_at,
      end_at,
      status,
      created_at,
      updated_at
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    RETURNING *`,
    [
      title,
      imageUrl,
      redirectType || null,
      redirectId || null,
      startAt || null,
      endAt || null,
      status,
    ]
  );

  return result.rows[0];
};

const getBannerById = async (id) => {
  const result = await pool.query(
    `SELECT * FROM banners WHERE id = $1`,
    [id]
  );
  return result.rows[0];
};

const getActiveBanners = async () => {
  const result = await pool.query(
    `SELECT *
     FROM banners
     WHERE status = 'ACTIVE'
       AND (start_at IS NULL OR start_at <= CURRENT_TIMESTAMP)
       AND (end_at IS NULL OR end_at >= CURRENT_TIMESTAMP)
     ORDER BY id DESC`
  );
  return result.rows;
};

const getAllBanners = async (filters = {}, { page = 1, limit = 10 } = {}) => {
  const offset = (page - 1) * limit;
  const values = [];
  let whereClauses = [];

  if (filters.status) {
    values.push(filters.status);
    whereClauses.push(`status = $${values.length}`);
  }

  if (filters.redirectType) {
    values.push(filters.redirectType);
    whereClauses.push(`redirect_type = $${values.length}`);
  }

  const whereStr = whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : "";

  const dataQuery = `
    SELECT *
    FROM banners
    ${whereStr}
    ORDER BY id DESC
    LIMIT $${values.length + 1} OFFSET $${values.length + 2}
  `;

  const countQuery = `
    SELECT COUNT(*) AS total
    FROM banners
    ${whereStr}
  `;

  const dataRes = await pool.query(dataQuery, [...values, limit, offset]);
  const countRes = await pool.query(countQuery, values);

  return {
    banners: dataRes.rows,
    total: parseInt(countRes.rows[0].total, 10),
  };
};

const updateBanner = async (id, bannerData) => {
  const {
    title,
    imageUrl,
    redirectType,
    redirectId,
    startAt,
    endAt,
    status,
  } = bannerData;

  const result = await pool.query(
    `UPDATE banners
     SET title = COALESCE($1, title),
         image_url = COALESCE($2, image_url),
         redirect_type = COALESCE($3, redirect_type),
         redirect_id = COALESCE($4, redirect_id),
         start_at = COALESCE($5, start_at),
         end_at = COALESCE($6, end_at),
         status = COALESCE($7, status),
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $8
     RETURNING *`,
    [
      title,
      imageUrl,
      redirectType,
      redirectId,
      startAt,
      endAt,
      status,
      id,
    ]
  );

  return result.rows[0];
};

const updateBannerStatus = async (id, status) => {
  const result = await pool.query(
    `UPDATE banners
     SET status = $1,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $2
     RETURNING *`,
    [status, id]
  );

  return result.rows[0];
};

const deleteBanner = async (id) => {
  const result = await pool.query(
    `DELETE FROM banners WHERE id = $1 RETURNING *`,
    [id]
  );
  return result.rows[0];
};

module.exports = {
  createBanner,
  getBannerById,
  getActiveBanners,
  getAllBanners,
  updateBanner,
  updateBannerStatus,
  deleteBanner,
};
