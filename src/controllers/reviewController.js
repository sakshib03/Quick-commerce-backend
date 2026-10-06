const reviewService = require("../services/reviewService");

const createReview = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { productId, orderId, rating, comment } = req.body;

    const review = await reviewService.addReview(userId, {
      productId,
      orderId,
      rating,
      comment,
    });

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully",
      data: review,
    });
  } catch (error) {
    console.error("Create review error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to submit review",
    });
  }
};

const getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;
    const { page, limit } = req.query;

    const result = await reviewService.getProductReviews(
      productId,
      page,
      limit
    );

    return res.status(200).json({
      success: true,
      message: "Product reviews retrieved successfully",
      data: result.reviews,
      pagination: result.pagination,
      ratingSummary: result.ratingSummary,
    });
  } catch (error) {
    console.error("Get product reviews error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to retrieve product reviews",
    });
  }
};

const getReviewById = async (req, res) => {
  try {
    const { id } = req.params;

    const review = await reviewService.getReviewById(id);

    return res.status(200).json({
      success: true,
      message: "Review details retrieved successfully",
      data: review,
    });
  } catch (error) {
    console.error("Get review by id error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to retrieve review details",
    });
  }
};

const updateMyReview = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const { rating, comment } = req.body;

    const updatedReview = await reviewService.updateMyReview(id, userId, {
      rating,
      comment,
    });

    return res.status(200).json({
      success: true,
      message: "Review updated successfully",
      data: updatedReview,
    });
  } catch (error) {
    console.error("Update review error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to update review",
    });
  }
};

const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const userRole = req.user.roleId;

    const deleted = await reviewService.deleteReview(id, userId, userRole);

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully",
      data: deleted,
    });
  } catch (error) {
    console.error("Delete review error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to delete review",
    });
  }
};

const updateReviewStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const userRole = req.user.roleId;

    const updated = await reviewService.updateReviewStatus(
      id,
      status,
      userRole
    );

    return res.status(200).json({
      success: true,
      message: "Review status updated successfully",
      data: updated,
    });
  } catch (error) {
    console.error("Update review status error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to update review status",
    });
  }
};

const getAllReviews = async (req, res) => {
  try {
    const { productId, userId, status, rating, page, limit } = req.query;

    const result = await reviewService.getAllReviews(
      { productId, userId, status, rating },
      page,
      limit
    );

    return res.status(200).json({
      success: true,
      message: "Reviews retrieved successfully",
      data: result.reviews,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error("Get all reviews error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to retrieve reviews",
    });
  }
};

const getMyReviews = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { page, limit } = req.query;

    const result = await reviewService.getMyReviews(userId, page, limit);

    return res.status(200).json({
      success: true,
      message: "My reviews retrieved successfully",
      data: result.reviews,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error("Get my reviews error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to retrieve my reviews",
    });
  }
};

module.exports = {
  createReview,
  getProductReviews,
  getReviewById,
  updateMyReview,
  deleteReview,
  updateReviewStatus,
  getAllReviews,
  getMyReviews,
};
