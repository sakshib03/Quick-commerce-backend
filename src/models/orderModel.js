const pool = require("../config/db");

const createOrder = async (orderData, client = pool) => {
  const {
    orderNumber,
    userId,
    storeId,
    addressId,
    addressSnapshot,
    subtotal,
    offerDiscount = 0,
    couponDiscount = 0,
    deliveryFee = 0,
    tax = 0,
    totalAmount,
    status = "PENDING",
  } = orderData;

  const db = client || pool;
  const result = await db.query(
    `INSERT INTO orders (
      order_number,
      user_id,
      store_id,
      address_id,
      address_snapshot,
      subtotal,
      offer_discount,
      coupon_discount,
      delivery_fee,
      tax,
      total_amount,
      status
    )
    VALUES (
      $1, $2, $3, $4, $5, $6,
      $7, $8, $9, $10, $11, $12
    ) 
    RETURNING *`,
    [
      orderNumber,
      userId,
      storeId,
      addressId,
      typeof addressSnapshot === "string" ? addressSnapshot : JSON.stringify(addressSnapshot),
      subtotal,
      offerDiscount,
      couponDiscount,
      deliveryFee,
      tax,
      totalAmount,
      status,
    ]
  );

  return result.rows[0];
};

const createOrderItem = async (itemData, client = pool) => {
  const {
    orderId,
    variantId,
    productName,
    variantName,
    quantity,
    unitPrice,
    discount = 0,
    finalPrice,
  } = itemData;

  const db = client || pool;
  const result = await db.query(
    `INSERT INTO order_items (
      order_id,
      variant_id,
      product_name,
      variant_name,
      quantity,
      unit_price,
      discount,
      final_price
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING *`,
    [
      orderId,
      variantId,
      productName,
      variantName,
      quantity,
      unitPrice,
      discount,
      finalPrice,
    ]
  );

  return result.rows[0];
};

const getOrderByIdForUpdate = async (client, orderId) => {
  const result = await client.query(
    `SELECT *
     FROM orders
     WHERE id = $1
     FOR UPDATE`,
    [orderId]
  );

  return result.rows[0];
};

