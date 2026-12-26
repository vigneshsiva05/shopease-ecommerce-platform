import mongoose from 'mongoose';
import { createSlug } from '../utils/helpers.js';

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      unique: true,
      trim: true,
      maxlength: 60,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 300,
    },
    image: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

categorySchema.pre('validate', function generateCategorySlug(next) {
  if (this.name && (!this.slug || this.isModified('name'))) {
    this.slug = createSlug(this.name);
  }
  next();
});

const Category = mongoose.model('Category', categorySchema);
export default Category;
