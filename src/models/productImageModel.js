const pool = require("../config/db");

const getAllProductImages = async () => {
  const result = await pool.query(
    `SELECT *
     FROM product_images
     ORDER BY id`
  );

  return result.rows;
};

const getProductImageById = async (id) => {
  const result = await pool.query(
    `SELECT *
     FROM product_images
     WHERE id = $1`,
    [id]
  );

  return result.rows[0];
};

const createProductImage = async (imageData) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    if (imageData.is_primary) {
      await client.query(
        `UPDATE product_images
         SET is_primary = false
         WHERE product_id = $1`,
        [imageData.product_id]
      );
    }

    const result = await client.query(
      `INSERT INTO product_images
        (product_id, image_url, is_primary)
       VALUES
        ($1, $2, $3)
       RETURNING *`,
      [
        imageData.product_id,
        imageData.image_url,
        imageData.is_primary || false,
      ]
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const deleteProductImage = async (id) => {
  const result = await pool.query(
    `DELETE FROM product_images
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  return result.rows[0];
};

const updateProductImage = async (id, imageData) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const existingImage = await client.query(
      `SELECT product_id
       FROM product_images
       WHERE id = $1`,
      [id]
    );

    if (existingImage.rows.length === 0) {
      await client.query("ROLLBACK");
      return undefined;
    }

    const productId = existingImage.rows[0].product_id;

    if (imageData.is_primary) {
      await client.query(
        `UPDATE product_images
         SET is_primary = false
         WHERE product_id = $1
           AND id != $2`,
        [productId, id]
      );
    }

    const result = await client.query(
      `UPDATE product_images
       SET
         image_url = $1,
         is_primary = $2
       WHERE id = $3
       RETURNING *`,
      [
        imageData.image_url,
        imageData.is_primary,
        id,
      ]
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

module.exports = {
  getAllProductImages,
  getProductImageById,
  createProductImage,
  deleteProductImage,
  updateProductImage,
};