export const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export const CANCELLABLE_STATUSES = ['Pending', 'Confirmed', 'Processing'];

export const FREE_SHIPPING_THRESHOLD = 75;

export const SORT_OPTIONS = [
  { value: 'popularity', label: 'Popularity' },
  { value: 'newest', label: 'Newest Arrivals' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
];

export const CATEGORY_IMAGE_MAP = {
  electronics: '/images/prod-speaker.jpg',
  fashion: '/images/cat-fashion.jpg',
  'home-and-living': '/images/cat-home.jpg',
  accessories: '/images/cat-accessories.jpg',
  lifestyle: '/images/cat-lifestyle.jpg',
  sports: '/images/cat-sports.jpg',
};
