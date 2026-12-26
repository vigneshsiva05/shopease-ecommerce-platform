import mongoose from 'mongoose';
import Review from '../models/Review.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { AppError, asyncHandler } from '../utils/AppError.js';

const recalculateProductRating = async (productId) => {
  const stats = await Review.aggregate([
    { $match: { productId: new mongoose.Types.ObjectId(productId) } },
    {
      $group: {
        _id: '$productId',
        avgRating: { $avg: '$rating' },
        reviewCount: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      rating: Math.round(stats[0].avgRating * 10) / 10,
      reviewCount: stats[0].reviewCount,
    });
  } else {
    await Product.findByIdAndUpdate(productId, {
      rating: 0,
      reviewCount: 0,
    });
  }
};

export const getProductReviews = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  if (!mongoose.isValidObjectId(productId)) {
    throw new AppError('Invalid product ID.', 400);
  }

  const [reviews, distributionAgg] = await Promise.all([
    Review.find({ productId })
      .populate('userId', 'name')
      .sort({ createdAt: -1 })
      .lean(),
    Review.aggregate([
      { $match: { productId: new mongoose.Types.ObjectId(productId) } },
      { $group: { _id: '$rating', count: { $sum: 1 } } },
    ]),
  ]);

  const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  for (const row of distributionAgg) {
    distribution[row._id] = row.count;
  }

  const total = reviews.length;
  const average =
    total > 0
      ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / total) * 10) / 10
      : 0;

  res.json({
    success: true,
    reviews,
    summary: { total, average, distribution },
  });
});

export const createReview = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  if (!mongoose.isValidObjectId(productId)) {
    throw new AppError('Invalid product ID.', 400);
  }

  const productExists = await Product.exists({ _id: productId, isActive: true });
  if (!productExists) {
    throw new AppError('Product not found.', 404);
  }

  const purchased = await Order.exists({
    userId: req.user._id,
    orderStatus: { $ne: 'Cancelled' },
    'items.productId': productId,
  });

  const review = await Review.findOneAndUpdate(
    { userId: req.user._id, productId },
    {
      rating: req.body.rating,
      title: req.body.title || '',
      comment: req.body.comment,
      verifiedPurchase: Boolean(purchased),
    },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );

  await recalculateProductRating(productId);
  const populated = await review.populate('userId', 'name');

  res.status(201).json({
    success: true,
    message: 'Thank you! Your review has been published.',
    review: populated,
  });
});
