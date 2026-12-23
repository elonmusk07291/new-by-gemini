
import { Product, Order, Category, User, OrderStatus, SiteSettings, Ad, ADMIN_PHONE_NUMBER, Address } from '../types';

// --- Mock Data Initialization ---
const INITIAL_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Arduino Uno R3',
    description: 'The standard microcontroller board for beginner projects.',
    price: 450,
    codFee: 20,
    onlineFee: 0,
    category: Category.COMPONENT,
    images: [
      'https://picsum.photos/seed/arduino/400/400',
      'https://picsum.photos/seed/arduino2/400/400', 
      'https://picsum.photos/seed/arduino3/400/400'
    ],
    stock: 50,
    specs: ['ATmega328P', '5V Operating Voltage', '14 Digital I/O Pins']
  },
  {
    id: '2',
    name: 'Smart Dustbin Project',
    description: 'Complete ready-made project with ultrasonic sensors and servo.',
    price: 1200,
    codFee: 50,
    onlineFee: 10,
    category: Category.PROJECT,
    images: ['https://picsum.photos/seed/dustbin/400/400'],
    stock: 5,
    specs: ['Includes Code', 'Fully Assembled', 'Battery Included']
  },
  {
    id: '3',
    name: 'Jumper Wires (Male-Male)',
    description: 'Pack of 65 jumper wires for breadboarding.',
    price: 120,
    codFee: 10,
    category: Category.COMPONENT,
    images: ['https://picsum.photos/seed/wires/400/400'],
    stock: 100,
    specs: ['Various Lengths', 'Multi-color']
  }
];

const INITIAL_ADS: Ad[] = [
  {
    id: '1',
    title: "Fastest Campus Delivery",
    quote: '"Time is money. We save both."',
    description: "Get your orders delivered to your hostel within 4-5 days.",
    cta: "Shop Now",
    link: "/#store",
    type: 'gradient',
    source: "from-emerald-600 to-teal-800",
    icon: "🚚"
  },
  {
    id: '2',
    title: "Electronic Components",
    quote: '"Big things have small beginnings."',
    description: "Sensors, wires, boards, and motors. Everything you need to build.",
    cta: "View Components",
    link: "filter:Component",
    type: 'gradient',
    source: "from-blue-700 to-indigo-800",
    icon: "🔌"
  },
  {
    id: '3',
    title: "Ready-Made Projects",
    quote: '"Stand on the shoulders of giants."',
    description: "Running late? Buy fully assembled projects with code included.",
    cta: "Browse Projects",
    link: "filter:Ready-made Project",
    type: 'gradient',
    source: "from-orange-600 to-red-700",
    icon: "🤖"
  },
  {
    id: '4',
    title: "Need a New Idea?",
    quote: '"Creativity is intelligence having fun."',
    description: "Stuck? Let our AI suggest unique project themes for you.",
    cta: "Try AI Generator",
    link: "/ideas",
    type: 'gradient',
    source: "from-purple-700 to-pink-600",
    icon: "🧠"
  }
];

// --- LocalStorage Helpers ---

const STORAGE_KEYS = {
  PRODUCTS: 'campus_products',
  ORDERS: 'campus_orders',
  CURRENT_USER: 'campus_current_user',
  USERS_DB: 'campus_users_db',
  SETTINGS: 'campus_settings',
  ADS: 'campus_ads'
};

