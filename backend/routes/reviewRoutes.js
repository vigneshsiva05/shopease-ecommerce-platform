import express from 'express';
import { getProductReviews, createReview } from '../controllers/reviewController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validate.js';
import { reviewSchema } from '../utils/validators.js';

const router = express.Router();

router.get('/:productId', getProductReviews);
router.post('/:productId', protect, validateBody(reviewSchema), createReview);

export default router;
