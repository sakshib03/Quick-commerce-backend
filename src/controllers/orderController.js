const pool = require("../config/db");
const orderService = require("../services/orderService");
const storeService = require("../services/storeService");
const cartService = require("../services/cartService");

const createOrder = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { storeId, addressId, offerDiscount, couponDiscount, couponCode, deliveryFee, tax } = req.body;

    if (!storeId || !addressId) {
      return res.status(400).json({
        success: false,
        message: "storeId and addressId are required",
      });
    }

    if (
      !Number.isInteger(Number(storeId)) ||
      Number(storeId) <= 0 ||
      !Number.isInteger(Number(addressId)) ||
      Number(addressId) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid store ID or address ID",
      });
    }

    const order = await orderService.createOrder({
      userId: Number(userId),
      storeId: Number(storeId),
      addressId: Number(addressId),
      offerDiscount,
      couponDiscount,
      couponCode,
      deliveryFee,
      tax,
    });

    return res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: order,
    });
  } catch (error) {
    console.error("Create order error:", error);
    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to create order",
    });
  }
};

const getOrdersByUserId = async (req, res) => {
  try {
    const userId = req.user.userId;

    const orders = await orderService.getOrdersByUserId(userId);

    return res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error) {
    console.error("Get user orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
    });
  }
};

const getOrderById = async (req, res) => {
  try {
    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await orderService.getOrderById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (Number(order.user_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error("Get order by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch order",
    });
  }
};

const getOrderItemById = async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const itemId = Number(req.params.itemId);

    if (
      !Number.isInteger(orderId) ||
      orderId <= 0 ||
      !Number.isInteger(itemId) ||
      itemId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID or item ID",
      });
    }

    const order = await orderService.getOrderById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (Number(order.user_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const item = await orderService.getOrderItemById(itemId);

    if (!item || Number(item.order_id) !== orderId) {
      return res.status(404).json({
        success: false,
        message: "Order item not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: item,
    });
  } catch (error) {
    console.error("Get order item by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getOrderItemsByOrderId = async (req, res) => {
  try {
    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await orderService.getOrderById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (Number(order.user_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const items = await orderService.getOrderItemsByOrderId(orderId);

    return res.status(200).json({
      success: true,
      data: items,
    });
  } catch (error) {
    console.error("Get order items error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch order items",
    });
  }
};

const getOrderStatusHistory = async (req, res) => {
  try {
    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await orderService.getOrderById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (Number(order.user_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const history = await orderService.getOrderStatusHistory(orderId);

    return res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    console.error("Get order status history error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch order status history",
    });
  }
};

const cancelOrder = async (req, res) => {
  try {
    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const cancelledOrder = await orderService.cancelOrder(
      orderId,
      req.user.userId,
      req.body.note || "Order cancelled by customer"
    );

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      data: cancelledOrder,
    });
  } catch (error) {
    console.error("Cancel order error:", error);
    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to cancel order",
    });
  }
};

const getOrderStatusHistoryById = async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const historyId = Number(req.params.historyId);

    if (
      !Number.isInteger(orderId) ||
      orderId <= 0 ||
      !Number.isInteger(historyId) ||
      historyId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID or history ID",
      });
    }

    const order = await orderService.getOrderById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (Number(order.user_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const history = await orderService.getOrderStatusHistoryById(historyId);

    if (!history || Number(history.order_id) !== orderId) {
      return res.status(404).json({
        success: false,
        message: "Order status history not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    console.error("Get order status history by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getOrdersByStoreId = async (req, res) => {
  try {
    const storeId = Number(req.params.storeId);

    if (!Number.isInteger(storeId) || storeId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid store ID",
      });
    }

    const store = await storeService.getStoreById(storeId);

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    if (Number(store.owner_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const orders = await orderService.getOrdersByStoreId(storeId);

    return res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error) {
    console.error("Get store orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch store orders",
    });
  }
};

const getStoreOrderById = async (req, res) => {
  try {
    const storeId = Number(req.params.storeId);
    const orderId = Number(req.params.orderId);

    if (
      !Number.isInteger(storeId) ||
      storeId <= 0 ||
      !Number.isInteger(orderId) ||
      orderId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid store ID or order ID",
      });
    }

    const store = await storeService.getStoreById(storeId);

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    if (Number(store.owner_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const order = await orderService.getStoreOrderById(storeId, orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error("Get store order error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch store order",
    });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const storeId = Number(req.params.storeId);
    const orderId = Number(req.params.orderId);
    const { status, note } = req.body;

    if (
      !Number.isInteger(storeId) ||
      storeId <= 0 ||
      !Number.isInteger(orderId) ||
      orderId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid store ID or order ID",
      });
    }

    const allowedStatuses = [
      "PENDING",
      "CONFIRMED",
      "PREPARING",
      "READY_FOR_PICKUP",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
      "CANCELLED",
    ];

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
    }

    const store = await storeService.getStoreById(storeId);

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    if (Number(store.owner_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const updatedOrder = await orderService.updateOrderStatus(
      storeId,
      orderId,
      status,
      req.user.userId,
      note
    );

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      data: updatedOrder,
    });
  } catch (error) {
    console.error("Update order status error:", error);
    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to update order status",
    });
  }
};

