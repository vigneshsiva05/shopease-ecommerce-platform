import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Review from '../models/Review.js';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Wishlist from '../models/Wishlist.js';
import { createSlug } from '../utils/helpers.js';
import { calculateOrderPricing } from '../utils/pricing.js';

const RESET = process.argv.includes('--reset');

const CATEGORIES = [
  {
    name: 'Electronics',
    slug: 'electronics',
    description: 'Precision audio, connected wearables, and thoughtful desk technology built for focus.',
    image: '/images/products/wireless-headphones.jpg',
  },
  {
    name: 'Fashion',
    slug: 'fashion',
    description: 'Relaxed organic cotton, breathable weaves, and everyday tailored staples.',
    image: '/images/cat-fashion.jpg',
  },
  {
    name: 'Home & Living',
    slug: 'home-and-living',
    description: 'Quiet architectural lighting, stoneware, and study organizers for calm interiors.',
    image: '/images/cat-home.jpg',
  },
  {
    name: 'Accessories',
    slug: 'accessories',
    description: 'Full-grain leather carry, polarized eyewear, reusable totes, and minimal timepieces.',
    image: '/images/products/leather-wallet.jpg',
  },
  {
    name: 'Lifestyle',
    slug: 'lifestyle',
    description: 'Daily rituals spanning hydration, portable sound, and paper goods.',
    image: '/images/cat-lifestyle.jpg',
  },
  {
    name: 'Sports',
    slug: 'sports',
    description: 'Lightweight knit footwear and studio training kits designed to keep you moving.',
    image: '/images/cat-sports.jpg',
  },
];

