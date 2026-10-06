const serviceabilityModel = require("../models/serviceabilityModel");

const checkServiceability = async (pincode) => {
  return await serviceabilityModel.getServiceabilityByPincode(pincode);
};

module.exports = {
  checkServiceability,
};