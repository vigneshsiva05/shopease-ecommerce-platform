import { Link } from 'react-router-dom';
import { Globe, Instagram, Mail, MapPin, Phone, Twitter } from 'lucide-react';
import { Logo } from '../common/Logo';

export const Footer = () => (
  <footer className="mt-20 border-t border-line bg-[#191B19] text-white/80">
    <div className="page-container py-14 lg:py-16">
      <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
        {/* Brand info */}
        <div className="lg:col-span-2">
          <Logo dark />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/65">
            Discover More. Shop Better. Thoughtfully selected essentials built for everyday
            living — blending quiet quality, honest value, and effortless shopping.
          </p>
          <div className="mt-6 flex items-center gap-2.5">
            {[
              { label: 'Instagram', icon: Instagram },
              { label: 'Twitter', icon: Twitter },
              { label: 'Website', icon: Globe },
            ].map(({ label, icon: Icon }) => (
              <a
                key={label}
                href={`#${label.toLowerCase()}`}
                onClick={(e) => e.preventDefault()}
                aria-label={label}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-white/75 transition-colors hover:border-white/40 hover:text-white"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        {/* Shop Categories */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
            Shop Categories
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[
              { label: 'Electronics', to: '/shop?category=electronics' },
              { label: 'Fashion', to: '/shop?category=fashion' },
              { label: 'Home & Living', to: '/shop?category=home-and-living' },
              { label: 'Accessories', to: '/shop?category=accessories' },
              { label: 'Lifestyle', to: '/shop?category=lifestyle' },
              { label: 'Sports', to: '/shop?category=sports' },
            ].map((link) => (
              <li key={link.label}>
                <Link
                  to={link.to}
                  className="text-white/65 transition-colors hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Customer Support */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
            Customer Support
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[
              { label: 'My Orders', to: '/orders' },
              { label: 'Wishlist', to: '/wishlist' },
              { label: 'Shopping Cart', to: '/cart' },
              { label: 'New Arrivals', to: '/shop?newArrival=true&sort=newest' },
              { label: 'All Products', to: '/shop' },
            ].map((link) => (
              <li key={link.label}>
                <Link
                  to={link.to}
                  className="text-white/65 transition-colors hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
            Contact Us
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-white/65">
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#A8C8BC]" />
              <span>support@shopease.store</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#A8C8BC]" />
              <span>+1 (800) 555-0194</span>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#A8C8BC]" />
              <span>420 Mercer Street, Portland, OR</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/55 sm:flex-row sm:items-center">
        <p>© {new Date().getFullYear()} ShopEase Retail Inc. All rights reserved.</p>
        <div className="flex flex-wrap items-center gap-6">
          <Link to="/shop" className="hover:text-white">
            Privacy Policy
          </Link>
          <Link to="/shop" className="hover:text-white">
            Terms &amp; Conditions
          </Link>
          <Link to="/shop" className="hover:text-white">
            Returns &amp; Refunds
          </Link>
        </div>
      </div>
    </div>
  </footer>
);
