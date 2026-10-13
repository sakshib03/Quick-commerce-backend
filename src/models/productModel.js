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

const getProductsByStoreId = async (storeId) => {
  const result = await pool.query(
    `SELECT
       p.id as id,
       p.name,
       p.description,
       p.subcategory_id,
       p.brand_id,
       p.status,
       pv.id as variant_id,
       pv.name as variant_name,
       pv.price,
       pv.sku,
       i.id as inventory_id,
       i.quantity,
       i.reserved_quantity,
       i.available_quantity,
       i.store_id,
       pi.image_url
     FROM products p
     JOIN product_variants pv ON pv.product_id = p.id
     JOIN inventory i ON i.variant_id = pv.id
     LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.is_primary = true
     WHERE i.store_id = $1
       AND i.status = 'ACTIVE'
       AND i.available_quantity > 0
       AND (p.status = 'ACTIVE' OR p.status IS NULL)
       AND (pv.status = 'ACTIVE' OR pv.status IS NULL)
     ORDER BY p.id, pv.id`,
    [storeId]
  );

  return result.rows;
};

module.exports = {
  getAllProducts,
  getProductsByStoreId,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};