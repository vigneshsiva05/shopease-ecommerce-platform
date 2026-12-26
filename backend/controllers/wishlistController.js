import mongoose from 'mongoose';
import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';
import { AppError, asyncHandler } from '../utils/AppError.js';

const loadWishlist = async (userId) => {
  const wishlist = await Wishlist.findOne({ userId }).populate({
    path: 'products',
    match: { isActive: true },
    populate: { path: 'category', select: 'name slug' },
  });
  return wishlist ? wishlist.products : [];
};

export const getWishlist = asyncHandler(async (req, res) => {
  const products = await loadWishlist(req.user._id);
  res.json({ success: true, products });
});

export const addToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  if (!mongoose.isValidObjectId(productId)) {
    throw new AppError('Invalid product ID.', 400);
  }

  const exists = await Product.exists({ _id: productId, isActive: true });
  if (!exists) {
    throw new AppError('Product not found.', 404);
  }

  await Wishlist.findOneAndUpdate(
    { userId: req.user._id },
    { $addToSet: { products: productId } },
    { upsert: true, new: true }
  );

  const products = await loadWishlist(req.user._id);
  res.json({
    success: true,
    message: 'Saved to your wishlist.',
    products,
  });
});

export const removeFromWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  if (!mongoose.isValidObjectId(productId)) {
    throw new AppError('Invalid product ID.', 400);
  }

  await Wishlist.findOneAndUpdate(
    { userId: req.user._id },
    { $pull: { products: productId } }
  );

  const products = await loadWishlist(req.user._id);
  res.json({
    success: true,
    message: 'Removed from your wishlist.',
    products,
  });
});
