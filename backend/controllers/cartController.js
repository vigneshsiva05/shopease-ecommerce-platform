import mongoose from 'mongoose';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { calculateOrderPricing } from '../utils/pricing.js';

const formatPopulatedCart = (cart) => {
  if (!cart) {
    return { items: [], pricing: calculateOrderPricing([]) };
  }

  const validItems = [];
  for (const item of cart.items || []) {
    const product = item.productId;
    if (!product || !product.isActive) continue;
    const clampedQty = product.stock > 0 ? Math.min(item.quantity, product.stock) : 0;
    if (clampedQty <= 0) continue;

    validItems.push({
      productId: product._id,
      name: product.name,
      slug: product.slug,
      brand: product.brand,
      category: product.category?.name || '',
      image: product.images?.[0] || '',
      price: product.price,
      originalPrice: product.originalPrice,
      stock: product.stock,
      quantity: clampedQty,
      subtotal: Math.round(product.price * clampedQty * 100) / 100,
    });
  }

  return {
    items: validItems,
    pricing: calculateOrderPricing(validItems),
  };
};

const loadAndFormatCart = async (userId) => {
  const cart = await Cart.findOne({ userId }).populate({
    path: 'items.productId',
    populate: { path: 'category', select: 'name slug' },
  });
  return formatPopulatedCart(cart);
};

export const getCart = asyncHandler(async (req, res) => {
  const cartData = await loadAndFormatCart(req.user._id);
  res.json({ success: true, ...cartData });
});

export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;

  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) {
    throw new AppError('Product not found or unavailable.', 404);
  }
  if (product.stock < 1) {
    throw new AppError('This product is currently out of stock.', 400);
  }

  let cart = await Cart.findOne({ userId: req.user._id });
  if (!cart) {
    const finalQty = Math.min(quantity, product.stock);
    cart = await Cart.create({
      userId: req.user._id,
      items: [{ productId, quantity: finalQty }],
    });
  } else {
    const existingIndex = cart.items.findIndex(
      (item) => item.productId.toString() === productId
    );
    if (existingIndex > -1) {
      const nextQty = cart.items[existingIndex].quantity + quantity;
      if (nextQty > product.stock) {
        throw new AppError(
          `Only ${product.stock} unit(s) available in stock for ${product.name}.`,
          400
        );
      }
      cart.items[existingIndex].quantity = nextQty;
    } else {
      if (quantity > product.stock) {
        throw new AppError(
          `Only ${product.stock} unit(s) available in stock for ${product.name}.`,
          400
        );
      }
      cart.items.push({ productId, quantity });
    }
    await cart.save();
  }

  const cartData = await loadAndFormatCart(req.user._id);
  res.json({
    success: true,
    message: `${product.name} added to your cart.`,
    ...cartData,
  });
});

export const syncCart = asyncHandler(async (req, res) => {
  const incoming = req.body.items || [];
  let cart = await Cart.findOne({ userId: req.user._id });
  if (!cart) {
    cart = new Cart({ userId: req.user._id, items: [] });
  }

  const productIds = incoming.map((i) => i.productId);
  const products = await Product.find({
    _id: { $in: productIds },
    isActive: true,
    stock: { $gt: 0 },
  }).select('_id stock');

  const stockMap = new Map(products.map((p) => [p._id.toString(), p.stock]));

  for (const item of incoming) {
    const availableStock = stockMap.get(item.productId);
    if (!availableStock) continue;
    const idx = cart.items.findIndex((i) => i.productId.toString() === item.productId);
    if (idx > -1) {
      cart.items[idx].quantity = Math.min(
        availableStock,
        Math.max(cart.items[idx].quantity, item.quantity)
      );
    } else {
      cart.items.push({
        productId: item.productId,
        quantity: Math.min(availableStock, item.quantity),
      });
    }
  }

  await cart.save();
  const cartData = await loadAndFormatCart(req.user._id);
  res.json({ success: true, ...cartData });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  if (!mongoose.isValidObjectId(productId)) {
    throw new AppError('Invalid product ID.', 400);
  }
  const { quantity } = req.body;

  const cart = await Cart.findOne({ userId: req.user._id });
  if (!cart) {
    throw new AppError('Cart not found.', 404);
  }

  const idx = cart.items.findIndex((item) => item.productId.toString() === productId);
  if (idx === -1) {
    throw new AppError('Item not found in cart.', 404);
  }

  if (quantity === 0) {
    cart.items.splice(idx, 1);
  } else {
    const product = await Product.findOne({ _id: productId, isActive: true });
    if (!product) {
      cart.items.splice(idx, 1);
    } else if (quantity > product.stock) {
      throw new AppError(
        `Only ${product.stock} unit(s) available in stock for ${product.name}.`,
        400
      );
    } else {
      cart.items[idx].quantity = quantity;
    }
  }

  await cart.save();
  const cartData = await loadAndFormatCart(req.user._id);
  res.json({ success: true, ...cartData });
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  if (!mongoose.isValidObjectId(productId)) {
    throw new AppError('Invalid product ID.', 400);
  }

  const cart = await Cart.findOne({ userId: req.user._id });
  if (cart) {
    cart.items = cart.items.filter((item) => item.productId.toString() !== productId);
    await cart.save();
  }

  const cartData = await loadAndFormatCart(req.user._id);
  res.json({ success: true, message: 'Item removed from cart.', ...cartData });
});

export const clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate({ userId: req.user._id }, { $set: { items: [] } });
  res.json({
    success: true,
    message: 'Cart cleared.',
    items: [],
    pricing: calculateOrderPricing([]),
  });
});
