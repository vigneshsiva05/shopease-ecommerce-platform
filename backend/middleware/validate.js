import { AppError } from '../utils/AppError.js';

export const validateBody = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    const firstMessage = details[0]?.message || 'Validation failed.';
    return next(new AppError(firstMessage, 400, details));
  }
  req.body = result.data;
  next();
};
