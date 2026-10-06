const offerService = require("../services/offerService");
const storeService = require("../services/storeService");

const createOffer = async (req, res) => {
  try {
    const { storeId, productId, title, description, discountType, discountValue, startAt, endAt, status } = req.body;

    // If request comes from Store Owner, verify store ownership
    if (Number(req.user.roleId) === 3 && storeId) {
      const store = await storeService.getStoreById(Number(storeId));
      if (!store || Number(store.owner_id) !== Number(req.user.userId)) {
        return res.status(403).json({
          success: false,
          message: "Access denied to specified store",
        });
      }
    }

    const offer = await offerService.createOffer({
      storeId: storeId ? Number(storeId) : null,
      productId: productId ? Number(productId) : null,
      title,
      description,
      discountType,
      discountValue,
      startAt,
      endAt,
      status,
    });

    return res.status(201).json({
      success: true,
      message: "Offer created successfully",
      data: offer,
    });
  } catch (error) {
    console.error("Create offer error:", error);
    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to create offer",
    });
  }
};

const getAllOffers = async (req, res) => {
  try {
    const { storeId, productId, activeOnly } = req.query;

    const filters = {
      storeId: storeId ? Number(storeId) : null,
      productId: productId ? Number(productId) : null,
      activeOnly: activeOnly === "true" || activeOnly === "1",
    };

    const offers = await offerService.getAllOffers(filters);

    return res.status(200).json({
      success: true,
      data: offers,
    });
  } catch (error) {
    console.error("Get all offers error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch offers",
    });
  }
};

const getOfferById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid offer ID",
      });
    }

    const offer = await offerService.getOfferById(id);

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: "Offer not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: offer,
    });
  } catch (error) {
    console.error("Get offer by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch offer",
    });
  }
};

const updateOffer = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid offer ID",
      });
    }

    const offer = await offerService.getOfferById(id);
    if (!offer) {
      return res.status(404).json({
        success: false,
        message: "Offer not found",
      });
    }

    // Store Owner permission check
    if (Number(req.user.roleId) === 3 && offer.store_id) {
      const store = await storeService.getStoreById(Number(offer.store_id));
      if (!store || Number(store.owner_id) !== Number(req.user.userId)) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }
    }

    const updated = await offerService.updateOffer(id, req.body);

    return res.status(200).json({
      success: true,
      message: "Offer updated successfully",
      data: updated,
    });
  } catch (error) {
    console.error("Update offer error:", error);
    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to update offer",
    });
  }
};

const updateOfferStatus = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid offer ID",
      });
    }

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Status is required",
      });
    }

    const offer = await offerService.getOfferById(id);
    if (!offer) {
      return res.status(404).json({
        success: false,
        message: "Offer not found",
      });
    }

    if (Number(req.user.roleId) === 3 && offer.store_id) {
      const store = await storeService.getStoreById(Number(offer.store_id));
      if (!store || Number(store.owner_id) !== Number(req.user.userId)) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }
    }

    const updated = await offerService.updateOfferStatus(id, status);

    return res.status(200).json({
      success: true,
      message: "Offer status updated successfully",
      data: updated,
    });
  } catch (error) {
    console.error("Update offer status error:", error);
    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to update offer status",
    });
  }
};

module.exports = {
  createOffer,
  getAllOffers,
  getOfferById,
  updateOffer,
  updateOfferStatus,
};
