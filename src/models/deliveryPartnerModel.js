const pool = require("../config/db");

const createDeliveryPartner = async (partnerData) => {
  const { userId, vehicleType, vehicleNumber, availabilityStatus, verificationStatus } = partnerData;

  const result = await pool.query(
    `INSERT INTO delivery_partners (
      user_id,
      vehicle_type,
      vehicle_number,
      availability_status,
      verification_status
    )
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *`,
    [
      userId,
      vehicleType || null,
      vehicleNumber || null,
      availabilityStatus || "OFFLINE",
      verificationStatus || "PENDING",
    ]
  );

  return result.rows[0];
};

const getDeliveryPartnerById = async (id) => {
  const result = await pool.query(
    `SELECT dp.*, u.name, u.email, u.phone, u.status AS user_status
     FROM delivery_partners dp
     JOIN users u ON u.id = dp.user_id
     WHERE dp.id = $1`,
    [id]
  );

  return result.rows[0];
};

const getDeliveryPartnerByUserId = async (userId) => {
  const result = await pool.query(
    `SELECT dp.*, u.name, u.email, u.phone, u.status AS user_status
     FROM delivery_partners dp
     JOIN users u ON u.id = dp.user_id
     WHERE dp.user_id = $1`,
    [userId]
  );

  return result.rows[0];
};

const getAllDeliveryPartners = async () => {
  const result = await pool.query(
    `SELECT dp.*, u.name, u.email, u.phone, u.status AS user_status
     FROM delivery_partners dp
     JOIN users u ON u.id = dp.user_id
     ORDER BY dp.id DESC`
  );

  return result.rows;
};

const updateAvailabilityStatus = async (id, availabilityStatus) => {
  const result = await pool.query(
    `UPDATE delivery_partners
     SET availability_status = $1,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $2
     RETURNING *`,
    [availabilityStatus, id]
  );

  return result.rows[0];
};

const updateVerificationStatus = async (id, verificationStatus) => {
  const result = await pool.query(
    `UPDATE delivery_partners
     SET verification_status = $1,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $2
     RETURNING *`,
    [verificationStatus, id]
  );

  return result.rows[0];
};

const updateDeliveryPartner = async (id, partnerData) => {
  const { vehicleType, vehicleNumber } = partnerData;

  const result = await pool.query(
    `UPDATE delivery_partners
     SET vehicle_type = COALESCE($1, vehicle_type),
         vehicle_number = COALESCE($2, vehicle_number),
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $3
     RETURNING *`,
    [vehicleType, vehicleNumber, id]
  );

  return result.rows[0];
};

const getAssignedDeliveries = async (deliveryPartnerId) => {
  const result = await pool.query(
    `SELECT d.*, o.order_number, o.store_id, o.user_id AS customer_id, o.total_amount, o.address_snapshot
     FROM deliveries d
     JOIN orders o ON o.id = d.order_id
     WHERE d.delivery_partner_id = $1
     ORDER BY d.updated_at DESC`,
    [deliveryPartnerId]
  );

  return result.rows;
};

module.exports = {
  createDeliveryPartner,
  getDeliveryPartnerById,
  getDeliveryPartnerByUserId,
  getAllDeliveryPartners,
  updateAvailabilityStatus,
  updateVerificationStatus,
  updateDeliveryPartner,
  getAssignedDeliveries,
};