const getOrdersByUserId = async (userId) => {
  const result = await pool.query(
    `SELECT *
     FROM orders
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId]
  );

  return result.rows;
};

const getOrderById = async (orderId) => {
  const result = await pool.query(
    `SELECT *
     FROM orders
     WHERE id = $1`,
    [orderId]
  );

  return result.rows[0];
};

const getOrderItemById = async (itemId) => {
  const result = await pool.query(
    `SELECT * FROM order_items WHERE id=$1`,
    [itemId]
  );

  return result.rows[0];
};

const getOrderItemsByOrderId = async (orderId) => {
  const result = await pool.query(
    `SELECT *
     FROM order_items
     WHERE order_id = $1
     ORDER BY id`,
    [orderId]
  );

  return result.rows;
};

const getOrderStatusHistory = async (orderId) => {
  const result = await pool.query(
    `SELECT *
     FROM order_status_history
     WHERE order_id = $1
     ORDER BY created_at ASC`,
    [orderId]
  );

  return result.rows;
};

const cancelOrder = async (orderId, client = pool) => {
  const db = client || pool;
  const result = await db.query(
    `UPDATE orders
     SET status = 'CANCELLED',
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING *`,
    [orderId]
  );

  return result.rows[0];
};

const getOrdersByStoreId = async (storeId) => {
  const result = await pool.query(
    `SELECT *
     FROM orders
     WHERE store_id = $1
     ORDER BY created_at DESC`,
    [storeId]
  );

  return result.rows;
};

const getStoreOrderById = async (storeId, orderId) => {
  const result = await pool.query(
    `SELECT *
     FROM orders
     WHERE store_id = $1
       AND id = $2`,
    [storeId, orderId]
  );

  return result.rows[0];
};

const updateOrderStatus = async (storeId, orderId, status, client = pool) => {
  const db = client || pool;
  const result = await db.query(
    `UPDATE orders
     SET status = $1,
         updated_at = CURRENT_TIMESTAMP
     WHERE store_id = $2
       AND id = $3
     RETURNING *`,
    [status, storeId, orderId]
  );

  return result.rows[0];
};

const updateOrderStatusById = async (orderId, status, client = pool) => {
  const db = client || pool;
  const result = await db.query(
    `UPDATE orders
     SET status = $1,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $2
     RETURNING *`,
    [status, orderId]
  );

  return result.rows[0];
};

const createOrderStatusHistory = async (
  orderId,
  status,
  changedBy,
  note,
  client = pool
) => {
  const db = client || pool;
  const result = await db.query(
    `INSERT INTO order_status_history (
      order_id,
      status,
      changed_by,
      note
    )
    VALUES ($1, $2, $3, $4)
    RETURNING *`,
    [orderId, status, changedBy, note]
  );

  return result.rows[0];
};

const getOrderStatusHistoryById = async (historyId) => {
  const result = await pool.query(
    `SELECT * FROM order_status_history WHERE id=$1`,
    [historyId]
  );

  return result.rows[0];
};

const getOrderPayments = async (orderId) => {
  const result = await pool.query(
    `SELECT *
     FROM payments
     WHERE order_id = $1
     ORDER BY created_at DESC`,
    [orderId]
  );

  return result.rows;
};

const getPaymentById = async (paymentId) => {
  const result = await pool.query(
    `SELECT *
     FROM payments
     WHERE id = $1`,
    [paymentId]
  );

  return result.rows[0];
};

const createPayment = async (paymentData) => {
  const {
    orderId,
    gateway,
    gatewayTransactionId,
    paymentMethod,
    amount,
    status,
  } = paymentData;

  const result = await pool.query(
    `INSERT INTO payments (
      order_id,
      gateway,
      gateway_transaction_id,
      payment_method,
      amount,
      status
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *`,
    [
      orderId,
      gateway,
      gatewayTransactionId,
      paymentMethod,
      amount,
      status,
    ]
  );

  return result.rows[0];
};

const updatePayment = async (paymentId, paymentData) => {
  const {
    gatewayTransactionId,
    status,
  } = paymentData;

  const result = await pool.query(
    `UPDATE payments
     SET gateway_transaction_id = $1,
         status = $2,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $3
     RETURNING *`,
    [
      gatewayTransactionId,
      status,
      paymentId,
    ]
  );

  return result.rows[0];
};

const getDeliveryByOrderId = async (orderId) => {
  const result = await pool.query(
    `SELECT *
     FROM deliveries
     WHERE order_id = $1`,
    [orderId]
  );

  return result.rows[0];
};

const getDeliveryById = async (deliveryId) => {
  const result = await pool.query(
    `SELECT * FROM deliveries WHERE id=$1`,
    [deliveryId]
  );

  return result.rows[0];
};

const createDelivery = async (deliveryData) => {
  const {
    orderId,
    deliveryPartnerId,
    status,
  } = deliveryData;

  const result = await pool.query(
    `INSERT INTO deliveries (
      order_id,
      delivery_partner_id,
      status
    )
    VALUES ($1, $2, $3)
    RETURNING *`,
    [
      orderId,
      deliveryPartnerId,
      status,
    ]
  );

  return result.rows[0];
};

const updateDeliveryStatus = async (deliveryId, status) => {
  const result = await pool.query(
    `UPDATE deliveries
     SET status = $1,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $2
     RETURNING *`,
    [status, deliveryId]
  );

  return result.rows[0];
};

const getDeliveryStatusHistoryById = async (historyId) => {
  const result = await pool.query(
    `SELECT * FROM delivery_status_history WHERE id=$1`,
    [historyId]
  );

  return result.rows[0];
};

const getRefundsByPaymentId = async (paymentId) => {
  const result = await pool.query(
    `SELECT *
     FROM refunds
     WHERE payment_id = $1
     ORDER BY created_at DESC`,
    [paymentId]
  );

  return result.rows;
};

const createRefund = async (refundData) => {
  const {
    paymentId,
    amount,
    reason,
    status,
    gatewayRefundId,
  } = refundData;

  const result = await pool.query(
    `INSERT INTO refunds (
      payment_id,
      amount,
      reason,
      status,
      gateway_refund_id
    )
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *`,
    [
      paymentId,
      amount,
      reason,
      status,
      gatewayRefundId,
    ]
  );

  return result.rows[0];
};

const getDeliveryStatusHistory = async (deliveryId) => {
  const result = await pool.query(
    `SELECT *
     FROM delivery_status_history
     WHERE delivery_id = $1
     ORDER BY created_at ASC`,
    [deliveryId]
  );

  return result.rows;
};

const createDeliveryStatusHistory = async (
  deliveryId,
  status,
  changedBy,
  note
) => {
  const result = await pool.query(
    `INSERT INTO delivery_status_history (
      delivery_id,
      status,
      changed_by,
      note
    )
    VALUES ($1, $2, $3, $4)
    RETURNING *`,
    [deliveryId, status, changedBy, note]
  );

  return result.rows[0];
};

const updateDeliveryTimestamps = async (deliveryId, status) => {
  let timestampField = null;

  if (status === "PICKED_UP") {
    timestampField = "picked_up_at";
  } else if (status === "DELIVERED") {
    timestampField = "delivered_at";
  } else if (status === "ASSIGNED") {
    timestampField = "pickup_at";
  }

  if (!timestampField) {
    return null;
  }

  const result = await pool.query(
    `UPDATE deliveries
     SET ${timestampField} = CURRENT_TIMESTAMP,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING *`,
    [deliveryId]
  );

  return result.rows[0];
};

const getRefundById = async (refundId) => {
  const result = await pool.query(
    `SELECT * FROM refunds WHERE id=$1`,
    [refundId]
  );

  return result.rows[0];
};

const getOrderRefunds = async (orderId) => {
  const result = await pool.query(
    `SELECT r.*
     FROM refunds r
     INNER JOIN payments p
       ON p.id = r.payment_id
     WHERE p.order_id = $1
     ORDER BY r.created_at DESC`,
    [orderId]
  );

  return result.rows;
};

const getStoreOrderItems = async (storeId, orderId) => {
  const result = await pool.query(
    `SELECT oi.*
     FROM order_items oi
     INNER JOIN orders o ON o.id = oi.order_id
     WHERE o.store_id = $1 AND o.id = $2
     ORDER BY oi.id`,
    [storeId, orderId]
  );

  return result.rows;
};

const getStoreOrderStatusHistory = async (storeId, orderId) => {
  const result = await pool.query(
    `SELECT osh.*
     FROM order_status_history osh
     INNER JOIN orders o ON o.id = osh.order_id
     WHERE o.store_id = $1 AND o.id = $2
     ORDER BY osh.created_at ASC`,
    [storeId, orderId]
  );

  return result.rows;
};

const getStoreOrderPayments = async (storeId, orderId) => {
  const result = await pool.query(
    `SELECT p.*
     FROM payments p
     INNER JOIN orders o ON o.id = p.order_id
     WHERE o.store_id = $1 AND o.id = $2
     ORDER BY p.created_at DESC`,
    [storeId, orderId]
  );

  return result.rows;
};

const getStoreOrderDelivery = async (storeId, orderId) => {
  const result = await pool.query(
    `SELECT d.*
     FROM deliveries d
     INNER JOIN orders o ON o.id = d.order_id
     WHERE o.store_id = $1 AND o.id = $2`,
    [storeId, orderId]
  );

  return result.rows[0];
};

const getStoreOrderDeliveryStatusHistory = async (storeId, orderId) => {
  const result = await pool.query(
    `SELECT dsh.*
     FROM delivery_status_history dsh
     INNER JOIN deliveries d ON d.id = dsh.delivery_id
     INNER JOIN orders o ON o.id = d.order_id
     WHERE o.store_id = $1 AND o.id = $2
     ORDER BY dsh.created_at ASC`,
    [storeId, orderId]
  );

  return result.rows;
};

const getStoreOrderRefunds = async (storeId, orderId) => {
  const result = await pool.query(
    `SELECT r.*
     FROM refunds r
     INNER JOIN payments p ON p.id = r.payment_id
     INNER JOIN orders o ON o.id = p.order_id
     WHERE o.store_id = $1 AND o.id = $2
     ORDER BY r.created_at DESC`,
    [storeId, orderId]
  );

  return result.rows;
};

const getStoreOrderPaymentById = async (storeId, orderId, paymentId) => {
  const result = await pool.query(
    `SELECT p.*
     FROM payments p
     INNER JOIN orders o ON o.id = p.order_id
     WHERE o.store_id = $1
       AND o.id = $2
       AND p.id = $3`,
    [storeId, orderId, paymentId]
  );

  return result.rows[0];
};

const getStoreOrderRefundById = async (
  storeId,
  orderId,
  paymentId,
  refundId
) => {
  const result = await pool.query(
    `SELECT r.*
     FROM refunds r
     INNER JOIN payments p ON p.id = r.payment_id
     INNER JOIN orders o ON o.id = p.order_id
     WHERE o.store_id = $1
       AND o.id = $2
       AND p.id = $3
       AND r.id = $4`,
    [storeId, orderId, paymentId, refundId]
  );

  return result.rows[0];
};

const getStoreOrderDeliveryById = async (
  storeId,
  orderId,
  deliveryId
) => {
  const result = await pool.query(
    `SELECT d.*
     FROM deliveries d
     INNER JOIN orders o ON o.id = d.order_id
     WHERE o.store_id = $1
       AND o.id = $2
       AND d.id = $3`,
    [storeId, orderId, deliveryId]
  );

  return result.rows[0];
};

const getStoreOrderDeliveryStatusHistoryById = async (
  storeId,
  orderId,
  deliveryId,
  historyId
) => {
  const result = await pool.query(
    `SELECT dsh.*
     FROM delivery_status_history dsh
     INNER JOIN deliveries d ON d.id = dsh.delivery_id
     INNER JOIN orders o ON o.id = d.order_id
     WHERE o.store_id = $1
       AND o.id = $2
       AND d.id = $3
       AND dsh.id = $4`,
    [storeId, orderId, deliveryId, historyId]
  );

  return result.rows[0];
};




module.exports = {
  createOrder,
  createOrderItem,
  getOrderByIdForUpdate,
  updateOrderStatusById,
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
};