export const dataService = {
  // Settings
  getSettings: (): SiteSettings => {
    const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (stored) return JSON.parse(stored);
    return { adminPhone: ADMIN_PHONE_NUMBER };
  },

  saveSettings: (settings: SiteSettings) => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  },

  // Ads
  getAds: (): Ad[] => {
    const stored = localStorage.getItem(STORAGE_KEYS.ADS);
    if (!stored) {
      localStorage.setItem(STORAGE_KEYS.ADS, JSON.stringify(INITIAL_ADS));
      return INITIAL_ADS;
    }
    return JSON.parse(stored);
  },

  saveAd: (ad: Ad) => {
    const ads = dataService.getAds();
    const existingIndex = ads.findIndex(a => a.id === ad.id);
    if (existingIndex >= 0) {
      ads[existingIndex] = ad;
    } else {
      ads.push(ad);
    }
    localStorage.setItem(STORAGE_KEYS.ADS, JSON.stringify(ads));
  },

  deleteAd: (id: string) => {
    const ads = dataService.getAds().filter(a => a.id !== id);
    localStorage.setItem(STORAGE_KEYS.ADS, JSON.stringify(ads));
  },

  // Products
  getProducts: (): Product[] => {
    const stored = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    if (!stored) {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
      return INITIAL_PRODUCTS;
    }
    const parsed = JSON.parse(stored);
    return parsed.map((p: any) => ({
      ...p,
      images: Array.isArray(p.images) ? p.images : (p.image ? [p.image] : [])
    }));
  },

  saveProduct: (product: Product) => {
    const products = dataService.getProducts();
    const existingIndex = products.findIndex(p => p.id === product.id);
    if (existingIndex >= 0) {
      products[existingIndex] = product;
    } else {
      products.push(product);
    }
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  },

  deleteProduct: (id: string) => {
    const products = dataService.getProducts().filter(p => p.id !== id);
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  },

  // Orders
  getOrders: (): Order[] => {
    const stored = localStorage.getItem(STORAGE_KEYS.ORDERS);
    let orders = stored ? JSON.parse(stored) : [];
    orders = orders.map((o: any) => ({
      ...o,
      items: o.items.map((i: any) => ({
        ...i,
        images: Array.isArray(i.images) ? i.images : (i.image ? [i.image] : [])
      }))
    }));
    return orders;
  },

  getOrderById: (id: string): Order | undefined => {
    return dataService.getOrders().find(o => o.id === id);
  },

  getUserOrders: (userId: string): Order[] => {
    const orders = dataService.getOrders();
    return orders.filter(o => o.userId === userId);
  },

  placeOrder: (order: Order) => {
    const orders = dataService.getOrders();
    
    // Set default expected delivery date (current date + 5 days) if not set
    if (!order.expectedDeliveryDate) {
        const date = new Date();
        date.setDate(date.getDate() + 5);
        order.expectedDeliveryDate = date.toISOString();
    }

    orders.unshift(order); // Add to top
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  },

  updateOrderStatus: (orderId: string, status: OrderStatus) => {
    const orders = dataService.getOrders();
    const index = orders.findIndex(o => o.id === orderId);
    if (index !== -1) {
      orders[index].status = status;
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    }
  },

  updateOrderExpectedDate: (orderId: string, dateStr: string) => {
    const orders = dataService.getOrders();
    const index = orders.findIndex(o => o.id === orderId);
    if (index !== -1) {
      orders[index].expectedDeliveryDate = dateStr;
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    }
  },

  cancelOrder: (orderId: string) => {
    const orders = dataService.getOrders();
    const index = orders.findIndex(o => o.id === orderId);
    if (index !== -1) {
      if (orders[index].status === 'Pending') {
        orders[index].status = 'Cancelled';
        localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
      }
    }
  },

  // Auth
  getCurrentUser: (): User | null => {
    const stored = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return stored ? JSON.parse(stored) : null;
  },

  registerUser: (user: User): boolean => {
    const usersDbStr = localStorage.getItem(STORAGE_KEYS.USERS_DB);
    const users: User[] = usersDbStr ? JSON.parse(usersDbStr) : [];
    
    if (users.find(u => u.email === user.email)) {
        return false; // User exists
    }
    
    users.push(user);
    localStorage.setItem(STORAGE_KEYS.USERS_DB, JSON.stringify(users));
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    return true;
  },

  loginUser: (email: string, password?: string): User | null => {
     const usersDbStr = localStorage.getItem(STORAGE_KEYS.USERS_DB);
     const users: User[] = usersDbStr ? JSON.parse(usersDbStr) : [];

     if (email === 'admin@campus.com') {
         const adminUser: User = { id: 'admin', name: 'Administrator', email, role: 'admin' };
         localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(adminUser));
         return adminUser;
     }

     const user = users.find(u => u.email === email && (password ? u.password === password : true));
     if (user) {
         localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
         return user;
     }
     return null;
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  },

  // Wishlist
  toggleWishlist: (userId: string, productId: string) => {
    const usersDbStr = localStorage.getItem(STORAGE_KEYS.USERS_DB);
    const users: User[] = usersDbStr ? JSON.parse(usersDbStr) : [];
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) return null;
    
    const user = users[userIndex];
    const wishlist = user.wishlist || [];
    const prodIndex = wishlist.indexOf(productId);
    
    if (prodIndex === -1) {
      wishlist.push(productId);
    } else {
      wishlist.splice(prodIndex, 1);
    }
    
    user.wishlist = wishlist;
    users[userIndex] = user;
    localStorage.setItem(STORAGE_KEYS.USERS_DB, JSON.stringify(users));
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    return user;
  },

  // User Data Update - Updated for Single Address
  saveUserAddress: (user: User, address: Address) => {
      const usersDbStr = localStorage.getItem(STORAGE_KEYS.USERS_DB);
      let users: User[] = usersDbStr ? JSON.parse(usersDbStr) : [];
      
      const userIndex = users.findIndex(u => u.id === user.id);
      
      const updatedUser = { ...user, address };

      if (userIndex !== -1) {
          // Update the single address in DB
          users[userIndex].address = address;
          localStorage.setItem(STORAGE_KEYS.USERS_DB, JSON.stringify(users));
      }
      
      // Update current user session
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(updatedUser));
      return updatedUser;
  }
};

// --- Gemini Service (via server-side proxy) ---
export const geminiService = {
  generateIdeaTitles: async (domain: string, theme: string, context: string): Promise<string[]> => {
    try {
      const response = await fetch('/api/ideas/titles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain, theme, context }),
      });
      const data = await response.json();
      if (Array.isArray(data?.titles)) {
        return data.titles;
      }
      return ["Failed to generate ideas. Please try again."];
    } catch (error) {
      console.error("Gemini Error:", error);
      return ["Failed to generate ideas. Please try again."];
    }
  },

  generateProjectDetail: async (title: string): Promise<string> => {
    try {
      const response = await fetch('/api/ideas/detail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
      });
      const data = await response.json();
      if (typeof data?.html === 'string') {
        return data.html;
      }
      return "<p>Failed to load project details.</p>";
    } catch (error) {
      console.error("Gemini Details Error:", error);
      return "<p>Failed to load project details.</p>";
    }
  }
};
