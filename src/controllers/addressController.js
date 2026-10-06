const addressService = require("../services/addressService");

const createAddress = async (req, res) => {
  try {
    if (
      !req.body.receiver_name ||
      !req.body.receiver_phone ||
      !req.body.address_line1 ||
      !req.body.pincode
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Receiver name, receiver phone, address line1 and pincode are required",
      });
    }

    if (!/^\d{6}$/.test(req.body.pincode)) {
      return res.status(400).json({
        success: false,
        message: "Pincode must be exactly 6 digits",
      });
    }

    if (!/^\d{10}$/.test(req.body.receiver_phone)) {
      return res.status(400).json({
        success: false,
        message: "Receiver phone must be exactly 10 digits",
      });
    }

    const addressData = {
      ...req.body,
      user_id: req.user.userId,
    };

    const address = await addressService.createAddress(addressData);

    res.status(201).json({
      success: true,
      message: "Address created successfully",
      data: address,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getAddresses = async (req, res) => {
  try {
    const userId = req.user.userId;

    const addresses = await addressService.getAddressesByUserId(userId);

    res.status(200).json({
      success: true,
      data: addresses,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getAddressById = async (req, res) => {
  try {
    const addressId = req.params.id;
    const userId = req.user.userId;

    const address = await addressService.getAddressById(addressId, userId);

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    res.status(200).json({
      success: true,
      data: address,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const updateAddress = async (req, res) => {
  try {
    const addressId = req.params.id;
    const userId = req.user.userId;

    const addressData = {
      ...req.body,
    };

    const address = await addressService.updateAddress(
      addressId,
      userId,
      addressData,
    );

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Address updated successfully",
      data: address,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const deleteAddress = async (req, res) => {
  try {
    const addressId = req.params.id;
    const userId = req.user.userId;

    const address = await addressService.deleteAddress(addressId, userId);

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Address deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getDefaultAddress = async (req, res) => {
  try {
    const userId = req.user.userId;

    const address = await addressService.getDefaultAddress(userId);

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Default address not found",
      });
    }

    res.status(200).json({
      success: true,
      data: address,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const setDefaultAddress = async (req, res) => {
  try {
    const address = await addressService.setDefaultAddress(
      req.params.id,
      req.user.userId
    );

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Default address updated successfully",
      data: address,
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
  createAddress,
  getAddresses,
  getAddressById,
  updateAddress,
  deleteAddress,
  getDefaultAddress,
  setDefaultAddress,
};
