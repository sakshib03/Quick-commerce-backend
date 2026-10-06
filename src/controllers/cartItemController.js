const pool = require("../config/db");
const cartItemService = require("../services/cartItemService");
const cartService = require("../services/cartService");

const createCartItem = async (req, res) => {
  try {
    const { cartId, variantId, quantity } = req.body;

    if (!cartId || Number(cartId) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid cartId is required",
      });
    }

    if (!variantId || Number(variantId) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid variantId is required",
      });
    }

    if (
      !quantity ||
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer",
      });
    }

    const variantResult = await pool.query(
      `SELECT id
   FROM product_variants
   WHERE id = $1`,
      [Number(variantId)],
    );

    if (variantResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product variant not found",
      });
    }

    const cart = await cartService.getCartById(Number(cartId));

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    if (Number(cart.user_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const inventoryResult = await pool.query(
      `SELECT available_quantity, status
   FROM inventory
   WHERE store_id = $1
     AND variant_id = $2`,
      [Number(cart.store_id), Number(variantId)],
    );

    if (inventoryResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Inventory not found for this product variant",
      });
    }

    const inventory = inventoryResult.rows[0];

    if (inventory.status !== "ACTIVE") {
      return res.status(400).json({
        success: false,
        message: "Product variant is not available in this store",
      });
    }

    if (Number(quantity) > Number(inventory.available_quantity)) {
      return res.status(400).json({
        success: false,
        message: "Requested quantity is greater than available stock",
      });
    }
    const cartItem = await cartItemService.createCartItem(
      Number(cartId),
      Number(variantId),
      Number(quantity),
    );

    await pool.query(
      `UPDATE carts
   SET updated_at = CURRENT_TIMESTAMP
   WHERE id = $1`,
      [Number(cartId)],
    );

    res.status(201).json({
      success: true,
      message: "Cart item added successfully",
      data: cartItem,
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "This product variant is already in your cart",
      });
    }

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getCartItemsByCartId = async (req, res) => {
  try {
    const { cartId } = req.params;

    if (!cartId || Number(cartId) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid cartId is required",
      });
    }

    const cart = await cartService.getCartById(Number(cartId));

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    if (Number(cart.user_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const items = await cartItemService.getCartItemsByCartId(Number(cartId));

    res.status(200).json({
      success: true,
      data: items,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getCartItemById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || Number(id) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid cart item ID is required",
      });
    }

    const cartItem = await cartItemService.getCartItemById(Number(id));

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    const cart = await cartService.getCartById(cartItem.cart_id);

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    if (Number(cart.user_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    res.status(200).json({
      success: true,
      data: cartItem,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const updateCartItemQuantity = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    if (!id || Number(id) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid cart item ID is required",
      });
    }

    if (
      !quantity ||
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer",
      });
    }

    const cartItem = await cartItemService.getCartItemById(Number(id));

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    const cart = await cartService.getCartById(cartItem.cart_id);

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    if (Number(cart.user_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const updatedItem = await cartItemService.updateCartItemQuantity(
      Number(id),
      Number(quantity),
    );

    await pool.query(
      `UPDATE carts
      SET updated_at=CURRENT_TIMESTAMP
      WHERE id=$1`,
      [cartItem.cart_id],
    );

    res.status(200).json({
      success: true,
      message: "Cart item quantity updated successfully",
      data: updatedItem,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteCartItem = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || Number(id) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid cart item ID is required",
      });
    }

    const cartItem = await cartItemService.getCartItemById(Number(id));

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    const cart = await cartService.getCartById(cartItem.cart_id);

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    if (Number(cart.user_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const deletedItem = await cartItemService.deleteCartItem(Number(id));

    await pool.query(
      `UPDATE carts
   SET updated_at = CURRENT_TIMESTAMP
   WHERE id = $1`,
      [cartItem.cart_id],
    );

    res.status(200).json({
      success: true,
      message: "Cart item deleted successfully",
      data: deletedItem,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createCartItem,
  getCartItemsByCartId,
  getCartItemById,
  updateCartItemQuantity,
  deleteCartItem,
};
