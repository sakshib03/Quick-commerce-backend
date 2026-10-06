const pool = require("../config/db");

const getAllProductVariants = async () => {
  const result = await pool.query(
    `SELECT *
     FROM product_variants
     ORDER BY id`
  );

  return result.rows;
};

const getProductVariantById = async (id) => {
  const result = await pool.query(
    `SELECT *
     FROM product_variants
     WHERE id = $1`,
    [id]
  );

  return result.rows[0];
};

const createProductVariant = async (variantData) => {
  const result = await pool.query(
    `INSERT INTO product_variants
      (product_id, name, sku, price, status)
     VALUES
      ($1, $2, $3, $4, $5)
     RETURNING *`,
    [
      variantData.product_id,
      variantData.name,
      variantData.sku,
      variantData.price,
      variantData.status || "ACTIVE",
    ]
  );

  return result.rows[0];
};

const updateProductVariant = async (id, variantData) => {
  const result = await pool.query(
    `UPDATE product_variants
     SET
       product_id = $1,
       name = $2,
       sku = $3,
       price = $4,
       status = $5,
       updated_at = CURRENT_TIMESTAMP
     WHERE id = $6
     RETURNING *`,
    [
      variantData.product_id,
      variantData.name,
      variantData.sku,
      variantData.price,
      variantData.status,
      id,
    ]
  );

  return result.rows[0];
};

const deleteProductVariant = async (id) => {
  const result = await pool.query(
    `DELETE FROM product_variants
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  return result.rows[0];
};

module.exports = {
  getAllProductVariants,
  getProductVariantById,
  createProductVariant,
  updateProductVariant,
  deleteProductVariant,
};