const getOrderPayments = async (req, res) => {
  try {
    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await orderService.getOrderById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (Number(order.user_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const payments = await orderService.getOrderPayments(orderId);

    return res.status(200).json({
      success: true,
      data: payments,
    });
  } catch (error) {
    console.error("Get order payments error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch order payments",
    });
  }
};

const createPayment = async (req, res) => {
  try {
    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const { gateway, gatewayTransactionId, paymentMethod, amount, status } =
      req.body;

    if (!gateway || !paymentMethod || amount === undefined || !status) {
      return res.status(400).json({
        success: false,
        message: "Gateway, payment method, amount and status are required",
      });
    }

    if (Number(amount) < 0) {
      return res.status(400).json({
        success: false,
        message: "Payment amount cannot be negative",
      });
    }

    const order = await orderService.getOrderById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (Number(order.user_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const allowedStatuses = [
      "PENDING",
      "SUCCESS",
      "FAILED",
      "REFUNDED",
      "CANCELLED",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status",
      });
    }

    const payment = await orderService.createPayment({
      orderId,
      gateway,
      gatewayTransactionId,
      paymentMethod,
      amount,
      status,
    });

    return res.status(201).json({
      success: true,
      message: "Payment created successfully",
      data: payment,
    });
  } catch (error) {
    console.error("Create payment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create payment",
    });
  }
};

const updatePayment = async (req, res) => {
  try {
    const paymentId = Number(req.params.paymentId);

    if (!Number.isInteger(paymentId) || paymentId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment ID",
      });
    }

    const { gatewayTransactionId, status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Payment status is required",
      });
    }

    const allowedStatuses = [
      "PENDING",
      "SUCCESS",
      "FAILED",
      "REFUNDED",
      "CANCELLED",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status",
      });
    }

    const paymentResult = await orderService.getOrderPayments(
      Number(req.params.id),
    );

    const payment = paymentResult.find((item) => Number(item.id) === paymentId);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    const order = await orderService.getOrderById(Number(req.params.id));

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (Number(order.user_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const updatedPayment = await orderService.updatePayment(paymentId, {
      gatewayTransactionId,
      status,
    });

    return res.status(200).json({
      success: true,
      message: "Payment updated successfully",
      data: updatedPayment,
    });
  } catch (error) {
    console.error("Update payment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update payment",
    });
  }
};

