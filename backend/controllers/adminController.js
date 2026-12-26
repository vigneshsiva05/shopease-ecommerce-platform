import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { escapeRegex } from '../utils/helpers.js';

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalProducts,
    activeProducts,
    totalCustomers,
    totalOrders,
    revenueAgg,
    statusBreakdown,
    recentOrders,
    lowStockProducts,
    monthlySalesAgg,
    categoryRevenueAgg,
  ] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ role: 'customer' }),
    Order.countDocuments(),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' }, avgOrder: { $avg: '$totalAmount' } } },
    ]),
    Order.aggregate([
      { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
    ]),
    Order.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .populate('userId', 'name email')
      .lean(),
    Product.find({ stock: { $lte: 10 }, isActive: true })
      .sort({ stock: 1 })
      .limit(6)
      .populate('category', 'name')
      .lean(),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'products',
          localField: 'items.productId',
          foreignField: '_id',
          as: 'product',
        },
      },
      { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'categories',
          localField: 'product.category',
          foreignField: '_id',
          as: 'category',
        },
      },
      { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: { $ifNull: ['$category.name', 'Other'] },
          revenue: { $sum: '$items.subtotal' },
          units: { $sum: '$items.quantity' },
        },
      },
      { $sort: { revenue: -1 } },
    ]),
  ]);

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const revenueSeries = monthlySalesAgg.map((row) => ({
    label: `${monthNames[row._id.month - 1]} ${String(row._id.year).slice(-2)}`,
    revenue: Math.round(row.revenue * 100) / 100,
    orders: row.orders,
  }));

  const categoryBreakdown = categoryRevenueAgg.map((row) => ({
    name: row._id,
    revenue: Math.round(row.revenue * 100) / 100,
    units: row.units,
  }));

  const statusCounts = statusBreakdown.reduce((acc, row) => {
    acc[row._id] = row.count;
    return acc;
  }, {});

  res.json({
    success: true,
    stats: {
      totalProducts,
      activeProducts,
      totalCustomers,
      totalOrders,
      totalRevenue: Math.round((revenueAgg[0]?.totalRevenue || 0) * 100) / 100,
      avgOrderValue: Math.round((revenueAgg[0]?.avgOrder || 0) * 100) / 100,
      statusCounts,
    },
    revenueSeries,
    categoryBreakdown,
    recentOrders,
    lowStockProducts,
  });
});

export const getAdminProducts = asyncHandler(async (req, res) => {
  const { search = '', category = '', status = 'all', page = '1', limit = '20' } = req.query;
  const filter = {};

  if (search && search.trim()) {
    const safeRegex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ name: safeRegex }, { brand: safeRegex }];
  }

  if (category && mongoose.isValidObjectId(category)) {
    filter.category = category;
  }

  if (status === 'active') filter.isActive = true;
  if (status === 'inactive') filter.isActive = false;
  if (status === 'low') filter.stock = { $lte: 10, $gt: 0 };
  if (status === 'out') filter.stock = 0;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [products, total, categories] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Product.countDocuments(filter),
    Category.find().sort({ name: 1 }).lean(),
  ]);

  res.json({
    success: true,
    products,
    categories,
    pagination: { total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) },
  });
});

export const getAllOrders = asyncHandler(async (req, res) => {
  const { status = 'all', search = '', page = '1', limit = '20' } = req.query;
  const filter = {};

  if (status && status !== 'all') {
    filter.orderStatus = status;
  }

  if (search && search.trim()) {
    const safeRegex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [
      { orderNumber: safeRegex },
      { 'customerInfo.name': safeRegex },
      { 'customerInfo.email': safeRegex },
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Order.countDocuments(filter),
  ]);

  res.json({
    success: true,
    orders,
    pagination: { total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) },
  });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid order ID.', 400);
  }

  const { orderStatus, note } = req.body;
  const order = await Order.findById(id);
  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  const previousStatus = order.orderStatus;
  if (previousStatus === 'Cancelled' && orderStatus !== 'Cancelled') {
    throw new AppError('Cancelled orders cannot be reopened.', 400);
  }

  // Restore stock if admin transitions a non-cancelled order to Cancelled.
  if (orderStatus === 'Cancelled' && previousStatus !== 'Cancelled') {
    await Promise.all(
      order.items.map((item) =>
        Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: item.quantity, soldCount: -item.quantity },
        })
      )
    );
    order.cancelledAt = new Date();
    if (order.paymentStatus === 'paid') {
      order.paymentStatus = 'refunded';
    }
  }

  if (orderStatus === 'Delivered' && order.paymentMethod === 'COD') {
    order.paymentStatus = 'paid';
  }

  order.orderStatus = orderStatus;
  order.statusHistory.push({
    status: orderStatus,
    note: note || `Status updated from ${previousStatus} to ${orderStatus}.`,
    timestamp: new Date(),
  });

  await order.save();

  res.json({
    success: true,
    message: `Order status updated to ${orderStatus}.`,
    order,
  });
});

export const getAllUsers = asyncHandler(async (req, res) => {
  const { search = '' } = req.query;
  const match = { role: 'customer' };

  if (search && search.trim()) {
    const safeRegex = new RegExp(escapeRegex(search.trim()), 'i');
    match.$or = [{ name: safeRegex }, { email: safeRegex }];
  }

  const users = await User.find(match).select('-password').sort({ createdAt: -1 }).lean();
  const userIds = users.map((u) => u._id);

  const orderAgg = await Order.aggregate([
    { $match: { userId: { $in: userIds } } },
    {
      $group: {
        _id: '$userId',
        orderCount: { $sum: 1 },
        totalSpent: {
          $sum: {
            $cond: [{ $ne: ['$orderStatus', 'Cancelled'] }, '$totalAmount', 0],
          },
        },
        lastOrderAt: { $max: '$createdAt' },
      },
    },
  ]);

  const statsMap = new Map(orderAgg.map((r) => [r._id.toString(), r]));
  const enriched = users.map((u) => {
    const stats = statsMap.get(u._id.toString());
    return {
      ...u,
      orderCount: stats?.orderCount || 0,
      totalSpent: Math.round((stats?.totalSpent || 0) * 100) / 100,
      lastOrderAt: stats?.lastOrderAt || null,
    };
  });

  res.json({ success: true, users: enriched });
});

export const getUserOrders = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid user ID.', 400);
  }

  const user = await User.findById(id).select('-password').lean();
  if (!user) {
    throw new AppError('Customer not found.', 404);
  }

  const orders = await Order.find({ userId: id }).sort({ createdAt: -1 }).lean();
  res.json({ success: true, user, orders });
});
