const pool = require("../config/db");
const cartService = require("../services/cartService");

const createCart = async (req, res) => {
  try {
    const { storeId } = req.body;

    if (!storeId || Number(storeId) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid storeId is required",
      });
    }

    const storeResult = await pool.query(
      `SELECT id
   FROM stores
   WHERE id = $1`,
      [Number(storeId)],
    );

    if (storeResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    const cart = await cartService.createCart(req.user.userId, Number(storeId));

    res.status(201).json({
      success: true,
      message: "Cart created successfully",
      data: cart,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getCartByUserAndStore = async (req, res) => {
  try {
    const { storeId } = req.params;

    if (!storeId || Number(storeId) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid storeId is required",
      });
    }

    const cart = await cartService.getCartByUserAndStore(
      req.user.userId,
      Number(storeId),
    );

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    res.status(200).json({
      success: true,
      data: cart,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getCartById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || Number(id) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid cart ID is required",
      });
    }

    const cart = await cartService.getCartById(Number(id));

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    if (cart.user_id !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    res.status(200).json({
      success: true,
      data: cart,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createCart,
  getCartByUserAndStore,
  getCartById,
};
