const couponService = require("../services/couponService");

const createCoupon = async (req, res) => {
  try {
    const {
      code,
      description,
      discountType,
      discountValue,
      minimumOrderAmount,
      maximumDiscountAmount,
      usageLimit,
      startAt,
      endAt,
      status,
    } = req.body;

    const coupon = await couponService.createCoupon({
      code,
      description,
      discountType,
      discountValue,
      minimumOrderAmount,
      maximumDiscountAmount,
      usageLimit,
      startAt,
      endAt,
      status,
    });

    return res.status(201).json({
      success: true,
      message: "Coupon created successfully",
      data: coupon,
    });
  } catch (error) {
    console.error("Create coupon error:", error);
    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to create coupon",
    });
  }
};

const getAllCoupons = async (req, res) => {
  try {
    const coupons = await couponService.getAllCoupons(false);

    return res.status(200).json({
      success: true,
      data: coupons,
    });
  } catch (error) {
    console.error("Get all coupons error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch coupons",
    });
  }
};

const getActiveCoupons = async (req, res) => {
  try {
    const coupons = await couponService.getAllCoupons(true);

    return res.status(200).json({
      success: true,
      data: coupons,
    });
  } catch (error) {
    console.error("Get active coupons error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch active coupons",
    });
  }
};

const getCouponById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid coupon ID",
      });
    }

    const coupon = await couponService.getCouponById(id);

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: coupon,
    });
  } catch (error) {
    console.error("Get coupon by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch coupon",
    });
  }
};

const validateCoupon = async (req, res) => {
  try {
    const { code, orderAmount } = req.body;

    if (!code || orderAmount === undefined) {
      return res.status(400).json({
        success: false,
        message: "code and orderAmount are required",
      });
    }

    const result = await couponService.validateCoupon({
      code,
      orderAmount: Number(orderAmount),
      userId: req.user.userId,
    });

    return res.status(200).json({
      success: true,
      message: "Coupon is valid",
      data: result,
    });
  } catch (error) {
    console.error("Validate coupon error:", error);
    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Coupon validation failed",
    });
  }
};

const updateCoupon = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid coupon ID",
      });
    }

    const updated = await couponService.updateCoupon(id, req.body);

    return res.status(200).json({
      success: true,
      message: "Coupon updated successfully",
      data: updated,
    });
  } catch (error) {
    console.error("Update coupon error:", error);
    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to update coupon",
    });
  }
};

const updateCouponStatus = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid coupon ID",
      });
    }

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Status is required",
      });
    }

    const updated = await couponService.updateCouponStatus(id, status);

    return res.status(200).json({
      success: true,
      message: "Coupon status updated successfully",
      data: updated,
    });
  } catch (error) {
    console.error("Update coupon status error:", error);
    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to update coupon status",
    });
  }
};

const getCouponUsage = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid coupon ID",
      });
    }

    const usage = await couponService.getCouponUsage(id);

    return res.status(200).json({
      success: true,
      data: usage,
    });
  } catch (error) {
    console.error("Get coupon usage error:", error);
    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to fetch coupon usage",
    });
  }
};

module.exports = {
  createCoupon,
  getAllCoupons,
  getActiveCoupons,
  getCouponById,
  validateCoupon,
  updateCoupon,
  updateCouponStatus,
  getCouponUsage,
};
