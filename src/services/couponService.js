const couponModel = require("../models/couponModel");
const couponUsageModel = require("../models/couponUsageModel");

const createCoupon = async (couponData) => {
  const { code, discountType, discountValue, startAt, endAt } = couponData;

  if (!code || !discountType || discountValue === undefined || !startAt || !endAt) {
    const error = new Error("code, discountType, discountValue, startAt, and endAt are required");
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

  const existing = await couponModel.getCouponByCode(code);
  if (existing) {
    const error = new Error("Coupon code already exists");
    error.statusCode = 409;
    throw error;
  }

  return await couponModel.createCoupon(couponData);
};

const getCouponById = async (id) => {
  return await couponModel.getCouponById(id);
};

const getCouponByCode = async (code) => {
  return await couponModel.getCouponByCode(code);
};

const getAllCoupons = async (activeOnly = false) => {
  return await couponModel.getAllCoupons(activeOnly);
};

const validateCoupon = async ({ code, orderAmount, userId }) => {
  if (!code || orderAmount === undefined) {
    const error = new Error("code and orderAmount are required for coupon validation");
    error.statusCode = 400;
    throw error;
  }

  const coupon = await couponModel.getCouponByCode(code);

  if (!coupon) {
    const error = new Error("Invalid coupon code");
    error.statusCode = 404;
    throw error;
  }

  if (coupon.status !== "ACTIVE") {
    const error = new Error("Coupon is not active");
    error.statusCode = 400;
    throw error;
  }

  const now = new Date();
  if (now < new Date(coupon.start_at) || now > new Date(coupon.end_at)) {
    const error = new Error("Coupon is expired or not yet active");
    error.statusCode = 400;
    throw error;
  }

  if (coupon.usage_limit !== null && Number(coupon.used_count) >= Number(coupon.usage_limit)) {
    const error = new Error("Coupon usage limit has been reached");
    error.statusCode = 400;
    throw error;
  }

  const numericOrderAmount = Number(orderAmount);
  const minAmount = Number(coupon.minimum_order_amount || 0);

  if (numericOrderAmount < minAmount) {
    const error = new Error(`Minimum order amount of ${minAmount} is required for this coupon`);
    error.statusCode = 400;
    throw error;
  }

  let discountAmount = 0;
  const val = Number(coupon.discount_value);

  if (coupon.discount_type === "PERCENTAGE") {
    discountAmount = (numericOrderAmount * val) / 100;
    if (coupon.maximum_discount_amount !== null && coupon.maximum_discount_amount !== undefined) {
      const maxDiscount = Number(coupon.maximum_discount_amount);
      if (discountAmount > maxDiscount) {
        discountAmount = maxDiscount;
      }
    }
  } else if (coupon.discount_type === "FLAT") {
    discountAmount = Math.min(val, numericOrderAmount);
  }

  return {
    valid: true,
    code: coupon.code,
    discountAmount: Number(discountAmount.toFixed(2)),
    coupon,
  };
};

const updateCoupon = async (id, couponData) => {
  const existing = await couponModel.getCouponById(id);
  if (!existing) {
    const error = new Error("Coupon not found");
    error.statusCode = 404;
    throw error;
  }

  if (couponData.code && couponData.code.toUpperCase() !== existing.code.toUpperCase()) {
    const codeCheck = await couponModel.getCouponByCode(couponData.code);
    if (codeCheck) {
      const error = new Error("Coupon code already in use");
      error.statusCode = 409;
      throw error;
    }
  }

  return await couponModel.updateCoupon(id, couponData);
};

const updateCouponStatus = async (id, status) => {
  const allowedStatuses = ["ACTIVE", "INACTIVE"];
  if (!allowedStatuses.includes(status)) {
    const error = new Error("status must be ACTIVE or INACTIVE");
    error.statusCode = 400;
    throw error;
  }

  const existing = await couponModel.getCouponById(id);
  if (!existing) {
    const error = new Error("Coupon not found");
    error.statusCode = 404;
    throw error;
  }

  return await couponModel.updateCouponStatus(id, status);
};

const getCouponUsage = async (couponId) => {
  const existing = await couponModel.getCouponById(couponId);
  if (!existing) {
    const error = new Error("Coupon not found");
    error.statusCode = 404;
    throw error;
  }

  return await couponUsageModel.getCouponUsageByCouponId(couponId);
};

module.exports = {
  createCoupon,
  getCouponById,
  getCouponByCode,
  getAllCoupons,
  validateCoupon,
  updateCoupon,
  updateCouponStatus,
  getCouponUsage,
};
