
export enum Category {
  COMPONENT = 'Component',
  PROJECT = 'Ready-made Project',
  TOOL = 'Tool'
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  codFee?: number;   // Extra charge for Cash on Delivery
  onlineFee?: number; // Extra charge (or discount if negative) for Online Payment
  category: Category;
  images: string[]; // Changed from single image to array
  stock: number;
  specs: string[]; 
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Address {
  fullName: string;
  hostelBlock: string; // Line 1
  roomNumber: string;  // Line 2
  phone: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: 'user' | 'admin';
  phone?: string;
  hostelBlock?: string;
  address?: Address; // Changed from addresses[] to single optional address
  wishlist?: string[]; // Array of product IDs
}

export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface Order {
  id: string;
  userId: string;
  userName: string;
  items: CartItem[];
  totalAmount: number;
  paymentMethod: 'COD' | 'ONLINE';
  status: OrderStatus;
  date: string;
  deliveryAddress: Address; // Changed to Address object
  contactNumber: string;
  expectedDeliveryDate?: string; // New field
}

export interface SiteSettings {
  adminPhone: string;
}

export interface Ad {
  id: string;
  title: string;
  quote: string;
  description: string;
  cta: string;
  link: string; // URL path or filter action identifier
  type: 'image' | 'video' | 'gradient';
  source: string; // URL or tailwind gradient classes
  icon: string;
}

export const ADMIN_PHONE_NUMBER = "919876543210"; // Default fallback
