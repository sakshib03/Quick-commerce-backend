const deliveryPartnerService = require("../services/deliveryPartnerService");

const createDeliveryPartner = async (req, res) => {
  try {
    const userId = req.body.userId ? Number(req.body.userId) : req.user.userId;
    const { vehicleType, vehicleNumber, availabilityStatus, verificationStatus } = req.body;

    if (!userId || !Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid user ID is required",
      });
    }

    const partner = await deliveryPartnerService.createDeliveryPartner({
      userId,
      vehicleType,
      vehicleNumber,
      availabilityStatus,
      verificationStatus,
    });

    return res.status(201).json({
      success: true,
      message: "Delivery partner profile created successfully",
      data: partner,
    });
  } catch (error) {
    console.error("Create delivery partner error:", error);
    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to create delivery partner profile",
    });
  }
};

const getAllDeliveryPartners = async (req, res) => {
  try {
    const partners = await deliveryPartnerService.getAllDeliveryPartners();

    return res.status(200).json({
      success: true,
      data: partners,
    });
  } catch (error) {
    console.error("Get all delivery partners error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch delivery partners",
    });
  }
};

const getMyDeliveryPartnerProfile = async (req, res) => {
  try {
    const userId = req.user.userId;

    const partner = await deliveryPartnerService.getDeliveryPartnerByUserId(userId);

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: "Delivery partner profile not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: partner,
    });
  } catch (error) {
    console.error("Get my delivery partner profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch delivery partner profile",
    });
  }
};

const getDeliveryPartnerById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid delivery partner ID",
      });
    }

    const partner = await deliveryPartnerService.getDeliveryPartnerById(id);

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: "Delivery partner profile not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: partner,
    });
  } catch (error) {
    console.error("Get delivery partner by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch delivery partner profile",
    });
  }
};

const updateMyAvailabilityStatus = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { availabilityStatus } = req.body;

    if (!availabilityStatus) {
      return res.status(400).json({
        success: false,
        message: "Availability status is required",
      });
    }

    const partner = await deliveryPartnerService.getDeliveryPartnerByUserId(userId);

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: "Delivery partner profile not found",
      });
    }

    const updated = await deliveryPartnerService.updateAvailabilityStatus(
      partner.id,
      availabilityStatus
    );

    return res.status(200).json({
      success: true,
      message: "Availability status updated successfully",
      data: updated,
    });
  } catch (error) {
    console.error("Update availability status error:", error);
    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to update availability status",
    });
  }
};

const updateVerificationStatus = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { verificationStatus } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid delivery partner ID",
      });
    }

    if (!verificationStatus) {
      return res.status(400).json({
        success: false,
        message: "Verification status is required",
      });
    }

    const partner = await deliveryPartnerService.getDeliveryPartnerById(id);

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: "Delivery partner profile not found",
      });
    }

    const updated = await deliveryPartnerService.updateVerificationStatus(
      id,
      verificationStatus
    );

    return res.status(200).json({
      success: true,
      message: "Verification status updated successfully",
      data: updated,
    });
  } catch (error) {
    console.error("Update verification status error:", error);
    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to update verification status",
    });
  }
};

const updateDeliveryPartner = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { vehicleType, vehicleNumber } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid delivery partner ID",
      });
    }

    const partner = await deliveryPartnerService.getDeliveryPartnerById(id);

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: "Delivery partner profile not found",
      });
    }

    // Allow Admin or the owner Delivery Partner to update vehicle info
    if (
      Number(req.user.roleId) !== 2 &&
      Number(partner.user_id) !== Number(req.user.userId)
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const updated = await deliveryPartnerService.updateDeliveryPartner(id, {
      vehicleType,
      vehicleNumber,
    });

    return res.status(200).json({
      success: true,
      message: "Delivery partner profile updated successfully",
      data: updated,
    });
  } catch (error) {
    console.error("Update delivery partner error:", error);
    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to update delivery partner profile",
    });
  }
};

const getMyDeliveries = async (req, res) => {
  try {
    const userId = req.user.userId;

    const partner = await deliveryPartnerService.getDeliveryPartnerByUserId(userId);

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: "Delivery partner profile not found",
      });
    }

    const deliveries = await deliveryPartnerService.getAssignedDeliveries(partner.id);

    return res.status(200).json({
      success: true,
      data: deliveries,
    });
  } catch (error) {
    console.error("Get my deliveries error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch assigned deliveries",
    });
  }
};

module.exports = {
  createDeliveryPartner,
  getAllDeliveryPartners,
  getMyDeliveryPartnerProfile,
  getDeliveryPartnerById,
  updateMyAvailabilityStatus,
  updateVerificationStatus,
  updateDeliveryPartner,
  getMyDeliveries,
};