const getDeliveryByOrderId = async (req, res) => {
  try {
    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await orderService.getOrderById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (Number(order.user_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const delivery = await orderService.getDeliveryByOrderId(orderId);

    if (!delivery) {
      return res.status(404).json({
        success: false,
        message: "Delivery not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: delivery,
    });
  } catch (error) {
    console.error("Get delivery error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch delivery",
    });
  }
};

const getDeliveryById = async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const deliveryId = Number(req.params.deliveryId);

    if (
      !Number.isInteger(orderId) ||
      orderId <= 0 ||
      !Number.isInteger(deliveryId) ||
      deliveryId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID or delivery ID",
      });
    }

    const order = await orderService.getOrderById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (Number(order.user_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const delivery = await orderService.getDeliveryById(deliveryId);

    if (!delivery || Number(delivery.order_id) !== orderId) {
      return res.status(404).json({
        success: false,
        message: "Delivery not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: delivery,
    });
  } catch (error) {
    console.error("Get delivery by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const createDelivery = async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const { deliveryPartnerId, status } = req.body;

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    if (
      !Number.isInteger(Number(deliveryPartnerId)) ||
      Number(deliveryPartnerId) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid delivery partner ID",
      });
    }

    const allowedStatuses = [
      "PENDING",
      "ASSIGNED",
      "PICKED_UP",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
      "CANCELLED",
    ];

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid delivery status",
      });
    }

    const order = await orderService.getOrderById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const existingDelivery = await orderService.getDeliveryByOrderId(orderId);

    if (existingDelivery) {
      return res.status(409).json({
        success: false,
        message: "Delivery already exists for this order",
      });
    }

    const delivery = await orderService.createDelivery({
      orderId,
      deliveryPartnerId: Number(deliveryPartnerId),
      status,
    });

    return res.status(201).json({
      success: true,
      message: "Delivery created successfully",
      data: delivery,
    });
  } catch (error) {
    console.error("Create delivery error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create delivery",
    });
  }
};

const updateDeliveryStatus = async (req, res) => {
  try {
    const deliveryId = Number(req.params.deliveryId);

    if (!Number.isInteger(deliveryId) || deliveryId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid delivery ID",
      });
    }

    const { status } = req.body;

    const allowedStatuses = [
      "PENDING",
      "ASSIGNED",
      "PICKED_UP",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
      "CANCELLED",
    ];

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid delivery status",
      });
    }

    const deliveryResult = await pool.query(
      `SELECT *
       FROM deliveries
       WHERE id = $1`,
      [deliveryId],
    );

    if (deliveryResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Delivery not found",
      });
    }

    const delivery = deliveryResult.rows[0];

    const order = await orderService.getOrderById(Number(delivery.order_id));

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const store = await storeService.getStoreById(order.store_id);

    const isStoreOwner = store && Number(store.owner_id) === Number(req.user.userId);
    const isAdmin = Number(req.user.roleId) === 2;
    const isDeliveryPartner = Number(req.user.roleId) === 4 || Number(req.user.roleId) === 5;

    if (!isStoreOwner && !isAdmin && !isDeliveryPartner) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const updatedDelivery = await orderService.updateDeliveryStatus(
      deliveryId,
      status,
    );

    await orderService.updateDeliveryTimestamps(deliveryId, status);

    return res.status(200).json({
      success: true,
      message: "Delivery status updated successfully",
      data: updatedDelivery,
    });
  } catch (error) {
    console.error("Update delivery status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update delivery status",
    });
  }
};

const getRefundsByPaymentId = async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const paymentId = Number(req.params.paymentId);

    if (
      !Number.isInteger(orderId) ||
      orderId <= 0 ||
      !Number.isInteger(paymentId) ||
      paymentId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID or payment ID",
      });
    }

    const order = await orderService.getOrderById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (Number(order.user_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const payments = await orderService.getOrderPayments(orderId);

    const payment = payments.find((item) => Number(item.id) === paymentId);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    const refunds = await orderService.getRefundsByPaymentId(paymentId);

    return res.status(200).json({
      success: true,
      data: refunds,
    });
  } catch (error) {
    console.error("Get refunds error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch refunds",
    });
  }
};

