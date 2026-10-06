const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const orderController = require("../controllers/orderController");

router.post("/", authMiddleware, orderController.createOrder);

router.get("/", authMiddleware, orderController.getOrdersByUserId);

router.get("/:id", authMiddleware, orderController.getOrderById);

router.get(
  "/:id/items/:itemId",
  authMiddleware,
  orderController.getOrderItemById
);

router.get(
  "/:id/items",
  authMiddleware,
  orderController.getOrderItemsByOrderId,
);

router.get(
  "/:id/status-history",
  authMiddleware,
  orderController.getOrderStatusHistory
);

router.get(
  "/:id/status-history/:historyId",
  authMiddleware,
  orderController.getOrderStatusHistoryById
);

router.patch(
  "/:id/cancel",
  authMiddleware,
  orderController.cancelOrder
);

router.get(
  "/store/:storeId",
  authMiddleware,
  authorizeRoles(3),
  orderController.getOrdersByStoreId
);

router.get(
  "/store/:storeId/:orderId",
  authMiddleware,
  authorizeRoles(3),
  orderController.getStoreOrderById
);

router.patch(
  "/store/:storeId/:orderId/status",
  authMiddleware,
  authorizeRoles(3),
  orderController.updateOrderStatus
);

router.get("/:id/payments", authMiddleware, orderController.getOrderPayments);

router.post("/:id/payments", authMiddleware, orderController.createPayment);

router.patch(
  "/:id/payments/:paymentId",
  authMiddleware,
  orderController.updatePayment
);

router.get(
  "/:id/delivery",
  authMiddleware,
  orderController.getDeliveryByOrderId
);

router.post(
  "/:id/delivery",
  authMiddleware,
  authorizeRoles(2, 3, 5),
  orderController.createDelivery
);

router.get(
  "/:id/delivery/:deliveryId",
  authMiddleware,
  orderController.getDeliveryById
);

router.patch(
  "/:id/delivery/:deliveryId/status",
  authMiddleware,
  authorizeRoles(2, 3, 4, 5),
  orderController.updateDeliveryStatus
);

router.get(
  "/:id/delivery/:deliveryId/status-history/:historyId",
  authMiddleware,
  orderController.getDeliveryStatusHistoryById
);

router.get(
  "/:id/payments/:paymentId/refunds",
  authMiddleware,
  orderController.getRefundsByPaymentId
);

router.post(
  "/:id/payments/:paymentId/refunds",
  authMiddleware,
  authorizeRoles(2, 3, 5),
  orderController.createRefund
);

router.get(
  "/:id/payments/:paymentId/refunds/:refundId",
  authMiddleware,
  orderController.getRefundById
);

router.get(
  "/:id/payments/:paymentId",
  authMiddleware,
  orderController.getPaymentById
);

router.get(
  "/:id/refunds",
  authMiddleware,
  orderController.getOrderRefunds
);

router.get(
  "/:id/delivery/:deliveryId/status-history",
  authMiddleware,
  orderController.getDeliveryStatusHistory
);

router.post(
  "/:id/delivery/:deliveryId/status-history",
  authMiddleware,
  authorizeRoles(2, 3, 4, 5),
  orderController.createDeliveryStatusHistory
);

router.get(
  "/store/:storeId/:orderId/items",
  authMiddleware,
  authorizeRoles(3),
  orderController.getStoreOrderItems
);

router.get(
  "/store/:storeId/:orderId/status-history",
  authMiddleware,
  authorizeRoles(3),
  orderController.getStoreOrderStatusHistory
);

router.get(
  "/store/:storeId/:orderId/payments",
  authMiddleware,
  authorizeRoles(3),
  orderController.getStoreOrderPayments
);

router.get(
  "/store/:storeId/:orderId/delivery",
  authMiddleware,
  authorizeRoles(3),
  orderController.getStoreOrderDelivery
);

router.get(
  "/store/:storeId/:orderId/delivery/status-history",
  authMiddleware,
  authorizeRoles(3),
  orderController.getStoreOrderDeliveryStatusHistory
);

router.get(
  "/store/:storeId/:orderId/refunds",
  authMiddleware,
  authorizeRoles(3),
  orderController.getStoreOrderRefunds
);

router.get(
  "/store/:storeId/:orderId/payments/:paymentId",
  authMiddleware,
  authorizeRoles(3),
  orderController.getStoreOrderPaymentById
);

router.get(
  "/store/:storeId/:orderId/payments/:paymentId/refunds/:refundId",
  authMiddleware,
  authorizeRoles(3),
  orderController.getStoreOrderRefundById
);

router.get(
  "/store/:storeId/:orderId/delivery/:deliveryId",
  authMiddleware,
  authorizeRoles(3),
  orderController.getStoreOrderDeliveryById
);

router.get(
  "/store/:storeId/:orderId/delivery/:deliveryId/status-history/:historyId",
  authMiddleware,
  authorizeRoles(3),
  orderController.getStoreOrderDeliveryStatusHistoryById
);

module.exports = router;
