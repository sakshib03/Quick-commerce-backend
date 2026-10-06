const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const inventoryController = require("../controllers/inventoryController");
const inventoryHistoryController = require("../controllers/inventoryHistoryController");

router.post(
  "/",
  authMiddleware,
  authorizeRoles(3),
  inventoryController.createInventory
);

router.get(
  "/store/:storeId",
  authMiddleware,
  authorizeRoles(3),
  inventoryController.getInventoryByStoreId
);

router.get(
  "/store/:storeId/variant/:variantId",
  authMiddleware,
  authorizeRoles(3),
  inventoryController.getInventoryByStoreAndVariant
);

router.patch(
  "/:id/quantity",
  authMiddleware,
  authorizeRoles(3),
  inventoryController.updateInventoryQuantity
);

router.patch(
  "/:id/reserve",
  authMiddleware,
  authorizeRoles(3),
  inventoryController.reserveInventory
);

router.patch(
  "/:id/release",
  authMiddleware,
  authorizeRoles(3),
  inventoryController.releaseInventory
);

router.patch(
  "/:id/status",
  authMiddleware,
  authorizeRoles(3),
  inventoryController.updateInventoryStatus
);

router.get(
  "/:inventoryId/history",
  authMiddleware,
  authorizeRoles(3),
  inventoryHistoryController.getInventoryHistory
);

router.get(
  "/:id",
  authMiddleware,
  authorizeRoles(3),
  inventoryController.getInventoryById
);

module.exports = router;