const getRefundById = async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const paymentId = Number(req.params.paymentId);
    const refundId = Number(req.params.refundId);

    if (
      !Number.isInteger(orderId) ||
      orderId <= 0 ||
      !Number.isInteger(paymentId) ||
      paymentId <= 0 ||
      !Number.isInteger(refundId) ||
      refundId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID, payment ID, or refund ID",
      });
    }

    const order = await orderService.getOrderById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (Number(order.user_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const payment = await orderService.getPaymentById(paymentId);

    if (!payment || Number(payment.order_id) !== orderId) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    const refund = await orderService.getRefundById(refundId);

    if (!refund || Number(refund.payment_id) !== paymentId) {
      return res.status(404).json({
        success: false,
        message: "Refund not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: refund,
    });
  } catch (error) {
    console.error("Get refund by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const createRefund = async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const paymentId = Number(req.params.paymentId);

    if (
      !Number.isInteger(orderId) ||
      orderId <= 0 ||
      !Number.isInteger(paymentId) ||
      paymentId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID or payment ID",
      });
    }

    const { amount, reason, status, gatewayRefundId } = req.body;

    if (amount === undefined || !status) {
      return res.status(400).json({
        success: false,
        message: "Amount and status are required",
      });
    }

    if (Number(amount) < 0) {
      return res.status(400).json({
        success: false,
        message: "Refund amount cannot be negative",
      });
    }

    const allowedStatuses = ["PENDING", "SUCCESS", "FAILED", "CANCELLED"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid refund status",
      });
    }

    const order = await orderService.getOrderById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const store = await storeService.getStoreById(order.store_id);

    const isCustomerOwner = Number(order.user_id) === Number(req.user.userId);
    const isStoreOwner = store && Number(store.owner_id) === Number(req.user.userId);
    const isAdmin = Number(req.user.roleId) === 2;

    if (!isCustomerOwner && !isStoreOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const payments = await orderService.getOrderPayments(orderId);

    const payment = payments.find((item) => Number(item.id) === paymentId);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    if (Number(amount) > Number(payment.amount)) {
      return res.status(400).json({
        success: false,
        message: "Refund amount cannot exceed payment amount",
      });
    }

    const refund = await orderService.createRefund({
      paymentId,
      amount,
      reason,
      status,
      gatewayRefundId,
    });

    return res.status(201).json({
      success: true,
      message: "Refund created successfully",
      data: refund,
    });
  } catch (error) {
    console.error("Create refund error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create refund",
    });
  }
};

const getOrderRefunds = async (req, res) => {
  try {
    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await orderService.getOrderById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (Number(order.user_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const refunds = await orderService.getOrderRefunds(orderId);

    return res.status(200).json({
      success: true,
      data: refunds,
    });
  } catch (error) {
    console.error("Get order refunds error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch order refunds",
    });
  }
};

const getDeliveryStatusHistory = async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const deliveryId = Number(req.params.deliveryId);

    if (
      !Number.isInteger(orderId) ||
      orderId <= 0 ||
      !Number.isInteger(deliveryId) ||
      deliveryId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID or delivery ID",
      });
    }

    const order = await orderService.getOrderById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const store = await storeService.getStoreById(order.store_id);

    const isCustomer = Number(order.user_id) === Number(req.user.userId);
    const isStoreOwner = store && Number(store.owner_id) === Number(req.user.userId);
    const isAdmin = Number(req.user.roleId) === 2;
    const isDeliveryPartner = Number(req.user.roleId) === 4 || Number(req.user.roleId) === 5;

    if (!isCustomer && !isStoreOwner && !isAdmin && !isDeliveryPartner) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const delivery = await orderService.getDeliveryByOrderId(orderId);

    if (!delivery || Number(delivery.id) !== deliveryId) {
      return res.status(404).json({
        success: false,
        message: "Delivery not found",
      });
    }

    const history = await orderService.getDeliveryStatusHistory(deliveryId);

    return res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    console.error("Get delivery status history error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch delivery status history",
    });
  }
};

