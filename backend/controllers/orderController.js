import mongoose from 'mongoose';
import Cart from '../models/Cart.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { generateOrderNumber } from '../utils/helpers.js';
import { calculateOrderPricing, validatePromoCode } from '../utils/pricing.js';

const CANCELLABLE_STATUSES = ['Pending', 'Confirmed', 'Processing'];

const restoreStockItems = async (items) => {
  await Promise.all(
    items.map((item) =>
      Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: item.quantity, soldCount: -item.quantity },
      })
    )
  );
};

export const validatePromo = asyncHandler(async (req, res) => {
  const { code } = req.body;
  const cart = await Cart.findOne({ userId: req.user._id }).populate('items.productId');
  const activeItems = (cart?.items || []).filter(
    (item) => item.productId && item.productId.isActive
  );
  const subtotal = activeItems.reduce(
    (sum, item) => sum + item.productId.price * item.quantity,
    0
  );

  const result = validatePromoCode(code, subtotal);
  if (!result.valid) {
    throw new AppError(result.message, 400);
  }

  res.json({ success: true, ...result });
});

export const createOrder = asyncHandler(async (req, res) => {
  const {
    customerInfo,
    shippingAddress,
    paymentMethod,
    promoCode,
    idempotencyKey,
    items: requestedItems,
  } = req.body;

  // Idempotency guard: prevent duplicate orders from double-clicks or retries.
  if (idempotencyKey) {
    const existingOrder = await Order.findOne({
      idempotencyKey,
      userId: req.user._id,
    });
    if (existingOrder) {
      return res.json({
        success: true,
        duplicate: true,
        message: 'Your order has already been placed.',
        order: existingOrder,
      });
    }
  }

  // Determine items to purchase (explicit product IDs + quantities, or user's DB cart).
  let rawItems = [];
  if (requestedItems && requestedItems.length > 0) {
    rawItems = requestedItems;
  } else {
    const cart = await Cart.findOne({ userId: req.user._id });
    rawItems = (cart?.items || []).map((i) => ({
      productId: i.productId.toString(),
      quantity: i.quantity,
    }));
  }

  if (rawItems.length === 0) {
    throw new AppError('Your cart is empty. Add products before checking out.', 400);
  }

  // Merge duplicate productIds defensively.
  const mergedMap = new Map();
  for (const entry of rawItems) {
    const id = entry.productId.toString();
    mergedMap.set(id, (mergedMap.get(id) || 0) + entry.quantity);
  }
  const normalizedItems = Array.from(mergedMap.entries()).map(([productId, quantity]) => ({
    productId,
    quantity,
  }));

  // Fetch authoritative product records from MongoDB — never trust client prices.
  const products = await Product.find({
    _id: { $in: normalizedItems.map((i) => i.productId) },
    isActive: true,
  });
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  const orderItems = [];
  for (const entry of normalizedItems) {
    const product = productMap.get(entry.productId);
    if (!product) {
      throw new AppError('One or more items in your cart are no longer available.', 400);
    }
    if (entry.quantity > product.stock) {
      throw new AppError(
        `Insufficient stock for ${product.name}. Only ${product.stock} left.`,
        409
      );
    }
    orderItems.push({
      productId: product._id,
      name: product.name,
      slug: product.slug,
      image: product.images?.[0] || '',
      price: product.price,
      originalPrice: product.originalPrice,
      quantity: entry.quantity,
      subtotal: Math.round(product.price * entry.quantity * 100) / 100,
    });
  }

  // Atomically reserve/decrement stock; compensate on any race-condition failure.
  const decremented = [];
  try {
    for (const item of orderItems) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.productId, isActive: true, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity, soldCount: item.quantity } },
        { new: true }
      );
      if (!updated) {
        throw new AppError(
          `Sorry, ${item.name} just ran out of sufficient stock. Please adjust quantity.`,
          409
        );
      }
      decremented.push(item);
    }
  } catch (err) {
    if (decremented.length > 0) {
      await restoreStockItems(decremented);
    }
    throw err;
  }

  const pricing = calculateOrderPricing(orderItems, promoCode);
  const initialStatus = paymentMethod === 'DEMO_CARD' ? 'Confirmed' : 'Pending';
  const paymentStatus = paymentMethod === 'DEMO_CARD' ? 'paid' : 'pending';
  const estimatedDelivery = new Date();
  estimatedDelivery.setDate(estimatedDelivery.getDate() + 5);

  let order;
  try {
    order = await Order.create({
      orderNumber: generateOrderNumber(),
      userId: req.user._id,
      ...(idempotencyKey ? { idempotencyKey } : {}),
      customerInfo,
      items: orderItems.map(({ originalPrice: _orig, ...rest }) => rest),
      shippingAddress,
      promoCode: pricing.appliedPromo,
      subtotal: pricing.subtotal,
      shippingFee: pricing.shippingFee,
      discount: pricing.discount,
      totalAmount: pricing.totalAmount,
      paymentMethod,
      paymentStatus,
      orderStatus: initialStatus,
      statusHistory: [
        {
          status: initialStatus,
          note:
            paymentMethod === 'DEMO_CARD'
              ? 'Demo payment authorized (simulated — no real charge). Order confirmed.'
              : 'Order received with Cash on Delivery.',
          timestamp: new Date(),
        },
      ],
      estimatedDelivery,
    });
  } catch (err) {
    await restoreStockItems(decremented);
    if (err.code === 11000 && idempotencyKey) {
      const existingOrder = await Order.findOne({ idempotencyKey, userId: req.user._id });
      if (existingOrder) {
        return res.json({
          success: true,
          duplicate: true,
          message: 'Your order has already been placed.',
          order: existingOrder,
        });
      }
    }
    throw err;
  }

  // Clear DB cart ONLY after order is safely persisted.
  await Cart.findOneAndUpdate({ userId: req.user._id }, { $set: { items: [] } });

  res.status(201).json({
    success: true,
    message: 'Your order has been placed!',
    order,
  });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, orders });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid order ID.', 400);
  }

  const order = await Order.findById(id).lean();
  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  const isOwner = order.userId.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new AppError('You do not have permission to view this order.', 403);
  }

  res.json({ success: true, order });
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid order ID.', 400);
  }

  const order = await Order.findById(id);
  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  const isOwner = order.userId.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new AppError('You do not have permission to cancel this order.', 403);
  }

  if (!CANCELLABLE_STATUSES.includes(order.orderStatus)) {
    throw new AppError(
      `Orders with status "${order.orderStatus}" can no longer be cancelled.`,
      400
    );
  }

  await restoreStockItems(order.items);

  order.orderStatus = 'Cancelled';
  if (order.paymentStatus === 'paid') {
    order.paymentStatus = 'refunded';
  }
  order.cancelledAt = new Date();
  order.statusHistory.push({
    status: 'Cancelled',
    note: isAdmin ? 'Order cancelled by administrator.' : 'Order cancelled by customer.',
    timestamp: new Date(),
  });

  await order.save();

  res.json({
    success: true,
    message: 'Order cancelled and stock restored.',
    order,
  });
});
