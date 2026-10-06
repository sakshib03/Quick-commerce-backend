const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const cartController = require("../controllers/cartController");

router.post("/", authMiddleware, cartController.createCart);

router.get(
  "/store/:storeId",
  authMiddleware,
  cartController.getCartByUserAndStore
);

router.get(
  "/:id",
  authMiddleware,
  cartController.getCartById
);

module.exports = router;