const createDeliveryStatusHistory = async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const deliveryId = Number(req.params.deliveryId);

    if (
      !Number.isInteger(orderId) ||
      orderId <= 0 ||
      !Number.isInteger(deliveryId) ||
      deliveryId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID or delivery ID",
      });
    }

    const { status, note } = req.body;

    const allowedStatuses = [
      "PENDING",
      "ASSIGNED",
      "PICKED_UP",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
      "CANCELLED",
    ];

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid delivery status",
      });
    }

    const order = await orderService.getOrderById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const store = await storeService.getStoreById(order.store_id);

    const isStoreOwner = store && Number(store.owner_id) === Number(req.user.userId);
    const isAdmin = Number(req.user.roleId) === 2;
    const isDeliveryPartner = Number(req.user.roleId) === 4 || Number(req.user.roleId) === 5;

    if (!isStoreOwner && !isAdmin && !isDeliveryPartner) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const delivery = await orderService.getDeliveryByOrderId(orderId);

    if (!delivery || Number(delivery.id) !== deliveryId) {
      return res.status(404).json({
        success: false,
        message: "Delivery not found",
      });
    }

    const history = await orderService.createDeliveryStatusHistory(
      deliveryId,
      status,
      req.user.userId,
      note || null,
    );

    return res.status(201).json({
      success: true,
      message: "Delivery status history created successfully",
      data: history,
    });
  } catch (error) {
    console.error("Create delivery status history error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create delivery status history",
    });
  }
};

