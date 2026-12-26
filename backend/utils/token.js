import jwt from 'jsonwebtoken';

export const AUTH_COOKIE_NAME = 'shopease_token';

const getJwtSecret = () => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is not configured.');
  }
  return process.env.JWT_SECRET;
};

export const signAuthToken = (userId, role, rememberMe = true) =>
  jwt.sign({ sub: userId.toString(), role }, getJwtSecret(), {
    expiresIn: rememberMe ? process.env.JWT_EXPIRES_IN || '7d' : '1d',
  });

export const verifyAuthToken = (token) => jwt.verify(token, getJwtSecret());

export const setAuthCookie = (res, token, rememberMe = true) => {
  const isProduction = process.env.NODE_ENV === 'production';
  const maxAge = rememberMe ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;

  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'strict' : 'lax',
    path: '/',
    maxAge,
  });
};

export const clearAuthCookie = (res) => {
  const isProduction = process.env.NODE_ENV === 'production';
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'strict' : 'lax',
    path: '/',
  });
};
