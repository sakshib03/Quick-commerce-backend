const pool = require("../config/db");
const orderModel = require("../models/orderModel");
const storeModel = require("../models/storeModel");
const addressModel = require("../models/addressModel");
const serviceabilityModel = require("../models/serviceabilityModel");
const cartModel = require("../models/cartModel");
const cartItemModel = require("../models/cartItemModel");
const inventoryModel = require("../models/inventoryModel");
const inventoryHistoryModel = require("../models/inventoryHistoryModel");

const validStatusTransitions = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY_FOR_PICKUP", "CANCELLED"],
  READY_FOR_PICKUP: ["OUT_FOR_DELIVERY"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

const generateOrderNumber = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  const randomNumber = Math.floor(100000 + Math.random() * 900000);

  return `ORD-${year}${month}${day}-${randomNumber}`;
};

const createOrder = async (orderData) => {
  const {
    userId,
    storeId,
    addressId,
    offerDiscount = 0,
    couponDiscount = 0,
    deliveryFee = 0,
    tax = 0,
  } = orderData;

  // 1. Verify store exists and is ACTIVE
  const store = await storeModel.getStoreById(storeId);
  if (!store) {
    const error = new Error("Store not found");
    error.statusCode = 404;
    throw error;
  }
  if (store.status !== "ACTIVE") {
    const error = new Error("Store is currently inactive");
    error.statusCode = 400;
    throw error;
  }

  // 2. Verify address exists and belongs to logged-in customer
  const address = await addressModel.getAddressById(addressId, userId);
  if (!address) {
    const error = new Error("Address not found or does not belong to customer");
    error.statusCode = 404;
    throw error;
  }

  // 3. Verify address serviceability
  const serviceability = await serviceabilityModel.getServiceabilityByPincode(
    address.pincode
  );
  if (!serviceability || !serviceability.is_serviceable) {
    const error = new Error("Delivery address pincode is not serviceable");
    error.statusCode = 400;
    throw error;
  }

  // 4. Get customer's cart for that store
  const cart = await cartModel.getCartByUserAndStore(userId, storeId);
  if (!cart) {
    const error = new Error("Cart not found for this store");
    error.statusCode = 400;
    throw error;
  }

  // 5. Fetch all cart items
  const cartItems = await cartItemModel.getCartItemsByCartId(cart.id);
  if (!cartItems || cartItems.length === 0) {
    const error = new Error("Cart is empty");
    error.statusCode = 400;
    throw error;
  }

  // 6. Start transaction
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const preparedItems = [];
    let subtotal = 0;

    for (const item of cartItems) {
      // Fetch product variant + product details
      const itemDetailsResult = await client.query(
        `SELECT pv.id AS variant_id, pv.product_id, pv.name AS variant_name, pv.price, pv.status AS variant_status,
                p.name AS product_name, p.status AS product_status
         FROM product_variants pv
         JOIN products p ON p.id = pv.product_id
         WHERE pv.id = $1`,
        [item.variant_id]
      );

      if (itemDetailsResult.rows.length === 0) {
        const error = new Error(`Product variant ID ${item.variant_id} not found`);
        error.statusCode = 404;
        throw error;
      }

      const details = itemDetailsResult.rows[0];

      if (details.product_status !== "ACTIVE" || details.variant_status !== "ACTIVE") {
        const error = new Error(`Product variant ${details.product_name} (${details.variant_name}) is inactive`);
        error.statusCode = 400;
        throw error;
      }

      // Lock inventory row using SELECT ... FOR UPDATE
      const invResult = await client.query(
        `SELECT * FROM inventory
         WHERE store_id = $1 AND variant_id = $2
         FOR UPDATE`,
        [storeId, item.variant_id]
      );

      if (invResult.rows.length === 0) {
        const error = new Error(`Inventory not found for ${details.product_name} (${details.variant_name})`);
        error.statusCode = 400;
        throw error;
      }

      const inv = invResult.rows[0];

      if (inv.status !== "ACTIVE") {
        const error = new Error(`Inventory for ${details.product_name} is inactive`);
        error.statusCode = 400;
        throw error;
      }

      if (Number(inv.available_quantity) < Number(item.quantity)) {
        const error = new Error(`Insufficient stock for ${details.product_name} (${details.variant_name}). Available: ${inv.available_quantity}, Requested: ${item.quantity}`);
        error.statusCode = 400;
        throw error;
      }

      const unitPrice = Number(details.price);
      const discountPerItem = 0;
      const finalPrice = (unitPrice - discountPerItem) * item.quantity;

      subtotal += finalPrice;

      preparedItems.push({
        item,
        details,
        inv,
        unitPrice,
        discountPerItem,
        finalPrice,
      });
    }

    const calcOfferDiscount = Number(offerDiscount) || 0;
    let calcCouponDiscount = Number(couponDiscount) || 0;
    let validatedCoupon = null;

    if (orderData.couponCode) {
      const couponService = require("./couponService");
      validatedCoupon = await couponService.validateCoupon({
        code: orderData.couponCode,
        orderAmount: subtotal,
        userId,
      });

      calcCouponDiscount = validatedCoupon.discountAmount;
    }

    const calcDeliveryFee = Number(deliveryFee) || 0;
    const calcTax = Number(tax) || 0;

    const totalAmount =
      subtotal - calcOfferDiscount - calcCouponDiscount + calcDeliveryFee + calcTax;

    if (totalAmount < 0) {
      const error = new Error("Invalid order total amount");
      error.statusCode = 400;
      throw error;
    }

    const orderNumber = generateOrderNumber();

    // Insert order
    const createdOrder = await orderModel.createOrder(
      {
        orderNumber,
        userId,
        storeId,
        addressId,
        addressSnapshot: address,
        subtotal,
        offerDiscount: calcOfferDiscount,
        couponDiscount: calcCouponDiscount,
        deliveryFee: calcDeliveryFee,
        tax: calcTax,
        totalAmount,
        status: "PENDING",
      },
      client
    );

    if (validatedCoupon) {
      const couponUsageModel = require("../models/couponUsageModel");
      const couponModel = require("../models/couponModel");

      await couponUsageModel.recordCouponUsage(
        {
          couponId: validatedCoupon.coupon.id,
          userId,
          orderId: createdOrder.id,
          discountAmount: calcCouponDiscount,
        },
        client
      );

      await couponModel.incrementCouponUsage(validatedCoupon.coupon.id, client);
    }

    // Insert order items & reserve inventory
    for (const prep of preparedItems) {
      await orderModel.createOrderItem(
        {
          orderId: createdOrder.id,
          variantId: prep.details.variant_id,
          productName: prep.details.product_name,
          variantName: prep.details.variant_name,
          quantity: prep.item.quantity,
          unitPrice: prep.unitPrice,
          discount: prep.discountPerItem,
          finalPrice: prep.finalPrice,
        },
        client
      );

      const updatedInv = await inventoryModel.reserveInventory(
        client,
        prep.inv.id,
        prep.item.quantity
      );

      await inventoryHistoryModel.createReservationHistory(client, {
        inventory_id: prep.inv.id,
        change_type: "RESERVE",
        quantity_change: prep.item.quantity,
        quantity_after: updatedInv ? updatedInv.available_quantity : prep.inv.available_quantity - prep.item.quantity,
        reference_type: "ORDER",
        reference_id: createdOrder.id,
        note: `Inventory reserved for order ${createdOrder.order_number}`,
        created_by: userId,
      });
    }

    // Initial order status history
    await orderModel.createOrderStatusHistory(
      createdOrder.id,
      "PENDING",
      userId,
      "Order placed successfully",
      client
    );

    // Clear cart items
    await cartItemModel.deleteCartItemsByCartId(cart.id, client);

    await client.query("COMMIT");

    return createdOrder;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const getOrdersByUserId = async (userId) => {
  return await orderModel.getOrdersByUserId(userId);
};

const getOrderById = async (orderId) => {
  return await orderModel.getOrderById(orderId);
};

const getOrderItemById = async (itemId) => {
  return await orderModel.getOrderItemById(itemId);
};

const getOrderItemsByOrderId = async (orderId) => {
  return await orderModel.getOrderItemsByOrderId(orderId);
};

const getOrderStatusHistory = async (orderId) => {
  return await orderModel.getOrderStatusHistory(orderId);
};

const cancelOrder = async (orderId, userId, note = "Order cancelled by customer") => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const order = await orderModel.getOrderByIdForUpdate(client, orderId);

    if (!order) {
      const error = new Error("Order not found");
      error.statusCode = 404;
      throw error;
    }

    if (Number(order.user_id) !== Number(userId)) {
      const error = new Error("Access denied");
      error.statusCode = 403;
      throw error;
    }

    if (order.status !== "PENDING" && order.status !== "CONFIRMED") {
      const error = new Error("Only pending or confirmed orders can be cancelled");
      error.statusCode = 400;
      throw error;
    }

    const items = await orderModel.getOrderItemsByOrderId(orderId);

    for (const item of items) {
      if (item.variant_id) {
        const invResult = await client.query(
          `SELECT * FROM inventory
           WHERE store_id = $1 AND variant_id = $2
           FOR UPDATE`,
          [order.store_id, item.variant_id]
        );

        if (invResult.rows.length > 0) {
          const inv = invResult.rows[0];
          const updatedInv = await inventoryModel.releaseInventory(
            client,
            inv.id,
            item.quantity
          );

          await inventoryHistoryModel.createReleaseHistory(client, {
            inventory_id: inv.id,
            change_type: "RELEASE",
            quantity_change: item.quantity,
            quantity_after: updatedInv ? updatedInv.available_quantity : inv.available_quantity + item.quantity,
            reference_type: "ORDER_CANCEL",
            reference_id: orderId,
            note: `Inventory released for cancelled order ${order.order_number}`,
            created_by: userId,
          });
        }
      }
    }

    const cancelledOrder = await orderModel.cancelOrder(orderId, client);

    await orderModel.createOrderStatusHistory(
      orderId,
      "CANCELLED",
      userId,
      note,
      client
    );

    await client.query("COMMIT");

    return cancelledOrder;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const getOrdersByStoreId = async (storeId) => {
  return await orderModel.getOrdersByStoreId(storeId);
};

const getStoreOrderById = async (storeId, orderId) => {
  return await orderModel.getStoreOrderById(storeId, orderId);
};

const updateOrderStatus = async (storeId, orderId, newStatus, changedBy, note) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const order = await orderModel.getOrderByIdForUpdate(client, orderId);

    if (!order) {
      const error = new Error("Order not found");
      error.statusCode = 404;
      throw error;
    }

    if (Number(order.store_id) !== Number(storeId)) {
      const error = new Error("Order does not belong to this store");
      error.statusCode = 403;
      throw error;
    }

    const currentStatus = order.status;
    const allowed = validStatusTransitions[currentStatus] || [];

    if (!allowed.includes(newStatus)) {
      const error = new Error(
        `Invalid status transition from ${currentStatus} to ${newStatus}`
      );
      error.statusCode = 400;
      throw error;
    }

    const items = await orderModel.getOrderItemsByOrderId(orderId);

    if (newStatus === "CANCELLED") {
      for (const item of items) {
        if (item.variant_id) {
          const invResult = await client.query(
            `SELECT * FROM inventory
             WHERE store_id = $1 AND variant_id = $2
             FOR UPDATE`,
            [storeId, item.variant_id]
          );

          if (invResult.rows.length > 0) {
            const inv = invResult.rows[0];
            const updatedInv = await inventoryModel.releaseInventory(
              client,
              inv.id,
              item.quantity
            );

            await inventoryHistoryModel.createReleaseHistory(client, {
              inventory_id: inv.id,
              change_type: "RELEASE",
              quantity_change: item.quantity,
              quantity_after: updatedInv ? updatedInv.available_quantity : inv.available_quantity + item.quantity,
              reference_type: "ORDER_CANCEL",
              reference_id: orderId,
              note: `Inventory released for store cancelled order ${order.order_number}`,
              created_by: changedBy,
            });
          }
        }
      }
    } else if (newStatus === "DELIVERED") {
      for (const item of items) {
        if (item.variant_id) {
          const invResult = await client.query(
            `SELECT * FROM inventory
             WHERE store_id = $1 AND variant_id = $2
             FOR UPDATE`,
            [storeId, item.variant_id]
          );

          if (invResult.rows.length > 0) {
            const inv = invResult.rows[0];
            const updatedInv = await inventoryModel.fulfillInventory(
              client,
              inv.id,
              item.quantity
            );

            await inventoryHistoryModel.createInventoryHistory(client, {
              inventory_id: inv.id,
              change_type: "DELIVER",
              quantity_change: -item.quantity,
              quantity_after: updatedInv ? updatedInv.quantity : inv.quantity - item.quantity,
              reference_type: "ORDER_DELIVERED",
              reference_id: orderId,
              note: `Inventory fulfilled for delivered order ${order.order_number}`,
              created_by: changedBy,
            });
          }
        }
      }
    }

    const updatedOrder = await orderModel.updateOrderStatus(
      storeId,
      orderId,
      newStatus,
      client
    );

    await orderModel.createOrderStatusHistory(
      orderId,
      newStatus,
      changedBy,
      note || `Order status changed to ${newStatus}`,
      client
    );

    await client.query("COMMIT");

    return updatedOrder;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const createOrderStatusHistory = async (orderId, status, changedBy, note) => {
  return await orderModel.createOrderStatusHistory(
    orderId,
    status,
    changedBy,
    note
  );
};

const getOrderStatusHistoryById = async (historyId) => {
  return await orderModel.getOrderStatusHistoryById(historyId);
};

const getOrderPayments = async (orderId) => {
  return await orderModel.getOrderPayments(orderId);
};

const getPaymentById = async (paymentId) => {
  return await orderModel.getPaymentById(paymentId);
};

const createPayment = async (paymentData) => {
  return await orderModel.createPayment(paymentData);
};

const updatePayment = async (paymentId, paymentData) => {
  return await orderModel.updatePayment(paymentId, paymentData);
};

const getDeliveryByOrderId = async (orderId) => {
  return await orderModel.getDeliveryByOrderId(orderId);
};

const getDeliveryById = async (deliveryId) => {
  return await orderModel.getDeliveryById(deliveryId);
};

const createDelivery = async (deliveryData) => {
  return await orderModel.createDelivery(deliveryData);
};

const updateDeliveryStatus = async (deliveryId, status) => {
  return await orderModel.updateDeliveryStatus(deliveryId, status);
};

const getRefundsByPaymentId = async (paymentId) => {
  return await orderModel.getRefundsByPaymentId(paymentId);
};

const createRefund = async (refundData) => {
  return await orderModel.createRefund(refundData);
};

const getDeliveryStatusHistory = async (deliveryId) => {
  return await orderModel.getDeliveryStatusHistory(deliveryId);
};

const createDeliveryStatusHistory = async (
  deliveryId,
  status,
  changedBy,
  note
) => {
  return await orderModel.createDeliveryStatusHistory(
    deliveryId,
    status,
    changedBy,
    note
  );
};

const updateDeliveryTimestamps = async (deliveryId, status) => {
  return await orderModel.updateDeliveryTimestamps(deliveryId, status);
};

const getDeliveryStatusHistoryById = async (historyId) => {
  return await orderModel.getDeliveryStatusHistoryById(historyId);
};

const getRefundById = async (refundId) => {
  return await orderModel.getRefundById(refundId);
};

const getOrderRefunds = async (orderId) => {
  return await orderModel.getOrderRefunds(orderId);
};

const getStoreOrderItems = async (storeId, orderId) => {
  return await orderModel.getStoreOrderItems(storeId, orderId);
};

const getStoreOrderStatusHistory = async (storeId, orderId) => {
  return await orderModel.getStoreOrderStatusHistory(storeId, orderId);
};

const getStoreOrderPayments = async (storeId, orderId) => {
  return await orderModel.getStoreOrderPayments(storeId, orderId);
};

const getStoreOrderDelivery = async (storeId, orderId) => {
  return await orderModel.getStoreOrderDelivery(storeId, orderId);
};

const getStoreOrderDeliveryStatusHistory = async (storeId, orderId) => {
  return await orderModel.getStoreOrderDeliveryStatusHistory(
    storeId,
    orderId
  );
};

const getStoreOrderRefunds = async (storeId, orderId) => {
  return await orderModel.getStoreOrderRefunds(storeId, orderId);
};

const getStoreOrderPaymentById = async (storeId, orderId, paymentId) => {
  return await orderModel.getStoreOrderPaymentById(
    storeId,
    orderId,
    paymentId
  );
};

const getStoreOrderRefundById = async (
  storeId,
  orderId,
  paymentId,
  refundId
) => {
  return await orderModel.getStoreOrderRefundById(
    storeId,
    orderId,
    paymentId,
    refundId
  );
};

const getStoreOrderDeliveryById = async (
  storeId,
  orderId,
  deliveryId
) => {
  return await orderModel.getStoreOrderDeliveryById(
    storeId,
    orderId,
    deliveryId
  );
};

const getStoreOrderDeliveryStatusHistoryById = async (
  storeId,
  orderId,
  deliveryId,
  historyId
) => {
  return await orderModel.getStoreOrderDeliveryStatusHistoryById(
    storeId,
    orderId,
    deliveryId,
    historyId
  );
};

module.exports = {
  createOrder,
  getOrdersByUserId,
  getOrderById,
  getOrderItemById,
  getOrderItemsByOrderId,
  getOrderStatusHistory,
  cancelOrder,
  getOrdersByStoreId,
  getStoreOrderById,
  updateOrderStatus,
  createOrderStatusHistory,
  getOrderStatusHistoryById,
  getOrderPayments,
  getPaymentById,
  createPayment,
  updatePayment,
  getDeliveryByOrderId,
  getDeliveryById,
  createDelivery,
  updateDeliveryStatus,
  getDeliveryStatusHistoryById,
  getRefundsByPaymentId,
  createRefund,
  getDeliveryStatusHistory,
  createDeliveryStatusHistory,
  updateDeliveryTimestamps,
  getOrderRefunds,
  getRefundById,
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
  generateOrderNumber,
};