const PRODUCTS = [
  // Electronics (4)
  {
    name: 'Studio Pro Wireless Headphones',
    categorySlug: 'electronics',
    brand: 'Auralis Audio',
    price: 189.0,
    originalPrice: 239.0,
    stock: 26,
    featured: true,
    isNewArrival: false,
    soldCount: 148,
    images: ['/images/products/wireless-headphones.jpg'],
    shortDescription: 'Over-ear active noise cancellation with 40-hour battery life and memory-foam cushions.',
    description:
      'Engineered for long study sessions and daily commutes, Studio Pro delivers balanced acoustics with deep, controlled bass and adaptive noise cancellation. Fold-flat hinges and USB-C fast charging give you up to 4 hours of playback from a quick 10-minute charge.',
    specifications: [
      { label: 'Driver Size', value: '40mm Neodymium Dynamic' },
      { label: 'Battery Life', value: 'Up to 40 hrs (ANC off) / 30 hrs (ANC on)' },
      { label: 'Connectivity', value: 'Bluetooth 5.3 + 3.5mm Aux' },
      { label: 'Weight', value: '248 g' },
    ],
    tags: ['audio', 'wireless', 'headphones', 'commute'],
  },
  {
    name: 'Pulse Series Smart Watch',
    categorySlug: 'electronics',
    brand: 'Helios Tech',
    price: 159.0,
    originalPrice: 199.0,
    stock: 19,
    featured: true,
    isNewArrival: true,
    soldCount: 112,
    images: ['/images/products/smart-watch.jpg', '/images/products/watch-minimal.jpg'],
    shortDescription: 'Retina-grade OLED display with heart-rate tracking, sleep insights, and 5ATM water resistance.',
    description:
      'Stay connected without pulling out your phone. Pulse Series tracks workouts, resting heart rate, and recovery trends across a crisp edge-to-edge display housed in recycled anodized aluminum.',
    specifications: [
      { label: 'Case Size', value: '44mm Anodized Aluminum' },
      { label: 'Water Resistance', value: '5ATM (50 meters)' },
      { label: 'Battery Life', value: 'Up to 7 days' },
      { label: 'Compatibility', value: 'iOS & Android' },
    ],
    tags: ['wearable', 'fitness', 'smartwatch'],
  },
  {
    name: 'K75 Backlit Mechanical Keyboard',
    categorySlug: 'electronics',
    brand: 'Keycraft',
    price: 114.0,
    originalPrice: 139.0,
    stock: 31,
    featured: false,
    isNewArrival: true,
    soldCount: 84,
    images: ['/images/products/mechanical-keyboard.jpg'],
    shortDescription: 'Compact 75% tactile mechanical keyboard with hot-swappable switches and warm backlit legends.',
    description:
      'Built on a gasket-mounted frame for a quiet, cushioned typing feel, K75 pairs crisp tactile switches with programmable layers and reliable dual-mode USB-C or wireless connectivity.',
    specifications: [
      { label: 'Layout', value: '75% Compact (84 Keys)' },
      { label: 'Switches', value: 'Hot-swappable Tactile Brown' },
      { label: 'Keycaps', value: 'Double-shot PBT' },
      { label: 'Connection', value: 'USB-C Wired / Wireless' },
    ],
    tags: ['desk', 'keyboard', 'productivity'],
  },
  {
    name: 'Nord Woven Bluetooth Speaker',
    categorySlug: 'electronics',
    brand: 'Auralis Audio',
    price: 89.0,
    originalPrice: 109.0,
    stock: 34,
    featured: true,
    isNewArrival: true,
    soldCount: 127,
    images: ['/images/prod-speaker.jpg'],
    shortDescription: 'Compact 360-degree portable speaker wrapped in acoustic woven fabric with 18-hour playtime.',
    description:
      'Designed to sit naturally on a bookshelf or travel in your daypack, Nord delivers room-filling stereo sound from a compact silhouette accented with a terracotta carry loop and tactile volume controls.',
    specifications: [
      { label: 'Output', value: '20W Dual Passive Radiators' },
      { label: 'Battery', value: '18 Hours Playback' },
      { label: 'Rating', value: 'IP67 Dust & Water Resistant' },
      { label: 'Charging', value: 'USB-C Fast Charge' },
    ],
    tags: ['speaker', 'bluetooth', 'portable', 'audio'],
  },

  // Fashion (4)
  {
    name: 'Organic Cotton Everyday Tee',
    categorySlug: 'fashion',
    brand: 'Northloom',
    price: 28.0,
    originalPrice: 36.0,
    stock: 64,
    featured: true,
    isNewArrival: false,
    soldCount: 230,
    images: ['/images/products/cotton-tee.jpg'],
    shortDescription: 'Breathable 220 GSM combed organic cotton t-shirt with a soft pre-washed finish.',
    description:
      'Our go-to foundational tee cut in a clean relaxed fit that layers cleanly under overshirts or stands alone. Pre-shrunk and enzyme-washed so it keeps its collar shape wear after wear.',
    specifications: [
      { label: 'Material', value: '100% Organic Ring-Spun Cotton' },
      { label: 'Fabric Weight', value: '220 GSM' },
      { label: 'Fit', value: 'Relaxed Everyday Fit' },
      { label: 'Care', value: 'Machine wash cold, tumble dry low' },
    ],
    tags: ['apparel', 'cotton', 'tshirt', 'basics'],
  },
  {
    name: 'Oatmeal Open-Knit Shawl Sweater',
    categorySlug: 'fashion',
    brand: 'Northloom',
    price: 78.0,
    originalPrice: 98.0,
    stock: 22,
    featured: false,
    isNewArrival: true,
    soldCount: 63,
    images: ['/images/products/merino-sweater.jpg'],
    shortDescription: 'Airy textured knit layer in warm oatmeal cotton-wool blend with subtle hand-knotted fringe.',
    description:
      'An effortless transitional drape woven with breathable open stitching. Throw it over crisp button-downs or weekend tees when the evening cools down.',
    specifications: [
      { label: 'Composition', value: '70% Combed Cotton, 30% Merino Wool' },
      { label: 'Texture', value: 'Open Crochet Knit' },
      { label: 'Color', value: 'Warm Oatmeal' },
      { label: 'Care', value: 'Hand wash cold, dry flat' },
    ],
    tags: ['knitwear', 'sweater', 'minimal'],
  },
  {
    name: 'Tailored Poplin Button-Down Shirt',
    categorySlug: 'fashion',
    brand: 'Alder Apparel',
    price: 64.0,
    originalPrice: null,
    stock: 41,
    featured: true,
    isNewArrival: false,
    soldCount: 118,
    images: ['/images/products/oxford-shirt.jpg'],
    shortDescription: 'Crisp wrinkle-resistant cotton poplin shirt tailored for campus, office, or smart-casual evenings.',
    description:
      'Woven from tight-spun long-staple cotton that resists creasing in your commute bag. Finished with mother-of-pearl buttons, single-needle side seams, and a neat structured collar.',
    specifications: [
      { label: 'Fabric', value: '100% Long-Staple Cotton Poplin' },
      { label: 'Collar', value: 'Semi-Spread Collar' },
      { label: 'Fit', value: 'Tailored Modern Fit' },
      { label: 'Buttons', value: 'Natural Mother-of-Pearl' },
    ],
    tags: ['shirt', 'office', 'tailored'],
  },
  {
    name: 'Charcoal Tapered Everyday Trousers',
    categorySlug: 'fashion',
    brand: 'Alder Apparel',
    price: 72.0,
    originalPrice: 89.0,
    stock: 38,
    featured: false,
    isNewArrival: false,
    soldCount: 95,
    images: ['/images/products/chino-trousers.jpg'],
    shortDescription: 'Structured stretch-twill tapered pants offering denim durability with trouser comfort.',
    description:
      'Cut with a comfortable mid-rise and clean ankle taper, these versatile charcoal trousers pair just as easily with running sneakers as they do with crisp button-downs.',
    specifications: [
      { label: 'Material', value: '98% Cotton Twill, 2% Elastane' },
      { label: 'Rise / Cut', value: 'Mid-Rise, Slim Tapered' },
      { label: 'Hardware', value: 'Brushed Copper Rivets & Zip Fly' },
      { label: 'Pockets', value: 'Classic 5-Pocket Configuration' },
    ],
    tags: ['trousers', 'pants', 'everyday'],
  },

  // Home & Living (4)
  {
    name: 'Arc Matte Charcoal Desk Lamp',
    categorySlug: 'home-and-living',
    brand: 'Kanso Home',
    price: 92.0,
    originalPrice: 118.0,
    stock: 14,
    featured: true,
    isNewArrival: false,
    soldCount: 109,
    images: ['/images/products/desk-lamp.jpg'],
    shortDescription: 'Adjustable powder-coated steel task lamp casting warm, glare-free illumination across desks.',
    description:
      'Inspired by classic drafting studios, the Arc Desk Lamp balances slim geometric lines with a weighted base and smooth tilt joint that directs light right onto your notes or monitor workspace.',
    specifications: [
      { label: 'Material', value: 'Powder-Coated Steel & Brass Joint' },
      { label: 'Socket', value: 'E26/E27 LED Included (2700K)' },
      { label: 'Cord Length', value: '1.8m Braided Fabric Cable' },
      { label: 'Dimensions', value: '52 cm Height × 16 cm Shade' },
    ],
    tags: ['lighting', 'desk', 'decor'],
  },
  {
    name: 'Minimalist Desk Study Organizer Set',
    categorySlug: 'home-and-living',
    brand: 'Kanso Home',
    price: 54.0,
    originalPrice: null,
    stock: 27,
    featured: false,
    isNewArrival: true,
    soldCount: 73,
    images: ['/images/products/notebook-desk.jpg'],
    shortDescription: 'Clean white desk rack paired with hardbound notebooks and ambient workspace accents.',
    description:
      'Keep planners, reference books, and charging gear upright and uncluttered. The slim coated wire frame blends effortlessly into sunlit minimalist desks.',
    specifications: [
      { label: 'Frame', value: 'Matte Powder-Coated Steel' },
      { label: 'Includes', value: 'Vertical Rack + Organizer Tray' },
      { label: 'Capacity', value: 'Holds up to 5 notebooks / tablets' },
      { label: 'Finish', value: 'Chalk White' },
    ],
    tags: ['workspace', 'organizer', 'minimal'],
  },
  {
    name: 'Stoneware Artisan Coffee Mug',
    categorySlug: 'home-and-living',
    brand: 'Kanso Home',
    price: 22.0,
    originalPrice: null,
    stock: 48,
    featured: false,
    isNewArrival: false,
    soldCount: 164,
    images: ['/images/products/coffee-carafe.jpg'],
    shortDescription: 'Hand-glazed 320ml ceramic cup engineered to retain espresso and pour-over aroma.',
    description:
      'Wheel-thrown stoneware finished in a soft satin glaze with a comfortable rounded handle. Dishwasher and microwave safe for everyday morning routines.',
    specifications: [
      { label: 'Capacity', value: '320 ml (10.8 oz)' },
      { label: 'Material', value: 'High-Fire Lead-Free Stoneware' },
      { label: 'Finish', value: 'Satin Chalk White' },
      { label: 'Care', value: 'Dishwasher & Microwave Safe' },
    ],
    tags: ['coffee', 'ceramic', 'kitchen'],
  },
  {
    name: 'Calm Shelf Home Essentials Trio',
    categorySlug: 'home-and-living',
    brand: 'Kanso Home',
    price: 129.0,
    originalPrice: 159.0,
    stock: 8,
    featured: true,
    isNewArrival: true,
    soldCount: 51,
    images: ['/images/cat-home.jpg'],
    shortDescription: 'Curated stoneware carafe, woven cotton throw, and accent lamp bundle for cozy rooms.',
    description:
      'Bring instant warmth to bookshelves or bedside tables with our matched trio of tactile neutral textures—a soft oatmeal throw, matte ceramic vessel, and warm brass-accented lamp.',
    specifications: [
      { label: 'Bundle Includes', value: 'Lamp, Stoneware Vessel, Throw' },
      { label: 'Palette', value: 'Oatmeal, Terracotta & Forest Green' },
      { label: 'Throw Size', value: '130 cm × 180 cm' },
      { label: 'Packaging', value: 'Plastic-Free Gift Box' },
    ],
    tags: ['bundle', 'home', 'decor', 'gift'],
  },

  // Accessories (4)
  {
    name: 'Cognac Full-Grain Card Wallet',
    categorySlug: 'accessories',
    brand: 'Saddle & Co',
    price: 46.0,
    originalPrice: 58.0,
    stock: 42,
    featured: true,
    isNewArrival: false,
    soldCount: 156,
    images: ['/images/products/leather-wallet.jpg'],
    shortDescription: 'Slim vegetable-tanned leather cardholder with quick-access slots and fine edge stitching.',
    description:
      'Crafted from full-grain vegetable-tanned leather that develops a rich amber patina over years of pocket wear. Holds up to 8 cards plus folded bills with zero pocket bulk.',
    specifications: [
      { label: 'Leather', value: 'Full-Grain Vegetable-Tanned Cowhide' },
      { label: 'Capacity', value: '6–8 Cards + Folded Bills' },
      { label: 'Dimensions', value: '10.2 × 7.2 × 0.7 cm' },
      { label: 'Stitching', value: 'Waxed Linen Thread' },
    ],
    tags: ['wallet', 'leather', 'edc'],
  },
  {
    name: 'Sol Polarized Matte Sunglasses',
    categorySlug: 'accessories',
    brand: 'Verbena Goods',
    price: 68.0,
    originalPrice: 85.0,
    stock: 29,
    featured: false,
    isNewArrival: true,
    soldCount: 92,
    images: ['/images/products/sunglasses.jpg'],
    shortDescription: 'Lightweight UV400 polarized eyewear with glare-blocking charcoal lenses and sculpted hinges.',
    description:
      'All-day sun protection in a balanced classic frame silhouette. Polarized tri-acetate lenses cut road and water glare while maintaining accurate natural color contrast.',
    specifications: [
      { label: 'UV Protection', value: '100% UVA/UVB (UV400)' },
      { label: 'Lenses', value: 'Polarized Anti-Scratch TAC' },
      { label: 'Frame Width', value: '142 mm' },
      { label: 'Includes', value: 'Protective Pouch & Microfiber Cloth' },
    ],
    tags: ['eyewear', 'sunglasses', 'travel'],
  },
  {
    name: 'Heavyweight Kraft Canvas Tote Bag',
    categorySlug: 'accessories',
    brand: 'Verbena Goods',
    price: 32.0,
    originalPrice: null,
    stock: 57,
    featured: false,
    isNewArrival: true,
    soldCount: 141,
    images: ['/images/products/canvas-tote.jpg'],
    shortDescription: 'Structured gusseted tote built for laptops, market produce, and daily campus carry.',
    description:
      'Reinforced double-stitched cotton webbing handles and a flat structured bottom let this minimalist kraft-toned tote stand upright on its own while carrying up to 12 kg.',
    specifications: [
      { label: 'Material', value: '14 oz Waxed Cotton & Kraft Canvas' },
      { label: 'Dimensions', value: '38 × 35 × 12 cm' },
      { label: 'Load Capacity', value: 'Up to 12 kg' },
      { label: 'Laptop Fit', value: 'Up to 16-inch' },
    ],
    tags: ['bag', 'tote', 'canvas', 'campus'],
  },
  {
    name: 'Aero Minimalist Fitness Watch',
    categorySlug: 'accessories',
    brand: 'Helios Tech',
    price: 129.0,
    originalPrice: 155.0,
    stock: 9,
    featured: false,
    isNewArrival: true,
    soldCount: 77,
    images: ['/images/products/watch-minimal.jpg'],
    shortDescription: 'Ultra-light matte white strap smartwatch featuring crisp step counter and notification alerts.',
    description:
      'A serene minimalist watch built for lighter wrists and effortless all-day tracking. Enjoy a distraction-free monochrome watch face and 10-day standby battery.',
    specifications: [
      { label: 'Strap', value: 'Soft-Touch Silicone (20mm Quick Release)' },
      { label: 'Battery Life', value: 'Up to 10 Days' },
      { label: 'Sensors', value: 'Step, Heart Rate, Sleep Monitor' },
      { label: 'Weight', value: '31 g' },
    ],
    tags: ['watch', 'minimal', 'fitness'],
  },

  // Lifestyle (4)
  {
    name: 'Bamboo-Cap Glass Water Bottle',
    categorySlug: 'lifestyle',
    brand: 'Fieldwell',
    price: 34.0,
    originalPrice: 42.0,
    stock: 52,
    featured: false,
    isNewArrival: false,
    soldCount: 185,
    images: ['/images/products/water-bottle.jpg'],
    shortDescription: 'BPA-free borosilicate bottle wrapped in a textured stone-grey sleeve with leakproof bamboo lid.',
    description:
      'Pure tasting water without metallic aftertastes. Wrapped in a tactile slip-resistant grip sleeve and capped with sustainably sourced bamboo over stainless steel.',
    specifications: [
      { label: 'Capacity', value: '600 ml (20 oz)' },
      { label: 'Body', value: 'Thermal Borosilicate Glass' },
      { label: 'Lid', value: 'Leakproof Natural Bamboo' },
      { label: 'Sleeve', value: 'Recycled Textured Grip' },
    ],
    tags: ['hydration', 'bottle', 'eco'],
  },
  {
    name: 'Acoustic Home Wireless Speaker',
    categorySlug: 'lifestyle',
    brand: 'Auralis Audio',
    price: 219.0,
    originalPrice: 259.0,
    stock: 7,
    featured: false,
    isNewArrival: false,
    soldCount: 68,
    images: ['/images/products/speaker-sonos.jpg'],
    shortDescription: 'Architectural multi-room Wi-Fi & Bluetooth speaker with precision acoustic tuning.',
    description:
      'Fill apartments and open living rooms with crisp, low-distortion audio. Styled in charcoal anodized grille cloth that sits quietly on credenzas and floating oak shelves.',
    specifications: [
      { label: 'Connectivity', value: 'Wi-Fi 6 + Bluetooth 5.2' },
      { label: 'Drivers', value: 'Dual Tweeters + Mid-Woofer' },
      { label: 'Multi-Room', value: 'Stereo Pair Supported' },
      { label: 'Dimensions', value: '24 × 13 × 11 cm' },
    ],
    tags: ['speaker', 'home-audio', 'interior'],
  },
  {
    name: 'Trail Rugged Portable Speaker',
    categorySlug: 'lifestyle',
    brand: 'Fieldwell',
    price: 98.0,
    originalPrice: null,
    stock: 23,
    featured: false,
    isNewArrival: true,
    soldCount: 91,
    images: ['/images/products/wireless-speaker-alt.jpg'],
    shortDescription: 'Waterproof cylindrical speaker engineered with punchy bass for travel, parks, and workouts.',
    description:
      'Compact enough to slip into a bottle pocket yet tuned for rich outdoor clarity. Built with reinforced rubberized end caps and durable acoustic mesh fabric.',
    specifications: [
      { label: 'Waterproofing', value: 'IP67 Submersible' },
      { label: 'Playtime', value: '12+ Hours' },
      { label: 'Pairing', value: 'Party Multi-Speaker Sync' },
      { label: 'Weight', value: '550 g' },
    ],
    tags: ['outdoor', 'speaker', 'travel'],
  },
  {
    name: 'Desk Hydration & Journal Gift Kit',
    categorySlug: 'lifestyle',
    brand: 'Fieldwell',
    price: 62.0,
    originalPrice: 78.0,
    stock: 18,
    featured: false,
    isNewArrival: true,
    soldCount: 59,
    images: ['/images/cat-lifestyle.jpg'],
    shortDescription: 'Insulated sage flask, linen-bound daily journal, brass pen, and amber soy candle set.',
    description:
      'A thoughtful gift box for new graduates, remote workers, and journaling fans—combining our favorite slow-morning desk companions in warm natural hues.',
    specifications: [
      { label: 'Notebook', value: '192 Ruled 100gsm Acid-Free Pages' },
      { label: 'Candle Burn', value: 'Approx. 40 Hours (Cedar & Bergamot)' },
      { label: 'Flask Volume', value: '500 ml Double-Wall Steel' },
      { label: 'Pen', value: 'Solid Brushed Brass Ballpoint' },
    ],
    tags: ['journal', 'candle', 'gift', 'desk'],
  },

  // Sports (4)
  {
    name: 'Olive Knit Runner 247',
    categorySlug: 'sports',
    brand: 'Stride Lab',
    price: 108.0,
    originalPrice: 132.0,
    stock: 21,
    featured: true,
    isNewArrival: true,
    soldCount: 134,
    images: ['/images/products/training-shoes.jpg'],
    shortDescription: 'Earth-toned breathable knit runners cushioned with responsive foam for all-day movement.',
    description:
      'Designed to transition smoothly from morning jogs to city errands. The engineered olive knit upper hugs the foot comfortably atop a responsive lightweight midsole.',
    specifications: [
      { label: 'Upper', value: 'Breathable Engineered Mesh Knit' },
      { label: 'Midsole', value: 'Responsive REV-Lite Foam' },
      { label: 'Heel Drop', value: '8 mm' },
      { label: 'Outsole', value: 'High-Abrasion Carbon Rubber' },
    ],
    tags: ['shoes', 'running', 'olive', 'fitness'],
  },
  {
    name: 'Tempo Knit Running Shoes',
    categorySlug: 'sports',
    brand: 'Stride Lab',
    price: 118.0,
    originalPrice: 145.0,
    stock: 16,
    featured: false,
    isNewArrival: false,
    soldCount: 102,
    images: ['/images/products/running-shoes.jpg'],
    shortDescription: 'Featherweight sock-fit road trainers with high-flex grooved soles for brisk tempo miles.',
    description:
      'Built for neutral runners chasing lively speed sessions. The seamless knit collar eliminates heel rub while flex grooves move naturally with every stride.',
    specifications: [
      { label: 'Weight', value: '225 g (Men US 9)' },
      { label: 'Fit', value: 'Adaptive Sock-Collar Fit' },
      { label: 'Terrain', value: 'Road & Track' },
      { label: 'Support', value: 'Neutral Cushion' },
    ],
    tags: ['running', 'sneakers', 'training'],
  },
  {
    name: 'Cloud Court Lifestyle Sneakers',
    categorySlug: 'sports',
    brand: 'Stride Lab',
    price: 96.0,
    originalPrice: null,
    stock: 28,
    featured: false,
    isNewArrival: true,
    soldCount: 88,
    images: ['/images/products/sneakers-alt.jpg'],
    shortDescription: 'Layered pastel court sneakers crafted with padded collar support and crisp cupsole traction.',
    description:
      'Elevated street-ready comfort in soft multi-tone panels. Breathable perforated toe box and double-stacked midsole cushion keep feet happy across full campus days.',
    specifications: [
      { label: 'Upper', value: 'Smooth Leather & Suede Overlays' },
      { label: 'Sole', value: 'Cushioned Platform Cupsole' },
      { label: 'Lining', value: 'Soft Moisture-Wicking Textile' },
      { label: 'Closure', value: 'Flat Cotton Laces' },
    ],
    tags: ['sneakers', 'casual', 'streetwear'],
  },
  {
    name: 'Studio Yoga Mat & Weights Kit',
    categorySlug: 'sports',
    brand: 'Stride Lab',
    price: 58.0,
    originalPrice: 74.0,
    stock: 6,
    featured: false,
    isNewArrival: false,
    soldCount: 79,
    images: ['/images/products/yoga-mat.jpg'],
    shortDescription: 'Non-slip 6mm textured exercise mat paired with neoprene dumbbells and microfiber sweat towel.',
    description:
      'Everything needed for home strength, stretching, and mobility sessions. High-density foam cushions knees and wrists on hardwood or tile floors.',
    specifications: [
      { label: 'Mat Dimensions', value: '183 × 61 cm (6 mm Thick)' },
      { label: 'Dumbbells', value: 'Pair of 2 lb Soft-Grip Weights' },
      { label: 'Towel', value: 'Quick-Dry Microfiber Hand Towel' },
      { label: 'Material', value: 'Eco TPE Non-Toxic Foam' },
    ],
    tags: ['yoga', 'fitness', 'home-gym'],
  },
];

