const pool = require("../config/db");

const createStore = async (storeData) => {
  const result = await pool.query(
    `INSERT INTO stores
      (
        name,
        latitude,
        longitude,
        status,
        phone,
        address_line1,
        address_line2,
        city,
        state,
        pincode,
        owner_id,
        store_type
      )
     VALUES
      ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
     RETURNING *`,
    [
      storeData.name,
      storeData.latitude,
      storeData.longitude,
      storeData.status || "ACTIVE",
      storeData.phone,
      storeData.address_line1,
      storeData.address_line2,
      storeData.city,
      storeData.state,
      storeData.pincode,
      storeData.owner_id,
      storeData.store_type,
    ],
  );

  return result.rows[0];
};

const getStoreByOwnerId = async (ownerId) => {
  const result = await pool.query(
    `SELECT *
     FROM stores
     WHERE owner_id = $1
     LIMIT 1`,
    [ownerId],
  );

  return result.rows[0];
};

const getAllStores = async () => {
  const result = await pool.query(
    `SELECT *
     FROM stores
     ORDER BY id`,
  );

  return result.rows;
};

const getStoreById = async (id) => {
  const result = await pool.query(
    `SELECT *
     FROM stores
     WHERE id = $1`,
    [id],
  );

  return result.rows[0];
};

const updateStore = async (id, storeData) => {
  const result = await pool.query(
    `UPDATE stores
     SET
       name = $1,
       latitude = $2,
       longitude = $3,
       phone = $4,
       address_line1 = $5,
       address_line2 = $6,
       city = $7,
       state = $8,
       pincode = $9,
       store_type = $10,
       status = $11,
       updated_at = CURRENT_TIMESTAMP
     WHERE id = $12
     RETURNING *`,
    [
      storeData.name,
      storeData.latitude,
      storeData.longitude,
      storeData.phone,
      storeData.address_line1,
      storeData.address_line2,
      storeData.city,
      storeData.state,
      storeData.pincode,
      storeData.store_type,
      storeData.status,
      id,
    ],
  );

  return result.rows[0];
};

const deactivateStore = async (id) => {
  const result = await pool.query(
    `UPDATE stores
     SET
       status = 'INACTIVE',
       updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING *`,
    [id],
  );

  return result.rows[0];
};

module.exports = {
  createStore,
  getStoreByOwnerId,
  getAllStores,
  getStoreById,
  updateStore,
  deactivateStore,
};
