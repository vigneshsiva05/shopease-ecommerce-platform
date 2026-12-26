import User from '../models/User.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { AUTH_COOKIE_NAME, verifyAuthToken } from '../utils/token.js';

const extractToken = (req) => {
  if (req.cookies?.[AUTH_COOKIE_NAME]) {
    return req.cookies[AUTH_COOKIE_NAME];
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
};

export const protect = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) {
    return next(new AppError('Please sign in to continue.', 401));
  }

  let decoded;
  try {
    decoded = verifyAuthToken(token);
  } catch {
    return next(new AppError('Your session has expired. Please sign in again.', 401));
  }

  const user = await User.findById(decoded.sub).select('-password');
  if (!user) {
    return next(new AppError('Account no longer exists.', 401));
  }

  req.user = user;
  next();
});

export const authorize = (...roles) => (req, _res, next) => {
  if (!req.user) {
    return next(new AppError('Authentication required.', 401));
  }
  if (!roles.includes(req.user.role)) {
    return next(new AppError('You do not have permission to perform this action.', 403));
  }
  next();
};
