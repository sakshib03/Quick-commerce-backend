const express = require("express");
const storeController = require("../controllers/storeController");
const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  authorizeRoles(3),
  storeController.createStore
);

router.get(
  "/",
  authMiddleware,
  storeController.getAllStores
);

router.get(
  "/:id",
  authMiddleware,
  storeController.getStoreById
);

router.put(
  "/:id",
  authMiddleware,
  storeController.updateStore
);

router.patch(
  "/:id/deactivate",
  authMiddleware,
  storeController.deactivateStore
);

module.exports = router;