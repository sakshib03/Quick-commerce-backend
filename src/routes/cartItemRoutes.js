const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const cartItemController = require("../controllers/cartItemController");

router.post(
  "/",
  authMiddleware,
  cartItemController.createCartItem
);

router.get(
  "/cart/:cartId",
  authMiddleware,
  cartItemController.getCartItemsByCartId
);

router.get(
  "/:id",
  authMiddleware,
  cartItemController.getCartItemById
);

router.put(
  "/:id",
  authMiddleware,
  cartItemController.updateCartItemQuantity
);

router.delete(
  "/:id",
  authMiddleware,
  cartItemController.deleteCartItem
);

module.exports = router;