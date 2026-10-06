const pool = require("../config/db");

const getAllSubcategories = async () => {
  const result = await pool.query(
    `SELECT *
     FROM subcategories
     ORDER BY id`,
  );

  return result.rows;
};

const getSubcategoryById = async (id) => {
  const result = await pool.query(
    `SELECT *
     FROM subcategories
     WHERE id = $1`,
    [id],
  );

  return result.rows[0];
};

const createSubcategory = async (subcategoryData) => {
  const result = await pool.query(
    `INSERT INTO subcategories
      (category_id, name, description, status)
     VALUES
      ($1, $2, $3, $4)
     RETURNING *`,
    [
      subcategoryData.category_id,
      subcategoryData.name,
      subcategoryData.description,
      subcategoryData.status || "ACTIVE",
    ],
  );

  return result.rows[0];
};

const updateSubcategory = async (id, subcategoryData) => {
  const result = await pool.query(
    `UPDATE subcategories
     SET
       category_id = $1,
       name = $2,
       description = $3,
       status = $4,
       updated_at = CURRENT_TIMESTAMP
     WHERE id = $5
     RETURNING *`,
    [
      subcategoryData.category_id,
      subcategoryData.name,
      subcategoryData.description,
      subcategoryData.status,
      id,
    ]
  );

  return result.rows[0];
};

const deleteSubcategory = async (id) => {
  const result = await pool.query(
    `DELETE FROM subcategories
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  return result.rows[0];
};

module.exports = {
  getAllSubcategories,
  getSubcategoryById,
  createSubcategory,
  updateSubcategory,
  deleteSubcategory,
};
