const bannerModel = require("../models/bannerModel");

const createBanner = async ({ title, imageUrl, redirectType, redirectId, startAt, endAt, status }) => {
  if (!title || !title.trim()) {
    const error = new Error("Banner title is required");
    error.statusCode = 400;
    throw error;
  }

  if (!imageUrl || !imageUrl.trim()) {
    const error = new Error("Banner image URL is required");
    error.statusCode = 400;
    throw error;
  }

  const validRedirectTypes = ["PRODUCT", "CATEGORY", "OFFER", "EXTERNAL", "NONE"];
  if (redirectType && !validRedirectTypes.includes(redirectType.toUpperCase())) {
    const error = new Error(`Invalid redirectType. Allowed values: ${validRedirectTypes.join(", ")}`);
    error.statusCode = 400;
    throw error;
  }

  const banner = await bannerModel.createBanner({
    title: title.trim(),
    imageUrl: imageUrl.trim(),
    redirectType: redirectType ? redirectType.toUpperCase() : "NONE",
    redirectId: redirectId ? parseInt(redirectId, 10) : null,
    startAt,
    endAt,
    status: status ? status.toUpperCase() : "ACTIVE",
  });

  return banner;
};

const getActiveBanners = async () => {
  const banners = await bannerModel.getActiveBanners();
  return banners;
};

const getBannerById = async (id) => {
  const banner = await bannerModel.getBannerById(id);
  if (!banner) {
    const error = new Error("Banner not found");
    error.statusCode = 404;
    throw error;
  }
  return banner;
};

const getAllBanners = async (filters = {}, page = 1, limit = 10) => {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, parseInt(limit, 10) || 10);

  const result = await bannerModel.getAllBanners(filters, {
    page: pageNum,
    limit: limitNum,
  });

  return {
    banners: result.banners,
    pagination: {
      page: pageNum,
      limit: limitNum,
      totalBanners: result.total,
      totalPages: Math.ceil(result.total / limitNum) || 1,
    },
  };
};

const updateBanner = async (id, bannerData) => {
  const existing = await bannerModel.getBannerById(id);
  if (!existing) {
    const error = new Error("Banner not found");
    error.statusCode = 404;
    throw error;
  }

  const { title, imageUrl, redirectType, redirectId, startAt, endAt, status } = bannerData;

  const validRedirectTypes = ["PRODUCT", "CATEGORY", "OFFER", "EXTERNAL", "NONE"];
  if (redirectType && !validRedirectTypes.includes(redirectType.toUpperCase())) {
    const error = new Error(`Invalid redirectType. Allowed values: ${validRedirectTypes.join(", ")}`);
    error.statusCode = 400;
    throw error;
  }

  const updated = await bannerModel.updateBanner(id, {
    title: title ? title.trim() : undefined,
    imageUrl: imageUrl ? imageUrl.trim() : undefined,
    redirectType: redirectType ? redirectType.toUpperCase() : undefined,
    redirectId: redirectId !== undefined ? (redirectId ? parseInt(redirectId, 10) : null) : undefined,
    startAt,
    endAt,
    status: status ? status.toUpperCase() : undefined,
  });

  return updated;
};

const updateBannerStatus = async (id, status) => {
  const validStatuses = ["ACTIVE", "INACTIVE"];
  if (!status || !validStatuses.includes(status.toUpperCase())) {
    const error = new Error(`Invalid status. Allowed values: ${validStatuses.join(", ")}`);
    error.statusCode = 400;
    throw error;
  }

  const existing = await bannerModel.getBannerById(id);
  if (!existing) {
    const error = new Error("Banner not found");
    error.statusCode = 404;
    throw error;
  }

  const updated = await bannerModel.updateBannerStatus(id, status.toUpperCase());
  return updated;
};

const deleteBanner = async (id) => {
  const existing = await bannerModel.getBannerById(id);
  if (!existing) {
    const error = new Error("Banner not found");
    error.statusCode = 404;
    throw error;
  }

  const deleted = await bannerModel.deleteBanner(id);
  return deleted;
};

module.exports = {
  createBanner,
  getActiveBanners,
  getBannerById,
  getAllBanners,
  updateBanner,
  updateBannerStatus,
  deleteBanner,
};
