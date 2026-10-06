const deliveryPartnerModel = require("../models/deliveryPartnerModel");
const userModel = require("../models/userModel");

const createDeliveryPartner = async (partnerData) => {
  const { userId } = partnerData;

  const user = await userModel.getUserById(userId);
  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  if (Number(user.role_id) !== 4) {
    const error = new Error("User must have the DELIVERY_PARTNER role");
    error.statusCode = 400;
    throw error;
  }

  const existingProfile = await deliveryPartnerModel.getDeliveryPartnerByUserId(userId);
  if (existingProfile) {
    const error = new Error("Delivery partner profile already exists for this user");
    error.statusCode = 409;
    throw error;
  }

  return await deliveryPartnerModel.createDeliveryPartner(partnerData);
};

const getDeliveryPartnerById = async (id) => {
  return await deliveryPartnerModel.getDeliveryPartnerById(id);
};

const getDeliveryPartnerByUserId = async (userId) => {
  return await deliveryPartnerModel.getDeliveryPartnerByUserId(userId);
};

const getAllDeliveryPartners = async () => {
  return await deliveryPartnerModel.getAllDeliveryPartners();
};

const updateAvailabilityStatus = async (id, availabilityStatus) => {
  const allowedStatuses = ["AVAILABLE", "BUSY", "OFFLINE"];
  if (!allowedStatuses.includes(availabilityStatus)) {
    const error = new Error("Invalid availability status");
    error.statusCode = 400;
    throw error;
  }

  return await deliveryPartnerModel.updateAvailabilityStatus(id, availabilityStatus);
};

const updateVerificationStatus = async (id, verificationStatus) => {
  const allowedStatuses = ["PENDING", "VERIFIED", "REJECTED"];
  if (!allowedStatuses.includes(verificationStatus)) {
    const error = new Error("Invalid verification status");
    error.statusCode = 400;
    throw error;
  }

  return await deliveryPartnerModel.updateVerificationStatus(id, verificationStatus);
};

const updateDeliveryPartner = async (id, partnerData) => {
  return await deliveryPartnerModel.updateDeliveryPartner(id, partnerData);
};

const getAssignedDeliveries = async (deliveryPartnerId) => {
  return await deliveryPartnerModel.getAssignedDeliveries(deliveryPartnerId);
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
