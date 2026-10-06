const pool = require("../config/db");

const createAddress = async (addressData) => {
  const result = await pool.query(
    `INSERT INTO addresses
      (
        user_id,
        label,
        receiver_name,
        receiver_phone,
        address_line1,
        address_line2,
        city,
        state,
        pincode,
        latitude,
        longitude,
        is_default
      )
     VALUES
      ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
     RETURNING *`,
    [
      addressData.user_id,
      addressData.label,
      addressData.receiver_name,
      addressData.receiver_phone,
      addressData.address_line1,
      addressData.address_line2,
      addressData.city,
      addressData.state,
      addressData.pincode,
      addressData.latitude,
      addressData.longitude,
      addressData.is_default,
    ]
  );

  return result.rows[0];
};

const getAddressesByUserId = async (userId) => {
  const result = await pool.query(
    `SELECT *
     FROM addresses
     WHERE user_id = $1
     ORDER BY id DESC`,
    [userId]
  );

  return result.rows;
};

const getAddressById = async (id, userId) => {
  const result = await pool.query(
    `SELECT *
     FROM addresses
     WHERE id = $1
       AND user_id = $2`,
    [id, userId]
  );

  return result.rows[0];
};

const updateAddress = async (id, userId, addressData) => {
  const result = await pool.query(
    `UPDATE addresses
     SET
       label = $1,
       receiver_name = $2,
       receiver_phone = $3,
       address_line1 = $4,
       address_line2 = $5,
       city = $6,
       state = $7,
       pincode = $8,
       latitude = $9,
       longitude = $10,
       is_default = $11,
       updated_at = CURRENT_TIMESTAMP
     WHERE id = $12
       AND user_id = $13
     RETURNING *`,
    [
      addressData.label,
      addressData.receiver_name,
      addressData.receiver_phone,
      addressData.address_line1,
      addressData.address_line2,
      addressData.city,
      addressData.state,
      addressData.pincode,
      addressData.latitude,
      addressData.longitude,
      addressData.is_default,
      id,
      userId,
    ]
  );

  return result.rows[0];
};

const deleteAddress = async (id, userId) => {
  const result = await pool.query(
    `DELETE FROM addresses
     WHERE id = $1
       AND user_id = $2
     RETURNING *`,
    [id, userId]
  );

  return result.rows[0];
};

const setOtherAddressesNonDefault = async (userId) => {
  await pool.query(
    `UPDATE addresses
     SET is_default = FALSE
     WHERE user_id = $1
       AND is_default = TRUE`,
    [userId]
  );
};

const getDefaultAddress = async (userId) => {
  const result = await pool.query(
    `SELECT *
     FROM addresses
     WHERE user_id = $1
       AND is_default = TRUE
     LIMIT 1`,
    [userId]
  );

  return result.rows[0];
};

const setDefaultAddress = async (id, userId) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    await client.query(
      `UPDATE addresses
       SET is_default = FALSE
       WHERE user_id = $1`,
      [userId]
    );

    const result = await client.query(
      `UPDATE addresses
       SET is_default = TRUE,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
         AND user_id = $2
       RETURNING *`,
      [id, userId]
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
  createAddress,
  getAddressesByUserId,
  getAddressById,
  updateAddress,
  deleteAddress,
  setOtherAddressesNonDefault,
  setDefaultAddress,
  getDefaultAddress,
};