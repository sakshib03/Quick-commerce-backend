const pool = require("../config/db");

const getServiceabilityByPincode = async (pincode) => {
  const result = await pool.query(
    `SELECT id, pincode, city, state, is_serviceable
     FROM serviceable_areas
     WHERE pincode = $1`,
    [pincode]
  );

  return result.rows[0];
};

module.exports = {
  getServiceabilityByPincode,
};