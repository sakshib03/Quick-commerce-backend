const pool = require("../config/db");

const getAllBrands = async () => {
  const result = await pool.query(
    `SELECT *
     FROM brands
     ORDER BY id`
  );

  return result.rows;
};

const getBrandById = async (id) => {
  const result = await pool.query(
    `SELECT *
     FROM brands
     WHERE id = $1`,
    [id]
  );

  return result.rows[0];
};

const createBrand = async (brandData) => {
  const result = await pool.query(
    `INSERT INTO brands
      (name, description, status)
     VALUES
      ($1, $2, $3)
     RETURNING *`,
    [
      brandData.name,
      brandData.description,
      brandData.status || "ACTIVE",
    ]
  );

  return result.rows[0];
};

const updateBrand = async (id, brandData) => {
  const result = await pool.query(
    `UPDATE brands
     SET
       name = $1,
       description = $2,
       status = $3,
       updated_at = CURRENT_TIMESTAMP
     WHERE id = $4
     RETURNING *`,
    [
      brandData.name,
      brandData.description,
      brandData.status,
      id,
    ]
  );

  return result.rows[0];
};

const deleteBrand = async (id) => {
  const result = await pool.query(
    `DELETE FROM brands
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  return result.rows[0];
};

module.exports = {
  getAllBrands,
  getBrandById,
  createBrand,
  updateBrand,
  deleteBrand,
};