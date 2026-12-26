import express from 'express';
import {
  validatePromo,
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
} from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validate.js';
import { createOrderSchema, promoValidateSchema } from '../utils/validators.js';

const router = express.Router();

router.use(protect);

router.post('/validate-promo', validateBody(promoValidateSchema), validatePromo);
router.post('/', validateBody(createOrderSchema), createOrder);
router.get('/my-orders', getMyOrders);
router.get('/:id', getOrderById);
router.patch('/:id/cancel', cancelOrder);

export default router;
