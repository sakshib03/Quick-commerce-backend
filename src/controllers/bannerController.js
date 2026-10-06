const bannerService = require("../services/bannerService");

const createBanner = async (req, res) => {
  try {
    const imageUrl = req.file ? `/uploads/products/${req.file.filename}` : req.body.imageUrl;
    const { title, redirectType, redirectId, startAt, endAt, status } = req.body;

    const banner = await bannerService.createBanner({
      title,
      imageUrl,
      redirectType,
      redirectId,
      startAt,
      endAt,
      status,
    });

    return res.status(201).json({
      success: true,
      message: "Banner created successfully",
      data: banner,
    });
  } catch (error) {
    console.error("Create banner error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to create banner",
    });
  }
};

const getActiveBanners = async (req, res) => {
  try {
    const banners = await bannerService.getActiveBanners();

    return res.status(200).json({
      success: true,
      message: "Active banners retrieved successfully",
      data: banners,
    });
  } catch (error) {
    console.error("Get active banners error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to retrieve active banners",
    });
  }
};

const getBannerById = async (req, res) => {
  try {
    const { id } = req.params;

    const banner = await bannerService.getBannerById(id);

    return res.status(200).json({
      success: true,
      message: "Banner details retrieved successfully",
      data: banner,
    });
  } catch (error) {
    console.error("Get banner by id error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to retrieve banner details",
    });
  }
};

const getAllBanners = async (req, res) => {
  try {
    const { status, redirectType, page, limit } = req.query;

    const result = await bannerService.getAllBanners(
      { status, redirectType },
      page,
      limit
    );

    return res.status(200).json({
      success: true,
      message: "Banners retrieved successfully",
      data: result.banners,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error("Get all banners error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to retrieve banners",
    });
  }
};

const updateBanner = async (req, res) => {
  try {
    const { id } = req.params;
    const imageUrl = req.file ? `/uploads/products/${req.file.filename}` : req.body.imageUrl;
    const { title, redirectType, redirectId, startAt, endAt, status } = req.body;

    const updated = await bannerService.updateBanner(id, {
      title,
      imageUrl,
      redirectType,
      redirectId,
      startAt,
      endAt,
      status,
    });

    return res.status(200).json({
      success: true,
      message: "Banner updated successfully",
      data: updated,
    });
  } catch (error) {
    console.error("Update banner error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to update banner",
    });
  }
};

const updateBannerStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const updated = await bannerService.updateBannerStatus(id, status);

    return res.status(200).json({
      success: true,
      message: "Banner status updated successfully",
      data: updated,
    });
  } catch (error) {
    console.error("Update banner status error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to update banner status",
    });
  }
};

const deleteBanner = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await bannerService.deleteBanner(id);

    return res.status(200).json({
      success: true,
      message: "Banner deleted successfully",
      data: deleted,
    });
  } catch (error) {
    console.error("Delete banner error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to delete banner",
    });
  }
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
