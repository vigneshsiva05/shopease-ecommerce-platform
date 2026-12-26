import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { createSlug, escapeRegex } from '../utils/helpers.js';

const SORT_MAP = {
  price_asc: { price: 1, createdAt: -1 },
  price_desc: { price: -1, createdAt: -1 },
  newest: { createdAt: -1 },
  popularity: { soldCount: -1, reviewCount: -1 },
  rating: { rating: -1, reviewCount: -1 },
};

export const getProducts = asyncHandler(async (req, res) => {
  const {
    search = '',
    category = '',
    minPrice,
    maxPrice,
    rating,
    inStock,
    discount,
    featured,
    newArrival,
    sort = 'popularity',
    page = '1',
    limit = '12',
  } = req.query;

  const filter = { isActive: true };

  if (search && typeof search === 'string' && search.trim()) {
    const safeRegex = new RegExp(escapeRegex(search.trim()), 'i');
    const matchingCategories = await Category.find({ name: safeRegex, isActive: true }).select('_id');
    const categoryIds = matchingCategories.map((c) => c._id);
    filter.$or = [
      { name: safeRegex },
      { brand: safeRegex },
      { shortDescription: safeRegex },
      { description: safeRegex },
      { tags: safeRegex },
      ...(categoryIds.length ? [{ category: { $in: categoryIds } }] : []),
    ];
  }

  if (category && typeof category === 'string' && category.trim()) {
    const raw = category.trim();
    if (mongoose.isValidObjectId(raw)) {
      filter.category = raw;
    } else {
      const catDoc = await Category.findOne({ slug: raw.toLowerCase(), isActive: true }).select('_id');
      if (!catDoc) {
        return res.json({
          success: true,
          products: [],
          pagination: { total: 0, page: 1, pages: 0, limit: Number(limit) || 12 },
        });
      }
      filter.category = catDoc._id;
    }
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined && minPrice !== '' && !Number.isNaN(Number(minPrice))) {
      filter.price.$gte = Math.max(0, Number(minPrice));
    }
    if (maxPrice !== undefined && maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
      filter.price.$lte = Math.max(0, Number(maxPrice));
    }
    if (Object.keys(filter.price).length === 0) delete filter.price;
  }

  if (rating !== undefined && rating !== '' && !Number.isNaN(Number(rating))) {
    filter.rating = { $gte: Math.min(5, Math.max(0, Number(rating))) };
  }

  if (inStock === 'true') {
    filter.stock = { $gt: 0 };
  }

  if (discount === 'true') {
    filter.$expr = {
      $and: [
        { $ne: ['$originalPrice', null] },
        { $gt: ['$originalPrice', '$price'] },
      ],
    };
  }

  if (featured === 'true') filter.featured = true;
  if (newArrival === 'true') filter.isNewArrival = true;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(60, Math.max(1, parseInt(limit, 10) || 12));
  const skip = (pageNum - 1) * limitNum;
  const sortOption = SORT_MAP[sort] || SORT_MAP.popularity;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    products,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
});

export const getProductSuggestions = asyncHandler(async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (q.length < 2) {
    return res.json({ success: true, products: [], categories: [] });
  }

  const safeRegex = new RegExp(escapeRegex(q), 'i');

  const [products, categories] = await Promise.all([
    Product.find({
      isActive: true,
      $or: [{ name: safeRegex }, { brand: safeRegex }, { tags: safeRegex }],
    })
      .select('name slug price originalPrice images category')
      .populate('category', 'name slug')
      .limit(6)
      .lean(),
    Category.find({ isActive: true, name: safeRegex })
      .select('name slug image')
      .limit(3)
      .lean(),
  ]);

  res.json({ success: true, products, categories });
});

export const getProductById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const query = mongoose.isValidObjectId(id)
    ? { _id: id, isActive: true }
    : { slug: id.toLowerCase(), isActive: true };

  const product = await Product.findOne(query).populate('category', 'name slug description').lean();
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const relatedProducts = await Product.find({
    category: product.category?._id || product.category,
    _id: { $ne: product._id },
    isActive: true,
  })
    .populate('category', 'name slug')
    .sort({ soldCount: -1, rating: -1 })
    .limit(4)
    .lean();

  res.json({
    success: true,
    product,
    relatedProducts,
  });
});

export const createProduct = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.body.category);
  if (!category) {
    throw new AppError('Selected category does not exist.', 400);
  }

  let slug = createSlug(req.body.name);
  const exists = await Product.exists({ slug });
  if (exists) {
    slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
  }

  const originalPrice =
    req.body.originalPrice && req.body.originalPrice > req.body.price
      ? req.body.originalPrice
      : null;

  const product = await Product.create({
    ...req.body,
    slug,
    originalPrice,
  });

  const populated = await product.populate('category', 'name slug');
  res.status(201).json({
    success: true,
    message: 'Product created successfully.',
    product: populated,
  });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid product ID.', 400);
  }

  const existing = await Product.findById(id);
  if (!existing) {
    throw new AppError('Product not found.', 404);
  }

  if (req.body.category) {
    const category = await Category.findById(req.body.category);
    if (!category) {
      throw new AppError('Selected category does not exist.', 400);
    }
  }

  const nextPrice = req.body.price !== undefined ? req.body.price : existing.price;
  if (req.body.originalPrice !== undefined) {
    req.body.originalPrice =
      req.body.originalPrice && req.body.originalPrice > nextPrice
        ? req.body.originalPrice
        : null;
  }

  Object.assign(existing, req.body);
  await existing.save();

  const populated = await existing.populate('category', 'name slug');
  res.json({
    success: true,
    message: 'Product updated successfully.',
    product: populated,
  });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid product ID.', 400);
  }

  const deleted = await Product.findByIdAndDelete(id);
  if (!deleted) {
    throw new AppError('Product not found.', 404);
  }

  res.json({
    success: true,
    message: 'Product deleted successfully.',
  });
});
