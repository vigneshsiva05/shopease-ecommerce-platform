import express from 'express';
import {
  getDashboardStats,
  getAdminProducts,
  getAllOrders,
  updateOrderStatus,
  getAllUsers,
  getUserOrders,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validate.js';
import { orderStatusSchema } from '../utils/validators.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/products', getAdminProducts);
router.get('/orders', getAllOrders);
router.patch('/orders/:id/status', validateBody(orderStatusSchema), updateOrderStatus);
router.get('/users', getAllUsers);
router.get('/users/:id/orders', getUserOrders);

export default router;
