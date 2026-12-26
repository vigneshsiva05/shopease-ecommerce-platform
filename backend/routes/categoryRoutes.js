import express from 'express';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validate.js';
import { categorySchema } from '../utils/validators.js';

const router = express.Router();

router.get('/', getCategories);
router.post('/', protect, authorize('admin'), validateBody(categorySchema), createCategory);
router.put('/:id', protect, authorize('admin'), validateBody(categorySchema.partial()), updateCategory);
router.delete('/:id', protect, authorize('admin'), deleteCategory);

export default router;
