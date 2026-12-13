export type CuisineCategory =
  | 'All'
  | 'Wood-Fired Pizza'
  | 'Ramen & Broth'
  | 'Artisan Bowls'
  | 'Smash Burgers'
  | 'Bakery & Matcha'
  | 'Shared Feasts';

export type DietaryTag = 'Vegetarian' | 'Spicy' | 'Gluten-Free' | 'Dairy-Free';

export type DeliveryMode = 'delivery' | 'pickup';

export type PaymentMethod = 'card' | 'apple_pay' | 'cod';

export type OrderStage =
  | 'confirmed'
  | 'preparing'
  | 'en_route'
  | 'delivered';

export interface DishOption {
  id: string;
  label: string;
  priceDelta: number;
}

export interface DishAddOn {
  id: string;
  label: string;
  price: number;
}

export interface MenuItem {
  id: string;
  kitchenId: string;
  kitchenName: string;
  name: string;
  description: string;
  price: number;
  calories: number;
  prepMinutes: number;
  category: Exclude<CuisineCategory, 'All'>;
  dietary: DietaryTag[];
  featuredTag?: string;
  image: string;
  options: DishOption[];
  addOns: DishAddOn[];
}

export interface Kitchen {
  id: string;
  name: string;
  neighborhood: string;
  cuisine: Exclude<CuisineCategory, 'All'>;
  tagline: string;
  story: string;
  rating: number;
  reviewCount: number;
  etaMin: number;
  etaMax: number;
  deliveryFee: number;
  startingPrice: number;
  featuredTag?: string;
  image: string;
  signatureDishId: string;
}

export interface CartItem {
  cartItemId: string;
  dish: MenuItem;
  selectedOption: DishOption;
  selectedAddOns: DishAddOn[];
  quantity: number;
  notes: string;
  unitPrice: number;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  mode: DeliveryMode;
  address: string;
  customerName: string;
  customerPhone: string;
  instructions: string;
  paymentMethod: PaymentMethod;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  serviceFee: number;
  discount: number;
  tip: number;
  total: number;
  stage: OrderStage;
  etaMinutes: number;
  courierName: string;
}

export interface NeighborhoodPreset {
  id: string;
  label: string;
  address: string;
  etaOffset: number;
}
