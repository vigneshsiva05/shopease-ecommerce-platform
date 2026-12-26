import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;
export const objectIdSchema = z.string().regex(objectIdRegex, 'Invalid identifier format.');

const imageUrlSchema = z
  .string()
  .trim()
  .min(1, 'Image URL cannot be empty.')
  .refine(
    (val) =>
      val.startsWith('/') || val.startsWith('https://') || val.startsWith('http://'),
    'Image URL must start with https://, http://, or /'
  );

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(100),
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(72, 'Password is too long.')
    .regex(/[A-Za-z]/, 'Password must contain at least one letter.')
    .regex(/[0-9]/, 'Password must contain at least one number.'),
  phone: z.string().trim().max(25).optional().default(''),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
  password: z.string().min(1, 'Password is required.'),
  rememberMe: z.boolean().optional().default(true),
});

export const addressSchema = z.object({
  label: z.string().trim().max(40).optional().default('Home'),
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(25),
  street: z.string().trim().min(3).max(200),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().min(3).max(20),
  country: z.string().trim().min(2).max(80),
  isDefault: z.boolean().optional().default(false),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().max(25).optional(),
  addresses: z.array(addressSchema).max(5).optional(),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name must be at least 2 characters.').max(60),
  description: z.string().trim().max(300).optional().default(''),
  image: imageUrlSchema.optional().or(z.literal('')),
  isActive: z.boolean().optional().default(true),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, 'Product name must be at least 2 characters.').max(140),
  shortDescription: z.string().trim().max(260).optional().default(''),
  description: z.string().trim().min(10, 'Description must be at least 10 characters.').max(3000),
  price: z.coerce.number().positive('Price must be greater than zero.').max(100000),
  originalPrice: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
    z.number().nonnegative().max(100000).nullable().optional()
  ),
  images: z.array(imageUrlSchema).min(1, 'Provide at least one product image URL.').max(8),
  category: objectIdSchema,
  brand: z.string().trim().max(80).optional().default('ShopEase Studio'),
  stock: z.coerce.number().int('Stock must be a whole number.').min(0, 'Stock cannot be negative.').max(100000),
  featured: z.boolean().optional().default(false),
  isNewArrival: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  specifications: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(80),
        value: z.string().trim().min(1).max(200),
      })
    )
    .max(20)
    .optional()
    .default([]),
  tags: z.array(z.string().trim().max(40)).max(15).optional().default([]),
});

export const productUpdateSchema = productSchema.partial();

export const cartAddSchema = z.object({
  productId: objectIdSchema,
  quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1.').max(99).default(1),
});

export const cartUpdateSchema = z.object({
  quantity: z.coerce.number().int().min(0).max(99),
});

export const cartSyncSchema = z.object({
  items: z
    .array(
      z.object({
        productId: objectIdSchema,
        quantity: z.coerce.number().int().min(1).max(99),
      })
    )
    .max(50),
});

export const createOrderSchema = z.object({
  customerInfo: z.object({
    name: z.string().trim().min(2, 'Full name is required.').max(100),
    email: z.string().trim().email('Please provide a valid email address.').toLowerCase(),
    phone: z.string().trim().min(7, 'Please enter a valid phone number.').max(25),
  }),
  shippingAddress: z.object({
    street: z.string().trim().min(4, 'Street address is required.').max(200),
    city: z.string().trim().min(2, 'City is required.').max(80),
    state: z.string().trim().min(2, 'State or region is required.').max(80),
    postalCode: z.string().trim().min(3, 'Postal code is required.').max(20),
    country: z.string().trim().min(2, 'Country is required.').max(80),
  }),
  paymentMethod: z.enum(['COD', 'DEMO_CARD'], {
    errorMap: () => ({ message: 'Select a valid payment method.' }),
  }),
  promoCode: z.string().trim().max(30).optional().default(''),
  idempotencyKey: z.string().trim().min(8).max(120).optional(),
  items: z
    .array(
      z.object({
        productId: objectIdSchema,
        quantity: z.coerce.number().int().min(1).max(99),
      })
    )
    .max(50)
    .optional(),
});

export const promoValidateSchema = z.object({
  code: z.string().trim().min(1, 'Enter a promo code.').max(30),
});

export const orderStatusSchema = z.object({
  orderStatus: z.enum(['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled']),
  note: z.string().trim().max(240).optional().default(''),
});

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, 'Rating must be between 1 and 5.').max(5),
  title: z.string().trim().max(100).optional().default(''),
  comment: z
    .string()
    .trim()
    .min(5, 'Please write at least 5 characters for your review.')
    .max(1000),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
});
