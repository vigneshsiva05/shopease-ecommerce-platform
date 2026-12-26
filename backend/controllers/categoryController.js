import mongoose from 'mongoose';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { createSlug } from '../utils/helpers.js';

export const getCategories = asyncHandler(async (req, res) => {
  const includeInactive = req.query.all === 'true';
  const matchFilter = includeInactive ? {} : { isActive: true };

  const [categories, counts] = await Promise.all([
    Category.find(matchFilter).sort({ name: 1 }).lean(),
    Product.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));
  const enriched = categories.map((cat) => ({
    ...cat,
    productCount: countMap.get(cat._id.toString()) || 0,
  }));

  res.json({ success: true, categories: enriched });
});

export const createCategory = asyncHandler(async (req, res) => {
  const slug = createSlug(req.body.name);
  const existing = await Category.findOne({ $or: [{ slug }, { name: req.body.name }] });
  if (existing) {
    throw new AppError('A category with this name already exists.', 409);
  }

  const category = await Category.create({ ...req.body, slug });
  res.status(201).json({
    success: true,
    message: 'Category created successfully.',
    category,
  });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid category ID.', 400);
  }

  const category = await Category.findById(id);
  if (!category) {
    throw new AppError('Category not found.', 404);
  }

  if (req.body.name) {
    const newSlug = createSlug(req.body.name);
    const conflict = await Category.findOne({ slug: newSlug, _id: { $ne: id } });
    if (conflict) {
      throw new AppError('Another category with this name already exists.', 409);
    }
    category.slug = newSlug;
  }

  Object.assign(category, req.body);
  await category.save();

  res.json({
    success: true,
    message: 'Category updated successfully.',
    category,
  });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid category ID.', 400);
  }

  const linkedProducts = await Product.countDocuments({ category: id });
  if (linkedProducts > 0) {
    throw new AppError(
      `Cannot delete category with ${linkedProducts} linked product(s). Reassign or remove them first.`,
      409
    );
  }

  const deleted = await Category.findByIdAndDelete(id);
  if (!deleted) {
    throw new AppError('Category not found.', 404);
  }

  res.json({
    success: true,
    message: 'Category deleted successfully.',
  });
});
