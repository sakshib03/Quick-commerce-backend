const serviceabilityService = require("../services/serviceabilityService");

const checkServiceability = async (req, res) => {
  try {
    const { pincode } = req.params;

    if (!pincode) {
      return res.status(400).json({
        success: false,
        message: "Pincode is required",
      });
    }

    if (!/^\d{6}$/.test(pincode)) {
      return res.status(400).json({
        success: false,
        message: "Pincode must be exactly 6 digits",
      });
    }

    const result =
      await serviceabilityService.checkServiceability(pincode);

    if (!result) {
      return res.status(200).json({
        success: true,
        data: {
          pincode,
          is_serviceable: false,
          store: null,
          message: "We do not deliver to this pincode yet.",
        },
      });
    }

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = {
  checkServiceability,
};