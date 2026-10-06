const pool = require("../config/db");

const getAllCategories = async () => {
  const result = await pool.query(
    `SELECT *
     FROM categories
     ORDER BY id`
  );

  return result.rows;
};

const getCategoryById = async (id) => {
  const result = await pool.query(
    `SELECT *
     FROM categories
     WHERE id = $1`,
    [id]
  );

  return result.rows[0];
};

const createCategory = async (categoryData) => {
  const result = await pool.query(
    `INSERT INTO categories
      (name, description, status)
     VALUES
      ($1, $2, $3)
     RETURNING *`,
    [
      categoryData.name,
      categoryData.description,
      categoryData.status || "ACTIVE",
    ]
  );

  return result.rows[0];
};

const updateCategory = async (id, categoryData) => {
  const result = await pool.query(
    `UPDATE categories
     SET
       name = $1,
       description = $2,
       status = $3,
       updated_at = CURRENT_TIMESTAMP
     WHERE id = $4
     RETURNING *`,
    [
      categoryData.name,
      categoryData.description,
      categoryData.status,
      id,
    ]
  );

  return result.rows[0];
};

const deleteCategory=async(id)=>{
    const result=await pool.query(
        `DELETE FROM categories
        WHERE ID=$1
        RETURNING *`,
        [id]
    );

    return result.rows[0];
};

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};