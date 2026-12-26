import express from 'express';
import {
  getProducts,
  getProductSuggestions,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validate.js';
import { productSchema, productUpdateSchema } from '../utils/validators.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/suggestions', getProductSuggestions);
router.get('/:id', getProductById);

router.post('/', protect, authorize('admin'), validateBody(productSchema), createProduct);
router.put('/:id', protect, authorize('admin'), validateBody(productUpdateSchema), updateProduct);
router.delete('/:id', protect, authorize('admin'), deleteProduct);

export default router;
