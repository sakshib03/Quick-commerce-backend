const offerModel = require("../models/offerModel");

const createOffer = async (offerData) => {
  const { title, discountType, discountValue, startAt, endAt } = offerData;

  if (!title || !discountType || discountValue === undefined || !startAt || !endAt) {
    const error = new Error("title, discountType, discountValue, startAt, and endAt are required");
    error.statusCode = 400;
    throw error;
  }

  const allowedDiscountTypes = ["PERCENTAGE", "FLAT"];
  if (!allowedDiscountTypes.includes(discountType)) {
    const error = new Error("discountType must be PERCENTAGE or FLAT");
    error.statusCode = 400;
    throw error;
  }

  if (Number(discountValue) <= 0) {
    const error = new Error("discountValue must be greater than 0");
    error.statusCode = 400;
    throw error;
  }

  if (new Date(endAt) <= new Date(startAt)) {
    const error = new Error("endAt must be after startAt");
    error.statusCode = 400;
    throw error;
  }

  return await offerModel.createOffer(offerData);
};

const getOfferById = async (id) => {
  return await offerModel.getOfferById(id);
};

const getAllOffers = async (filters) => {
  return await offerModel.getAllOffers(filters);
};

const updateOffer = async (id, offerData) => {
  const existing = await offerModel.getOfferById(id);
  if (!existing) {
    const error = new Error("Offer not found");
    error.statusCode = 404;
    throw error;
  }

  if (offerData.discountType) {
    const allowedDiscountTypes = ["PERCENTAGE", "FLAT"];
    if (!allowedDiscountTypes.includes(offerData.discountType)) {
      const error = new Error("discountType must be PERCENTAGE or FLAT");
      error.statusCode = 400;
      throw error;
    }
  }

  return await offerModel.updateOffer(id, offerData);
};

const updateOfferStatus = async (id, status) => {
  const allowedStatuses = ["ACTIVE", "INACTIVE"];
  if (!allowedStatuses.includes(status)) {
    const error = new Error("status must be ACTIVE or INACTIVE");
    error.statusCode = 400;
    throw error;
  }

  const existing = await offerModel.getOfferById(id);
  if (!existing) {
    const error = new Error("Offer not found");
    error.statusCode = 404;
    throw error;
  }

  return await offerModel.updateOfferStatus(id, status);
};

module.exports = {
  createOffer,
  getOfferById,
  getAllOffers,
  updateOffer,
  updateOfferStatus,
};