const getDeliveryStatusHistoryById = async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const deliveryId = Number(req.params.deliveryId);
    const historyId = Number(req.params.historyId);

    if (
      !Number.isInteger(orderId) ||
      orderId <= 0 ||
      !Number.isInteger(deliveryId) ||
      deliveryId <= 0 ||
      !Number.isInteger(historyId) ||
      historyId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID, delivery ID, or history ID",
      });
    }

    const order = await orderService.getOrderById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const store = await storeService.getStoreById(order.store_id);

    const isCustomer = Number(order.user_id) === Number(req.user.userId);
    const isStoreOwner = store && Number(store.owner_id) === Number(req.user.userId);
    const isAdmin = Number(req.user.roleId) === 2;
    const isDeliveryPartner = Number(req.user.roleId) === 4 || Number(req.user.roleId) === 5;

    if (!isCustomer && !isStoreOwner && !isAdmin && !isDeliveryPartner) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const delivery = await orderService.getDeliveryById(deliveryId);

    if (!delivery || Number(delivery.order_id) !== orderId) {
      return res.status(404).json({
        success: false,
        message: "Delivery not found",
      });
    }

    const history = await orderService.getDeliveryStatusHistoryById(historyId);

    if (
      !history ||
      Number(history.delivery_id) !== deliveryId
    ) {
      return res.status(404).json({
        success: false,
        message: "Delivery status history not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    console.error("Get delivery status history by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getPaymentById = async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const paymentId = Number(req.params.paymentId);

    if (!Number.isInteger(orderId) || orderId <= 0 ||
        !Number.isInteger(paymentId) || paymentId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID or payment ID",
      });
    }

    const order = await orderService.getOrderById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (Number(order.user_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const payment = await orderService.getPaymentById(paymentId);

    if (!payment || Number(payment.order_id) !== orderId) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: payment,
    });
  } catch (error) {
    console.error("Get payment by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getStoreOrderItems = async (req, res) => {
  try {
    const storeId = Number(req.params.storeId);
    const orderId = Number(req.params.orderId);

    if (
      !Number.isInteger(storeId) ||
      storeId <= 0 ||
      !Number.isInteger(orderId) ||
      orderId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid store ID or order ID",
      });
    }

    const store = await storeService.getStoreById(storeId);

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    if (Number(store.owner_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const order = await orderService.getStoreOrderById(storeId, orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const items = await orderService.getStoreOrderItems(storeId, orderId);

    return res.status(200).json({
      success: true,
      data: items,
    });
  } catch (error) {
    console.error("Get store order items error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getStoreOrderStatusHistory = async (req, res) => {
  try {
    const storeId = Number(req.params.storeId);
    const orderId = Number(req.params.orderId);

    if (
      !Number.isInteger(storeId) ||
      storeId <= 0 ||
      !Number.isInteger(orderId) ||
      orderId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid store ID or order ID",
      });
    }

    const store = await storeService.getStoreById(storeId);

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    if (Number(store.owner_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const order = await orderService.getStoreOrderById(storeId, orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const history = await orderService.getStoreOrderStatusHistory(
      storeId,
      orderId
    );

    return res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    console.error("Get store order status history error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getStoreOrderPayments = async (req, res) => {
  try {
    const storeId = Number(req.params.storeId);
    const orderId = Number(req.params.orderId);

    if (
      !Number.isInteger(storeId) ||
      storeId <= 0 ||
      !Number.isInteger(orderId) ||
      orderId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid store ID or order ID",
      });
    }

    const store = await storeService.getStoreById(storeId);

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    if (Number(store.owner_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const order = await orderService.getStoreOrderById(storeId, orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const payments = await orderService.getStoreOrderPayments(
      storeId,
      orderId
    );

    return res.status(200).json({
      success: true,
      data: payments,
    });
  } catch (error) {
    console.error("Get store order payments error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getStoreOrderDelivery = async (req, res) => {
  try {
    const storeId = Number(req.params.storeId);
    const orderId = Number(req.params.orderId);

    if (
      !Number.isInteger(storeId) ||
      storeId <= 0 ||
      !Number.isInteger(orderId) ||
      orderId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid store ID or order ID",
      });
    }

    const store = await storeService.getStoreById(storeId);

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    if (Number(store.owner_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const order = await orderService.getStoreOrderById(storeId, orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const delivery = await orderService.getStoreOrderDelivery(
      storeId,
      orderId
    );

    if (!delivery) {
      return res.status(404).json({
        success: false,
        message: "Delivery not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: delivery,
    });
  } catch (error) {
    console.error("Get store order delivery error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getStoreOrderDeliveryStatusHistory = async (req, res) => {
  try {
    const storeId = Number(req.params.storeId);
    const orderId = Number(req.params.orderId);

    if (
      !Number.isInteger(storeId) ||
      storeId <= 0 ||
      !Number.isInteger(orderId) ||
      orderId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid store ID or order ID",
      });
    }

    const store = await storeService.getStoreById(storeId);

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    if (Number(store.owner_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const order = await orderService.getStoreOrderById(storeId, orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const history =
      await orderService.getStoreOrderDeliveryStatusHistory(
        storeId,
        orderId
      );

    return res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    console.error(
      "Get store order delivery status history error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getStoreOrderRefunds = async (req, res) => {
  try {
    const storeId = Number(req.params.storeId);
    const orderId = Number(req.params.orderId);

    if (
      !Number.isInteger(storeId) ||
      storeId <= 0 ||
      !Number.isInteger(orderId) ||
      orderId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid store ID or order ID",
      });
    }

    const store = await storeService.getStoreById(storeId);

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    if (Number(store.owner_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const order = await orderService.getStoreOrderById(storeId, orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const refunds = await orderService.getStoreOrderRefunds(
      storeId,
      orderId
    );

    return res.status(200).json({
      success: true,
      data: refunds,
    });
  } catch (error) {
    console.error("Get store order refunds error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getStoreOrderPaymentById = async (req, res) => {
  try {
    const storeId = Number(req.params.storeId);
    const orderId = Number(req.params.orderId);
    const paymentId = Number(req.params.paymentId);

    if (
      !Number.isInteger(storeId) ||
      storeId <= 0 ||
      !Number.isInteger(orderId) ||
      orderId <= 0 ||
      !Number.isInteger(paymentId) ||
      paymentId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid store ID, order ID, or payment ID",
      });
    }

    const store = await storeService.getStoreById(storeId);

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    if (Number(store.owner_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const order = await orderService.getStoreOrderById(storeId, orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const payment = await orderService.getStoreOrderPaymentById(
      storeId,
      orderId,
      paymentId
    );

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: payment,
    });
  } catch (error) {
    console.error("Get store order payment by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getStoreOrderRefundById = async (req, res) => {
  try {
    const storeId = Number(req.params.storeId);
    const orderId = Number(req.params.orderId);
    const paymentId = Number(req.params.paymentId);
    const refundId = Number(req.params.refundId);

    if (
      !Number.isInteger(storeId) ||
      storeId <= 0 ||
      !Number.isInteger(orderId) ||
      orderId <= 0 ||
      !Number.isInteger(paymentId) ||
      paymentId <= 0 ||
      !Number.isInteger(refundId) ||
      refundId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid store ID, order ID, payment ID, or refund ID",
      });
    }

    const store = await storeService.getStoreById(storeId);

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    if (Number(store.owner_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const order = await orderService.getStoreOrderById(storeId, orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const refund = await orderService.getStoreOrderRefundById(
      storeId,
      orderId,
      paymentId,
      refundId
    );

    if (!refund) {
      return res.status(404).json({
        success: false,
        message: "Refund not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: refund,
    });
  } catch (error) {
    console.error("Get store order refund by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getStoreOrderDeliveryStatusHistoryById = async (req, res) => {
  try {
    const storeId = Number(req.params.storeId);
    const orderId = Number(req.params.orderId);
    const deliveryId = Number(req.params.deliveryId);
    const historyId = Number(req.params.historyId);

    if (
      !Number.isInteger(storeId) ||
      storeId <= 0 ||
      !Number.isInteger(orderId) ||
      orderId <= 0 ||
      !Number.isInteger(deliveryId) ||
      deliveryId <= 0 ||
      !Number.isInteger(historyId) ||
      historyId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid store ID, order ID, delivery ID, or history ID",
      });
    }

    const store = await storeService.getStoreById(storeId);

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    if (Number(store.owner_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const order = await orderService.getStoreOrderById(storeId, orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const history =
      await orderService.getStoreOrderDeliveryStatusHistoryById(
        storeId,
        orderId,
        deliveryId,
        historyId
      );

    if (!history) {
      return res.status(404).json({
        success: false,
        message: "Delivery status history not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    console.error(
      "Get store order delivery status history by ID error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getStoreOrderDeliveryById = async (req, res) => {
  try {
    const storeId = Number(req.params.storeId);
    const orderId = Number(req.params.orderId);
    const deliveryId = Number(req.params.deliveryId);

    if (
      !Number.isInteger(storeId) ||
      storeId <= 0 ||
      !Number.isInteger(orderId) ||
      orderId <= 0 ||
      !Number.isInteger(deliveryId) ||
      deliveryId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid store ID, order ID, or delivery ID",
      });
    }

    const store = await storeService.getStoreById(storeId);

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    if (Number(store.owner_id) !== Number(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const order = await orderService.getStoreOrderById(storeId, orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const delivery = await orderService.getStoreOrderDeliveryById(
      storeId,
      orderId,
      deliveryId
    );

    if (!delivery) {
      return res.status(404).json({
        success: false,
        message: "Delivery not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: delivery,
    });
  } catch (error) {
    console.error("Get store order delivery by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


module.exports = {
  createOrder,
  getOrdersByUserId,
  getOrderById,
  getOrderItemById,
  getOrderItemsByOrderId,
  getOrderStatusHistory,
  getOrderStatusHistoryById,
  cancelOrder,
  getOrdersByStoreId,
  getStoreOrderById,
  updateOrderStatus,
  getOrderPayments,
  createPayment,
  updatePayment,
  getDeliveryByOrderId,
  getDeliveryById,
  createDelivery,
  updateDeliveryStatus,
  getDeliveryStatusHistoryById,
  getRefundsByPaymentId,
  createRefund,
  getRefundById,
  getOrderRefunds,
  getDeliveryStatusHistory,
  createDeliveryStatusHistory,
  getPaymentById,
  getStoreOrderItems,
  getStoreOrderStatusHistory,
  getStoreOrderPayments,
  getStoreOrderDelivery,
  getStoreOrderDeliveryStatusHistory,
  getStoreOrderRefunds,
  getStoreOrderPaymentById,
  getStoreOrderRefundById,
  getStoreOrderDeliveryById,
  getStoreOrderDeliveryStatusHistoryById,
};
