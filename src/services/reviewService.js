const reviewModel = require("../models/reviewModel");
const productModel = require("../models/productModel");

const addReview = async (userId, { productId, orderId, rating, comment }) => {
  if (!productId) {
    const error = new Error("Product ID is required");
    error.statusCode = 400;
    throw error;
  }

  const product = await productModel.getProductById(productId);
  if (!product) {
    const error = new Error("Product not found");
    error.statusCode = 404;
    throw error;
  }

  const ratingNum = parseInt(rating, 10);
  if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
    const error = new Error("Rating must be an integer between 1 and 5");
    error.statusCode = 400;
    throw error;
  }

  // Verify delivered purchase
  const verifiedPurchase = await reviewModel.verifyDeliveredPurchase(
    userId,
    productId,
    orderId
  );

  if (!verifiedPurchase) {
    const error = new Error(
      "You can only review products from a delivered order"
    );
    error.statusCode = 403;
    throw error;
  }

  const actualOrderId = orderId || verifiedPurchase.order_id;

  // Check for duplicate review
  const existingReview = await reviewModel.findExistingReview(
    userId,
    productId,
    actualOrderId
  );

  if (existingReview) {
    const error = new Error("You have already reviewed this product for this order");
    error.statusCode = 409;
    throw error;
  }

  const review = await reviewModel.createReview({
    userId,
    productId,
    orderId: actualOrderId,
    rating: ratingNum,
    comment,
    status: "APPROVED",
  });

  return review;
};

const getProductReviews = async (productId, page = 1, limit = 10) => {
  const product = await productModel.getProductById(productId);
  if (!product) {
    const error = new Error("Product not found");
    error.statusCode = 404;
    throw error;
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, parseInt(limit, 10) || 10);

  const [reviewData, ratingSummary] = await Promise.all([
    reviewModel.getReviewsByProduct(productId, {
      page: pageNum,
      limit: limitNum,
      status: "APPROVED",
    }),
    reviewModel.getProductRatingSummary(productId),
  ]);

  return {
    reviews: reviewData.reviews,
    pagination: {
      page: pageNum,
      limit: limitNum,
      totalReviews: reviewData.total,
      totalPages: Math.ceil(reviewData.total / limitNum) || 1,
    },
    ratingSummary,
  };
};

const getReviewById = async (id) => {
  const review = await reviewModel.findReviewById(id);
  if (!review) {
    const error = new Error("Review not found");
    error.statusCode = 404;
    throw error;
  }
  return review;
};

const updateMyReview = async (id, userId, { rating, comment }) => {
  const review = await reviewModel.findReviewById(id);
  if (!review) {
    const error = new Error("Review not found");
    error.statusCode = 404;
    throw error;
  }

  if (String(review.user_id) !== String(userId)) {
    const error = new Error("Access denied: You can only edit your own reviews");
    error.statusCode = 403;
    throw error;
  }

  let ratingNum;
  if (rating !== undefined) {
    ratingNum = parseInt(rating, 10);
    if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      const error = new Error("Rating must be an integer between 1 and 5");
      error.statusCode = 400;
      throw error;
    }
  }

  const updatedReview = await reviewModel.updateReview(id, {
    rating: ratingNum,
    comment,
  });

  return updatedReview;
};

const deleteReview = async (id, userId, userRole) => {
  const review = await reviewModel.findReviewById(id);
  if (!review) {
    const error = new Error("Review not found");
    error.statusCode = 404;
    throw error;
  }

  // Customer can delete their own review, Admin (role 2) can delete any review
  if (Number(userRole) !== 2 && String(review.user_id) !== String(userId)) {
    const error = new Error("Access denied: You can only delete your own reviews");
    error.statusCode = 403;
    throw error;
  }

  const deleted = await reviewModel.deleteReview(id);
  return deleted;
};

const updateReviewStatus = async (id, status, userRole) => {
  // Only Admin (2) or Store Owner (3)
  if (![2, 3].includes(Number(userRole))) {
    const error = new Error("Access denied: Admin or Store Owner permission required");
    error.statusCode = 403;
    throw error;
  }

  const validStatuses = ["APPROVED", "REJECTED", "PENDING"];
  if (!status || !validStatuses.includes(status.toUpperCase())) {
    const error = new Error(
      `Invalid status. Allowed values: ${validStatuses.join(", ")}`
    );
    error.statusCode = 400;
    throw error;
  }

  const review = await reviewModel.findReviewById(id);
  if (!review) {
    const error = new Error("Review not found");
    error.statusCode = 404;
    throw error;
  }

  const updated = await reviewModel.updateReviewStatus(id, status.toUpperCase());
  return updated;
};

const getAllReviews = async (filters = {}, page = 1, limit = 10) => {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, parseInt(limit, 10) || 10);

  const result = await reviewModel.getAllReviews(filters, {
    page: pageNum,
    limit: limitNum,
  });

  return {
    reviews: result.reviews,
    pagination: {
      page: pageNum,
      limit: limitNum,
      totalReviews: result.total,
      totalPages: Math.ceil(result.total / limitNum) || 1,
    },
  };
};

const getMyReviews = async (userId, page = 1, limit = 10) => {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, parseInt(limit, 10) || 10);

  const result = await reviewModel.getReviewsByUser(userId, {
    page: pageNum,
    limit: limitNum,
  });

  return {
    reviews: result.reviews,
    pagination: {
      page: pageNum,
      limit: limitNum,
      totalReviews: result.total,
      totalPages: Math.ceil(result.total / limitNum) || 1,
    },
  };
};

module.exports = {
  addReview,
  getProductReviews,
  getReviewById,
  updateMyReview,
  deleteReview,
  updateReviewStatus,
  getAllReviews,
  getMyReviews,
};
