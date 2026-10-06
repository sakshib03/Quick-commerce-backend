const pool = require("../config/db");

const getAllProducts = async () => {
  const result = await pool.query(
    `SELECT *
     FROM products
     ORDER BY id`
  );

  return result.rows;
};

const getProductById = async (id) => {
  const result = await pool.query(
    `SELECT *
     FROM products
     WHERE id = $1`,
    [id]
  );

  return result.rows[0];
};

const createProduct = async (productData) => {
  const result = await pool.query(
    `INSERT INTO products
      (brand_id, subcategory_id, name, description, status)
     VALUES
      ($1, $2, $3, $4, $5)
     RETURNING *`,
    [
      productData.brand_id,
      productData.subcategory_id,
      productData.name,
      productData.description,
      productData.status || "ACTIVE",
    ]
  );

  return result.rows[0];
};

const updateProduct = async (id, productData) => {
  const result = await pool.query(
    `UPDATE products
     SET
       brand_id = $1,
       subcategory_id = $2,
       name = $3,
       description = $4,
       status = $5,
       updated_at = CURRENT_TIMESTAMP
     WHERE id = $6
     RETURNING *`,
    [
      productData.brand_id,
      productData.subcategory_id,
      productData.name,
      productData.description,
      productData.status,
      id,
    ]
  );

  return result.rows[0];
};

const deleteProduct = async (id) => {
  const result = await pool.query(
    `DELETE FROM products
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  return result.rows[0];
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};