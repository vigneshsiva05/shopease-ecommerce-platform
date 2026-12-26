import express from 'express';
import {
  getCart,
  addToCart,
  syncCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} from '../controllers/cartController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validate.js';
import { cartAddSchema, cartUpdateSchema, cartSyncSchema } from '../utils/validators.js';

const router = express.Router();

router.use(protect);

router.get('/', getCart);
router.post('/', validateBody(cartAddSchema), addToCart);
router.post('/sync', validateBody(cartSyncSchema), syncCart);
router.put('/:productId', validateBody(cartUpdateSchema), updateCartItem);
router.delete('/:productId', removeCartItem);
router.delete('/', clearCart);

export default router;
