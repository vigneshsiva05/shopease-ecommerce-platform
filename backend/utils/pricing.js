export const FREE_SHIPPING_THRESHOLD = 75;
export const STANDARD_SHIPPING_FEE = 7.95;

const PROMO_CODES = {
  WELCOME10: { percent: 10, minSubtotal: 0, maxDiscount: 50, label: '10% off welcome offer' },
  SAVE15: { percent: 15, minSubtotal: 150, maxDiscount: 75, label: '15% off orders over $150' },
};

const roundMoney = (val) => Math.round((Number(val) + Number.EPSILON) * 100) / 100;

export const calculateOrderPricing = (lineItems = [], promoCode = '') => {
  const subtotal = roundMoney(
    lineItems.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0)
  );

  const catalogSavings = roundMoney(
    lineItems.reduce((sum, item) => {
      const orig = item.originalPrice && item.originalPrice > item.price ? item.originalPrice : item.price;
      return sum + (orig - item.price) * item.quantity;
    }, 0)
  );

  let discount = 0;
  let appliedPromo = null;

  if (promoCode && typeof promoCode === 'string') {
    const normalized = promoCode.trim().toUpperCase();
    const rule = PROMO_CODES[normalized];
    if (rule && subtotal >= rule.minSubtotal) {
      discount = roundMoney(Math.min((subtotal * rule.percent) / 100, rule.maxDiscount));
      appliedPromo = normalized;
    }
  }

  const discountedSubtotal = roundMoney(Math.max(0, subtotal - discount));
  const shippingFee =
    discountedSubtotal === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;
  const totalAmount = roundMoney(discountedSubtotal + shippingFee);

  return {
    subtotal,
    discount,
    catalogSavings,
    appliedPromo,
    shippingFee,
    totalAmount,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    remainingForFreeShipping: roundMoney(Math.max(0, FREE_SHIPPING_THRESHOLD - discountedSubtotal)),
  };
};

export const validatePromoCode = (code = '', subtotal = 0) => {
  const normalized = code.trim().toUpperCase();
  const rule = PROMO_CODES[normalized];
  if (!rule) {
    return { valid: false, message: 'Promo code not recognized.' };
  }
  if (subtotal < rule.minSubtotal) {
    return {
      valid: false,
      message: `${normalized} requires a minimum subtotal of $${rule.minSubtotal.toFixed(2)}.`,
    };
  }
  const discount = roundMoney(Math.min((subtotal * rule.percent) / 100, rule.maxDiscount));
  return { valid: true, code: normalized, discount, label: rule.label };
};
