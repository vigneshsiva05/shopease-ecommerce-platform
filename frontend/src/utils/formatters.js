export const formatCurrency = (amount) => {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
};

export const formatDate = (isoString, includeTime = false) => {
  if (!isoString) return '—';
  const date = new Date(isoString);
  const options = {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...(includeTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  };
  return date.toLocaleDateString('en-US', options);
};

export const getDiscountPercent = (price, originalPrice) => {
  if (!originalPrice || Number(originalPrice) <= Number(price)) return 0;
  return Math.round(((Number(originalPrice) - Number(price)) / Number(originalPrice)) * 100);
};

export const calculateClientPricing = (items = []) => {
  const subtotal = Math.round(
    items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0) * 100
  ) / 100;
  const catalogSavings = Math.round(
    items.reduce((sum, item) => {
      const orig =
        item.originalPrice && item.originalPrice > item.price ? item.originalPrice : item.price;
      return sum + (orig - item.price) * item.quantity;
    }, 0) * 100
  ) / 100;
  const shippingFee = subtotal === 0 || subtotal >= 75 ? 0 : 7.95;
  const totalAmount = Math.round((subtotal + shippingFee) * 100) / 100;

  return {
    subtotal,
    discount: 0,
    catalogSavings,
    shippingFee,
    totalAmount,
    freeShippingThreshold: 75,
    remainingForFreeShipping: Math.round(Math.max(0, 75 - subtotal) * 100) / 100,
  };
};

export const FALLBACK_PRODUCT_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 600 600'%3E%3Crect width='600' height='600' fill='%23EFEEE8'/%3E%3Cg fill='none' stroke='%23949893' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='230' y='230' width='140' height='140' rx='12'/%3E%3Ccircle cx='274' cy='274' r='12'/%3E%3Cpath d='m370 334-44-44-76 76'/%3E%3C/g%3E%3C/svg%3E";

export const handleImageError = (event) => {
  if (event.currentTarget.dataset.fallbackApplied === 'true') return;
  event.currentTarget.dataset.fallbackApplied = 'true';
  event.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
};
