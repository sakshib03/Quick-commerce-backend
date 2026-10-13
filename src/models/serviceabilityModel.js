const pool = require("../config/db");

const getServiceabilityByPincode = async (pincode) => {
  // 1. Check serviceable areas table
  const areaResult = await pool.query(
    `SELECT id, pincode, city, state, is_serviceable
     FROM serviceable_areas
     WHERE pincode = $1`,
    [pincode]
  );

  let area = areaResult.rows[0];

  // If not in serviceable_areas, check if an active store directly exists for this pincode
  if (!area) {
    const storePincodeCheck = await pool.query(
      `SELECT id, name, address_line1, city, state, pincode
       FROM stores
       WHERE pincode = $1 AND status = 'ACTIVE'
       LIMIT 1`,
      [pincode]
    );

    if (storePincodeCheck.rows.length > 0) {
      const s = storePincodeCheck.rows[0];
      return {
        pincode,
        city: s.city || "Pune",
        state: s.state || "Maharashtra",
        is_serviceable: true,
        store: {
          id: String(s.id),
          name: s.name,
          address: s.address_line1 || s.city,
          city: s.city,
          pincode: s.pincode,
          delivery_time_mins: 10,
        },
        message: "Store found for this pincode",
      };
    }

    return null;
  }

  // If area is marked non-serviceable, return false
  if (!area.is_serviceable) {
    return {
      id: area.id,
      pincode: area.pincode,
      city: area.city,
      state: area.state,
      is_serviceable: false,
      store: null,
      message: "This area is currently not serviceable.",
    };
  }

  // 2. Find the active dark store for this serviceable area
  const storeResult = await pool.query(
    `SELECT id, name, address_line1, address_line2, city, state, pincode, status, phone
     FROM stores
     WHERE status = 'ACTIVE'
       AND (pincode = $1 OR city ILIKE $2)
     ORDER BY CASE WHEN pincode = $1 THEN 0 ELSE 1 END, id
     LIMIT 1`,
    [pincode, area.city || ""]
  );

  const matchedStore = storeResult.rows[0] || null;

  return {
    id: area.id,
    pincode: area.pincode,
    city: area.city,
    state: area.state,
    is_serviceable: !!matchedStore,
    store: matchedStore
      ? {
          id: String(matchedStore.id),
          name: matchedStore.name,
          address:
            matchedStore.address_line1 ||
            matchedStore.address_line2 ||
            matchedStore.city,
          city: matchedStore.city,
          pincode: matchedStore.pincode,
          delivery_time_mins: 10,
        }
      : null,
    message: matchedStore
      ? "Dark store assigned"
      : "No active dark store found for this area.",
  };
};

module.exports = {
  getServiceabilityByPincode,
};