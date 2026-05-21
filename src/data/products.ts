export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  image: string;
  description: string;
  inStock: boolean;
  rating: number;
  reviews: number;
}

export const PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Wireless Headphones',
    price: 89.99,
    category: 'Electronics',
    image: 'https://picsum.photos/seed/headphones/400/220',
    description: 'Premium noise-cancelling wireless headphones with 30-hour battery life and superior sound quality.',
    inStock: true,
    rating: 4.5,
    reviews: 2341,
  },
  {
    id: '2',
    name: 'Ergonomic Desk Chair',
    price: 349.99,
    category: 'Furniture',
    image: 'https://picsum.photos/seed/chair2024/400/220',
    description: 'Lumbar support, adjustable armrests, and breathable mesh back for all-day comfort.',
    inStock: true,
    rating: 4.7,
    reviews: 891,
  },
  {
    id: '3',
    name: 'Mechanical Keyboard',
    price: 129.99,
    category: 'Electronics',
    image: 'https://picsum.photos/seed/keyboard2024/400/220',
    description: 'Full-size mechanical keyboard with RGB backlighting and tactile key switches.',
    inStock: false,
    rating: 4.3,
    reviews: 1567,
  },
  {
    id: '4',
    name: 'Smart Water Bottle',
    price: 39.99,
    category: 'Health',
    image: 'https://picsum.photos/seed/bottle2024/400/220',
    description: 'Tracks your hydration goals and glows to remind you to drink water throughout the day.',
    inStock: true,
    rating: 4.1,
    reviews: 432,
  },
  {
    id: '5',
    name: 'Portable Power Bank',
    price: 59.99,
    category: 'Electronics',
    image: 'https://picsum.photos/seed/powerbank2024/400/220',
    description: '20,000mAh capacity supports fast charging for multiple devices simultaneously.',
    inStock: true,
    rating: 4.6,
    reviews: 3102,
  },
  {
    id: '6',
    name: 'Anti-Fatigue Desk Mat',
    price: 49.99,
    category: 'Furniture',
    image: 'https://picsum.photos/seed/deskmat2024/400/220',
    description: 'Thick cushioned mat with beveled edges reduces fatigue during long standing sessions.',
    inStock: true,
    rating: 4.4,
    reviews: 678,
  },
  {
    id: '7',
    name: 'Running Shoes',
    price: 119.99,
    category: 'Sports',
    image: 'https://picsum.photos/seed/shoes2024/400/220',
    description: 'Lightweight and responsive cushioning engineered for everyday performance running.',
    inStock: true,
    rating: 4.8,
    reviews: 4521,
  },
  {
    id: '8',
    name: 'Coffee Bean Grinder',
    price: 74.99,
    category: 'Kitchen',
    image: 'https://picsum.photos/seed/grinder2024/400/220',
    description: 'Conical burr grinder with 15 precision grind settings from espresso to French press.',
    inStock: false,
    rating: 4.5,
    reviews: 1234,
  },
];

export const CATEGORIES = ['All', 'Electronics', 'Furniture', 'Health', 'Sports', 'Kitchen'] as const;
export type Category = (typeof CATEGORIES)[number];
