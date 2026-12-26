import User from '../models/User.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { clearAuthCookie, setAuthCookie, signAuthToken } from '../utils/token.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  // Always enforce customer role; public admin registration is never allowed.
  const user = await User.create({
    name,
    email,
    password,
    phone: phone || '',
    role: 'customer',
  });

  const token = signAuthToken(user._id, user.role, true);
  setAuthCookie(res, token, true);

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    user: user.toJSON(),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password, rememberMe } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signAuthToken(user._id, user.role, rememberMe);
  setAuthCookie(res, token, rememberMe);

  res.json({
    success: true,
    message: 'Signed in successfully.',
    user: user.toJSON(),
  });
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  res.json({
    success: true,
    message: 'Signed out successfully.',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: req.user,
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const updates = {};
  if (req.body.name !== undefined) updates.name = req.body.name;
  if (req.body.phone !== undefined) updates.phone = req.body.phone;
  if (req.body.addresses !== undefined) updates.addresses = req.body.addresses;

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  }).select('-password');

  res.json({
    success: true,
    message: 'Profile updated successfully.',
    user,
  });
});
