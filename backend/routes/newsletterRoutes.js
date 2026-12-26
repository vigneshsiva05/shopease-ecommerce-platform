import express from 'express';
import { subscribeNewsletter } from '../controllers/newsletterController.js';
import { validateBody } from '../middleware/validate.js';
import { newsletterSchema } from '../utils/validators.js';

const router = express.Router();

router.post('/', validateBody(newsletterSchema), subscribeNewsletter);

export default router;