async function runSeed() {
  await connectDB();

  const adminName = process.env.SEED_ADMIN_NAME || 'ShopEase Admin';
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@shopease.com').toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ChangeMeAdmin!2026';

  const customerName = process.env.SEED_CUSTOMER_NAME || 'Aanya Sharma';
  const customerEmail = (process.env.SEED_CUSTOMER_EMAIL || 'customer@shopease.com').toLowerCase();
  const customerPassword = process.env.SEED_CUSTOMER_PASSWORD || 'CustomerDemo!2026';

  if (RESET) {
    console.log('Reset flag detected — clearing existing collections...');
    await Promise.all([
      Category.deleteMany({}),
      Product.deleteMany({}),
      Review.deleteMany({}),
      Order.deleteMany({}),
      Cart.deleteMany({}),
      Wishlist.deleteMany({}),
      User.deleteMany({ email: { $in: [adminEmail, customerEmail, 'rohan@example.com', 'maya@example.com'] } }),
    ]);
  }

  // Upsert admin & demo customer users
  let adminUser = await User.findOne({ email: adminEmail });
  if (!adminUser) {
    adminUser = await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
      phone: '+1 555 010 9000',
    });
  }

  let customerUser = await User.findOne({ email: customerEmail });
  if (!customerUser) {
    customerUser = await User.create({
      name: customerName,
      email: customerEmail,
      password: customerPassword,
      role: 'customer',
      phone: '+1 555 234 5678',
      addresses: [
        {
          label: 'Home',
          fullName: customerName,
          phone: '+1 555 234 5678',
          street: '420 Mercer Street, Apt 4B',
          city: 'Portland',
          state: 'Oregon',
          postalCode: '97205',
          country: 'United States',
          isDefault: true,
        },
      ],
    });
  }

  let rohanUser = await User.findOne({ email: 'rohan@example.com' });
  if (!rohanUser) {
    rohanUser = await User.create({
      name: 'Rohan Patel',
      email: 'rohan@example.com',
      password: customerPassword,
      role: 'customer',
      phone: '+1 555 345 1122',
    });
  }

  let mayaUser = await User.findOne({ email: 'maya@example.com' });
  if (!mayaUser) {
    mayaUser = await User.create({
      name: 'Maya Brooks',
      email: 'maya@example.com',
      password: customerPassword,
      role: 'customer',
      phone: '+1 555 789 4411',
    });
  }

  // Upsert categories
  const categoryMap = new Map();
  for (const cat of CATEGORIES) {
    const doc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      { ...cat, isActive: true },
      { upsert: true, new: true, runValidators: true }
    );
    categoryMap.set(cat.slug, doc);
  }

  // Upsert products
  const productDocs = [];
  for (const item of PRODUCTS) {
    const catDoc = categoryMap.get(item.categorySlug);
    const slug = createSlug(item.name);
    const { categorySlug: _ignored, ...rest } = item;
    const doc = await Product.findOneAndUpdate(
      { slug },
      { ...rest, slug, category: catDoc._id, isActive: true },
      { upsert: true, new: true, runValidators: true }
    );
    productDocs.push(doc);
  }

  // Seed realistic reviews if none exist yet
  const existingReviews = await Review.countDocuments();
  if (existingReviews === 0) {
    const sampleReviews = [
      { rating: 5, title: 'Surprisingly refined build', comment: 'Arrived quickly in clean packaging. Quality feels well above the price point and blends right into my daily setup.' },
      { rating: 4, title: 'Great everyday value', comment: 'Using this almost every day now. Thoughtful design details and dependable finish.' },
      { rating: 5, title: 'Would buy again', comment: 'Exactly matches the photos and specs. Comfortable, well-made, and feels built to last.' },
    ];
    const reviewers = [customerUser, rohanUser, mayaUser];

    for (let i = 0; i < productDocs.length; i++) {
      const prod = productDocs[i];
      const count = i % 3 === 0 ? 3 : 2;
      let sum = 0;
      for (let r = 0; r < count; r++) {
        const rev = sampleReviews[(i + r) % sampleReviews.length];
        sum += rev.rating;
        await Review.findOneAndUpdate(
          { userId: reviewers[r]._id, productId: prod._id },
          {
            rating: rev.rating,
            title: rev.title,
            comment: rev.comment,
            verifiedPurchase: r === 0,
          },
          { upsert: true, new: true }
        );
      }
      await Product.findByIdAndUpdate(prod._id, {
        rating: Math.round((sum / count) * 10) / 10,
        reviewCount: count,
      });
    }
  }

  // Seed sample orders spread across recent months for genuine analytics charts
  const existingOrders = await Order.countDocuments();
  if (existingOrders === 0) {
    const now = new Date();
    const monthsAgo = (m, day) => {
      const d = new Date(now);
      d.setMonth(d.getMonth() - m);
      d.setDate(Math.min(day, 26));
      return d;
    };

    const seedOrdersSpec = [
      { num: 'SE-2026-100101', user: customerUser, date: monthsAgo(4, 12), status: 'Delivered', payment: 'DEMO_CARD', indices: [0, 4], qtys: [1, 2] },
      { num: 'SE-2026-100102', user: rohanUser, date: monthsAgo(3, 18), status: 'Delivered', payment: 'COD', indices: [2, 8], qtys: [1, 1] },
      { num: 'SE-2026-100103', user: mayaUser, date: monthsAgo(2, 9), status: 'Delivered', payment: 'DEMO_CARD', indices: [12, 16, 20], qtys: [1, 1, 1] },
      { num: 'SE-2026-100104', user: customerUser, date: monthsAgo(1, 14), status: 'Shipped', payment: 'DEMO_CARD', indices: [3, 6], qtys: [1, 1] },
      { num: 'SE-2026-100105', user: rohanUser, date: monthsAgo(0, Math.max(1, now.getDate() - 4)), status: 'Processing', payment: 'COD', indices: [1, 14], qtys: [1, 1] },
      { num: 'SE-2026-100106', user: mayaUser, date: monthsAgo(0, Math.max(1, now.getDate() - 1)), status: 'Pending', payment: 'COD', indices: [11, 23], qtys: [1, 1] },
    ];

    for (const spec of seedOrdersSpec) {
      const orderItems = spec.indices.map((prodIdx, k) => {
        const prod = productDocs[prodIdx % productDocs.length];
        const qty = spec.qtys[k];
        return {
          productId: prod._id,
          name: prod.name,
          slug: prod.slug,
          image: prod.images[0],
          price: prod.price,
          quantity: qty,
          subtotal: Math.round(prod.price * qty * 100) / 100,
        };
      });
      const pricing = calculateOrderPricing(orderItems);
      const estDelivery = new Date(spec.date);
      estDelivery.setDate(estDelivery.getDate() + 5);

      await Order.create({
        orderNumber: spec.num,
        userId: spec.user._id,
        customerInfo: {
          name: spec.user.name,
          email: spec.user.email,
          phone: spec.user.phone || '+1 555 200 3000',
        },
        items: orderItems,
        shippingAddress: {
          street: '420 Mercer Street, Apt 4B',
          city: 'Portland',
          state: 'Oregon',
          postalCode: '97205',
          country: 'United States',
        },
        subtotal: pricing.subtotal,
        shippingFee: pricing.shippingFee,
        discount: pricing.discount,
        totalAmount: pricing.totalAmount,
        paymentMethod: spec.payment,
        paymentStatus: spec.payment === 'DEMO_CARD' || spec.status === 'Delivered' ? 'paid' : 'pending',
        orderStatus: spec.status,
        statusHistory: [
          { status: 'Pending', note: 'Order received.', timestamp: spec.date },
          ...(spec.status !== 'Pending'
            ? [{ status: spec.status, note: `Order moved to ${spec.status}.`, timestamp: spec.date }]
            : []),
        ],
        estimatedDelivery: estDelivery,
        createdAt: spec.date,
        updatedAt: spec.date,
      });
    }
  }

  console.log(`Seed complete:`);
  console.log(`  - Categories: ${await Category.countDocuments()}`);
  console.log(`  - Products:   ${await Product.countDocuments()}`);
  console.log(`  - Reviews:    ${await Review.countDocuments()}`);
  console.log(`  - Orders:     ${await Order.countDocuments()}`);
  console.log(`  - Admin user: ${adminEmail} (password loaded from env)`);
  console.log(`  - Demo user:  ${customerEmail} (password loaded from env)`);

  await mongoose.disconnect();
}

runSeed().catch(async (err) => {
  console.error('Seed failed:', err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
