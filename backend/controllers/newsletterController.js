import Newsletter from '../models/Newsletter.js';
import { asyncHandler } from '../utils/AppError.js';

export const subscribeNewsletter = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const existing = await Newsletter.findOne({ email });
  if (existing) {
    return res.json({
      success: true,
      alreadySubscribed: true,
      message: "You're already on the ShopEase journal list.",
    });
  }

  await Newsletter.create({ email });
  res.status(201).json({
    success: true,
    message: 'Welcome to ShopEase! Use code WELCOME10 for 10% off your first order.',
  });
});
