import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Banknote, CreditCard, Lock, ShieldCheck, Tag, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { PrimaryButton, SecondaryButton } from '../components/common/Buttons';
import { formatCurrency, handleImageError } from '../utils/formatters';

const checkoutSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required.'),
  email: z.string().trim().email('Enter a valid email address.'),
  phone: z.string().trim().min(7, 'Enter a valid phone number.'),
  street: z.string().trim().min(4, 'Street address is required.'),
  city: z.string().trim().min(2, 'City is required.'),
  state: z.string().trim().min(2, 'State / region is required.'),
  postalCode: z.string().trim().min(3, 'Postal code is required.'),
  country: z.string().trim().min(2, 'Country is required.'),
  paymentMethod: z.enum(['COD', 'DEMO_CARD']),
});

export default function Checkout() {
  const { user } = useAuth();
  const { items, pricing, loading: cartLoading, resetLocalCartState } = useCart();
  const navigate = useNavigate();

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoBusy, setPromoBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const idempotencyKeyRef = useRef(
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `se-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  );

  const defaultAddr = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: defaultAddr?.fullName || user?.name || '',
      email: user?.email || '',
      phone: defaultAddr?.phone || user?.phone || '',
      street: defaultAddr?.street || '',
      city: defaultAddr?.city || '',
      state: defaultAddr?.state || '',
      postalCode: defaultAddr?.postalCode || '',
      country: defaultAddr?.country || 'United States',
      paymentMethod: 'COD',
    },
  });

  const selectedPayment = watch('paymentMethod');

  useEffect(() => {
    if (!cartLoading && items.length === 0 && !submitting) {
      navigate('/cart', { replace: true });
    }
  }, [cartLoading, items.length, submitting, navigate]);

  const handleApplyPromo = async () => {
    const code = promoInput.trim();
    if (!code) return;
    setPromoBusy(true);
    try {
      const { data } = await api.post('/orders/validate-promo', { code });
      setAppliedPromo({ code: data.code, discount: data.discount, label: data.label });
      toast.success(`Applied ${data.code}: ${data.label}`);
    } catch (err) {
      toast.error(err.message || 'Invalid promo code.');
    } finally {
      setPromoBusy(false);
    }
  };

  const promoDiscount = appliedPromo ? Number(appliedPromo.discount) : 0;
  const discountedSubtotal = Math.max(0, pricing.subtotal - promoDiscount);
  const computedShipping = discountedSubtotal === 0 || discountedSubtotal >= 75 ? 0 : 7.95;
  const estimatedTotal = Math.round((discountedSubtotal + computedShipping) * 100) / 100;

  const onSubmit = async (values) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);

    try {
      const { data } = await api.post('/orders', {
        customerInfo: {
          name: values.fullName,
          email: values.email,
          phone: values.phone,
        },
        shippingAddress: {
          street: values.street,
          city: values.city,
          state: values.state,
          postalCode: values.postalCode,
          country: values.country,
        },
        paymentMethod: values.paymentMethod,
        promoCode: appliedPromo?.code || '',
        idempotencyKey: idempotencyKeyRef.current,
      });

      resetLocalCartState();
      toast.success('Order placed successfully!');
      navigate(`/order-success/${data.order._id}`, { replace: true });
    } catch (err) {
      toast.error(err.message || 'Could not place order. Please review your details.');
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  if (cartLoading) {
    return (
      <div className="page-container py-12">
        <div className="h-96 rounded-2xl skeleton-shimmer" />
      </div>
    );
  }

  return (
    <div className="page-container py-8 sm:py-10">
      <Breadcrumb
        items={[
          { label: 'Home', to: '/' },
          { label: 'Cart', to: '/cart' },
          { label: 'Checkout' },
        ]}
      />

      <div className="mt-5 mb-8">
        <h1 className="font-display text-[32px] font-bold text-ink-primary sm:text-[38px]">
          Checkout
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Complete your delivery details below. Totals are confirmed on our server before saving.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-8 lg:grid-cols-12">
        {/* Left: Form sections */}
        <div className="space-y-6 lg:col-span-7">
          {/* Customer Info */}
          <section className="rounded-2xl border border-line bg-surface-card p-6 shadow-card">
            <h2 className="font-display text-lg font-bold text-ink-primary">
              1. Customer Information
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                  Full Name *
                </label>
                <input {...register('fullName')} className="input-field" placeholder="Aanya Sharma" />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-status-error">{errors.fullName.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                  Email Address *
                </label>
                <input
                  {...register('email')}
                  type="email"
                  className="input-field"
                  placeholder="you@example.com"
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-status-error">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                  Phone Number *
                </label>
                <input
                  {...register('phone')}
                  type="tel"
                  className="input-field"
                  placeholder="+1 555 234 5678"
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-status-error">{errors.phone.message}</p>
                )}
              </div>
            </div>
          </section>

          {/* Shipping Address */}
          <section className="rounded-2xl border border-line bg-surface-card p-6 shadow-card">
            <h2 className="font-display text-lg font-bold text-ink-primary">
              2. Shipping Address
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                  Street Address *
                </label>
                <input
                  {...register('street')}
                  className="input-field"
                  placeholder="420 Mercer Street, Apt 4B"
                />
                {errors.street && (
                  <p className="mt-1 text-xs text-status-error">{errors.street.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                  City *
                </label>
                <input {...register('city')} className="input-field" placeholder="Portland" />
                {errors.city && (
                  <p className="mt-1 text-xs text-status-error">{errors.city.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                  State / Province *
                </label>
                <input {...register('state')} className="input-field" placeholder="Oregon" />
                {errors.state && (
                  <p className="mt-1 text-xs text-status-error">{errors.state.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                  Postal Code *
                </label>
                <input {...register('postalCode')} className="input-field" placeholder="97205" />
                {errors.postalCode && (
                  <p className="mt-1 text-xs text-status-error">{errors.postalCode.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                  Country *
                </label>
                <input
                  {...register('country')}
                  className="input-field"
                  placeholder="United States"
                />
                {errors.country && (
                  <p className="mt-1 text-xs text-status-error">{errors.country.message}</p>
                )}
              </div>
            </div>
          </section>

          {/* Payment Method */}
          <section className="rounded-2xl border border-line bg-surface-card p-6 shadow-card">
            <h2 className="font-display text-lg font-bold text-ink-primary">
              3. Payment Method
            </h2>
            <p className="mt-1 text-xs text-ink-secondary">
              This demo storefront does not collect real card numbers, CVVs, or banking credentials.
            </p>

            <div className="mt-5 space-y-3">
              <label
                className={`flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition-colors ${
                  selectedPayment === 'COD'
                    ? 'border-brand bg-brand-soft/45'
                    : 'border-line hover:border-line-strong'
                }`}
              >
                <input
                  type="radio"
                  value="COD"
                  {...register('paymentMethod')}
                  className="mt-1 h-4 w-4 accent-brand"
                />
                <Banknote className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                <div>
                  <p className="text-sm font-semibold text-ink-primary">Cash on Delivery</p>
                  <p className="mt-0.5 text-xs text-ink-secondary">
                    Pay in person when your parcel arrives at your doorstep.
                  </p>
                </div>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition-colors ${
                  selectedPayment === 'DEMO_CARD'
                    ? 'border-brand bg-brand-soft/45'
                    : 'border-line hover:border-line-strong'
                }`}
              >
                <input
                  type="radio"
                  value="DEMO_CARD"
                  {...register('paymentMethod')}
                  className="mt-1 h-4 w-4 accent-brand"
                />
                <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-ink-primary">
                      Demo Instant Payment
                    </p>
                    <span className="rounded-md bg-terracotta-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-terracotta">
                      Simulated
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-ink-secondary">
                    Instantly marks your order as confirmed for testing. No real payment occurs.
                  </p>
                </div>
              </label>
            </div>
          </section>
        </div>

        {/* Right: Summary */}
        <aside className="lg:col-span-5">
          <div className="sticky top-[128px] rounded-2xl border border-line bg-surface-card p-6 shadow-card">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-ink-primary">Order Summary</h2>
              <Link to="/cart" className="text-xs font-semibold text-brand hover:underline">
                Edit cart
              </Link>
            </div>

            <div className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1 divide-y divide-line">
              {items.map((item) => (
                <div key={item.productId} className="flex items-center gap-3 pt-3 first:pt-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    onError={handleImageError}
                    className="h-14 w-14 shrink-0 rounded-lg border border-line bg-surface-muted object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink-primary">{item.name}</p>
                    <p className="text-xs text-ink-secondary tabular-nums">
                      Qty {item.quantity} × {formatCurrency(item.price)}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-ink-primary tabular-nums">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Promo code */}
            <div className="mt-5 border-t border-line pt-5">
              {appliedPromo ? (
                <div className="flex items-center justify-between rounded-xl border border-[#B9DFCE] bg-status-success-soft px-3.5 py-2.5 text-xs">
                  <div className="flex items-center gap-2 text-status-success font-semibold">
                    <Tag className="h-3.5 w-3.5" />
                    <span>
                      {appliedPromo.code} (-{formatCurrency(appliedPromo.discount)})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedPromo(null);
                      setPromoInput('');
                    }}
                    aria-label="Remove promo code"
                    className="text-status-success hover:opacity-75"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (e.g. WELCOME10)"
                    aria-label="Promo code"
                    className="input-field h-10 flex-1 uppercase"
                  />
                  <SecondaryButton
                    size="sm"
                    loading={promoBusy}
                    onClick={handleApplyPromo}
                    className="h-10"
                  >
                    Apply
                  </SecondaryButton>
                </div>
              )}
            </div>

            <dl className="mt-5 space-y-2.5 border-t border-line pt-5 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-secondary">Subtotal</dt>
                <dd className="font-medium text-ink-primary tabular-nums">
                  {formatCurrency(pricing.subtotal)}
                </dd>
              </div>
              {promoDiscount > 0 && (
                <div className="flex justify-between text-status-success">
                  <dt>Promo discount ({appliedPromo.code})</dt>
                  <dd className="font-medium tabular-nums">-{formatCurrency(promoDiscount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-ink-secondary">Shipping</dt>
                <dd className="font-medium text-ink-primary tabular-nums">
                  {computedShipping === 0 ? 'Free' : formatCurrency(computedShipping)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-line pt-3.5">
                <dt className="font-display text-base font-bold text-ink-primary">Total</dt>
                <dd className="font-display text-2xl font-bold text-ink-primary tabular-nums">
                  {formatCurrency(estimatedTotal)}
                </dd>
              </div>
            </dl>

            <PrimaryButton type="submit" size="lg" loading={submitting} className="mt-6 w-full">
              <Lock className="h-4 w-4" />
              Place Order · {formatCurrency(estimatedTotal)}
            </PrimaryButton>

            <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-ink-secondary">
              <ShieldCheck className="h-4 w-4 text-brand" />
              Stock reserved atomically &amp; totals verified server-side
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
