
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { HomePage, ProductDetailPage, IdeasPage, CheckoutPage, LoginPage, RegisterPage, OrderHistoryPage, ProfilePage, OrderSuccessPage, OrderDetailPage, WishlistPage } from './components/StorePages';
import { AdminDashboard } from './components/AdminPages';
import { dataService } from './services/dataService';
import { Product, CartItem, User, Order, Address } from './types'; // Added Address

// --- Notification Toast Component ---

const NotificationToast: React.FC<{ message: string; type: 'success' | 'error'; onClose: () => void }> = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000); // Auto close after 3 seconds
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`fixed top-24 right-4 z-[100] bg-white border-l-4 ${type === 'success' ? 'border-green-500' : 'border-red-500'} shadow-2xl rounded-r-lg p-4 flex items-start gap-3 animate-slide-up min-w-[300px]`}>
       <div className={`${type === 'success' ? 'text-green-500' : 'text-red-500'}`}>
          {type === 'success' ? (
             <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
             </svg>
          ) : (
             <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm-1.72 6.97a.75.75 0 10-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 101.06 1.06L12 13.06l1.72 1.72a.75.75 0 101.06-1.06L13.06 12l1.72-1.72a.75.75 0 10-1.06-1.06L12 10.94l-1.72-1.72z" clipRule="evenodd" />
             </svg>
          )}
       </div>
       <div className="flex-1">
          <h3 className="font-bold text-gray-900">{type === 'success' ? 'Success' : 'Error'}</h3>
          <p className="text-sm text-gray-600 mt-1">{message}</p>
       </div>
       <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
             <path fillRule="evenodd" d="M5.47 5.47a.75.75 0 011.06 0L12 10.94l5.47-5.47a.75.75 0 111.06 1.06L13.06 12l5.47 5.47a.75.75 0 11-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 01-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 010-1.06z" clipRule="evenodd" />
          </svg>
       </button>
    </div>
  );
};

// --- Shared Layout Components ---

const Navbar: React.FC<{
  cartCount: number;
  wishlistCount: number;
  user: User | null;
  onLogout: () => void;
}> = ({ cartCount, wishlistCount, user, onLogout }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location]);

  const isHomePage = location.pathname === '/';
  const showBackButton = !isHomePage;

  return (
    <nav className="bg-white/90 backdrop-blur-md text-slate-900 shadow-md sticky top-0 z-50 border-b border-gray-100 transition-all">
      <div className="max-w-[1600px] mx-auto px-4 py-3">
        <div className="flex justify-between items-center h-10">
          
          {/* Left Side: Back Button & Logo */}
          <div className="flex items-center gap-4">
            {showBackButton && (
              <button 
                onClick={() => navigate(-1)} 
                className="flex items-center gap-1 text-slate-600 hover:text-blue-600 font-semibold text-sm transition-colors px-2 py-1.5 rounded-lg hover:bg-gray-100"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                </svg>
                <span className="hidden md:inline">Back</span>
              </button>
            )}

            <Link to="/" className="flex items-center gap-2 group z-50">
              <span className="text-xl md:text-2xl font-extrabold tracking-tight leading-none text-slate-900">
                Campus<span className="text-blue-600">Tech</span>
              </span>
            </Link>
          </div>

          {/* Right Side: Desktop Menu */}
          <div className="hidden md:flex items-center gap-2">
            <Link to="/" className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${isHomePage ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-gray-50 hover:text-slate-900'}`}>
              Store
            </Link>

            <Link to="/ideas" className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${location.pathname === '/ideas' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-gray-50 hover:text-slate-900'}`}>
              Project Ideas
            </Link>

            {user && user.role === 'user' && (
              <Link to="/orders" className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${location.pathname === '/orders' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-gray-50 hover:text-slate-900'}`}>
                My Orders
              </Link>
            )}

            <Link to="/wishlist" className="group relative px-4 py-2 flex items-center">
              <div className="relative">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={`w-6 h-6 transition-colors ${location.pathname === '/wishlist' ? 'text-red-500' : 'text-slate-600 group-hover:text-red-500'}`}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
                </svg>
                {wishlistCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center shadow-sm border-2 border-white">
                    {wishlistCount}
                    </span>
                )}
              </div>
            </Link>
            
            <Link to="/cart" className="group relative px-4 py-2 flex items-center">
              <div className="relative">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={`w-6 h-6 transition-colors ${location.pathname === '/cart' ? 'text-blue-600' : 'text-slate-600 group-hover:text-blue-600'}`}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                </svg>
                {cartCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center shadow-sm border-2 border-white">
                    {cartCount}
                    </span>
                )}
              </div>
            </Link>

            {user?.role === 'admin' && (
               <Link to="/admin" className="ml-2 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-md transition">
                  Admin
               </Link>
            )}

            <div className="w-px h-6 bg-gray-200 mx-2"></div>

            {user ? (
              <div className="flex items-center gap-3">
                <Link to="/profile" className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-md hover:shadow-lg transition">
                  {user.name[0].toUpperCase()}
                </Link>
                <button onClick={onLogout} className="text-sm font-semibold text-gray-500 hover:text-red-500 transition">Logout</button>
              </div>
            ) : (
              <Link to="/login" className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-sm font-bold transition-all shadow hover:shadow-md active:scale-95">
                Login
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-4 md:hidden">
             <Link to="/cart" className="relative p-1">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6 text-slate-800">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center shadow-sm border border-white">
                  {cartCount}
                </span>
              )}
            </Link>
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-slate-800 focus:outline-none"
            >
              {isMenuOpen ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {isMenuOpen && (
          <div className="md:hidden pt-4 pb-2 border-t border-gray-100 mt-3 animate-fade-in bg-white rounded-lg shadow-xl absolute left-4 right-4 top-16 px-4 z-50">
            <div className="flex flex-col space-y-2">
              <Link to="/" className="text-slate-600 hover:text-blue-600 font-bold py-2 flex items-center gap-3">
                 Home
              </Link>
              <Link to="/ideas" className="text-slate-600 hover:text-blue-600 font-bold py-2 flex items-center gap-3">
                 Project Ideas
              </Link>
              <Link to="/wishlist" className="text-slate-600 hover:text-blue-600 font-bold py-2 flex items-center gap-3">
                 My Wishlist ({wishlistCount})
              </Link>
              {user && user.role === 'user' && (
                <Link to="/orders" className="text-slate-600 hover:text-blue-600 font-bold py-2 flex items-center gap-3">
                   My Orders
                </Link>
              )}
              {user?.role === 'admin' && (
                <Link to="/admin" className="text-slate-600 hover:text-blue-600 font-bold py-2 flex items-center gap-3">
                   Admin Panel
                </Link>
              )}
              
              <div className="pt-3 mt-2 border-t border-gray-100 flex items-center justify-between pb-2">
                 {user ? (
                   <div className="flex items-center justify-between w-full">
                     <div className="flex items-center gap-3">
                       <Link to="/profile" className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm">
                          {user.name[0].toUpperCase()}
                       </Link>
                       <span className="text-sm font-bold text-slate-900">{user.name}</span>
                     </div>
                     <button onClick={onLogout} className="text-xs text-red-500 font-bold border border-red-100 px-3 py-1 rounded-full">Logout</button>
                   </div>
                 ) : (
                   <Link to="/login" className="w-full text-center bg-blue-600 text-white py-2 rounded-lg font-bold shadow-sm">
                     Login / Register
                   </Link>
                 )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

const Footer = () => (
  <footer className="bg-white border-t border-gray-200 text-slate-600 py-10 mt-auto">
    <div className="max-w-[1600px] mx-auto px-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 text-center md:text-left">
        <div className="col-span-1 md:col-span-2">
           <div className="flex items-center justify-center md:justify-start gap-2 mb-4">
             <div className="bg-blue-600 p-1.5 rounded-lg text-white">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                  <path fillRule="evenodd" d="M14.615 1.595a.75.75 0 01.359.852L12.982 9.75h7.268a.75.75 0 01.548 1.262l-10.5 11.25a.75.75 0 01-1.272-.71l1.992-7.302H3.75a.75.75 0 01-.548-1.262l10.5-11.25a.75.75 0 01.913-.143z" clipRule="evenodd" />
                </svg>
             </div>
             <span className="text-lg font-extrabold text-slate-900">Campus<span className="text-blue-600">Tech</span></span>
           </div>
           <p className="text-sm text-gray-500 max-w-sm mx-auto md:mx-0">
             Empowering student innovators with high-quality components, tools, and ready-made projects. Delivered right to your hostel doorstep.
           </p>
        </div>
        <div>
          <h3 className="text-slate-900 font-bold mb-4">Quick Links</h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/" className="hover:text-blue-600 transition">Store</Link></li>
            <li><Link to="/ideas" className="hover:text-blue-600 transition">Project Ideas</Link></li>
            <li><Link to="/cart" className="hover:text-blue-600 transition">My Cart</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-slate-900 font-bold mb-4">Support</h3>
          <ul className="space-y-2 text-sm">
             <li><a href="#" className="hover:text-blue-600 transition">Contact Admin</a></li>
             <li><a href="#" className="hover:text-blue-600 transition">Shipping Policy</a></li>
             <li><a href="#" className="hover:text-blue-600 transition">Returns</a></li>
          </ul>
        </div>
      </div>
      <div className="pt-8 border-t border-gray-100 text-center text-sm text-gray-400">
        <p>&copy; {new Date().getFullYear()} Campus Tech. All rights reserved.</p>
      </div>
    </div>
  </footer>
);

const CartPage: React.FC<{ cart: CartItem[], updateQty: (id: string, d: number) => void }> = ({ cart, updateQty }) => {
  const navigate = useNavigate();
  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto py-24 text-center px-4">
        <div className="inline-flex items-center justify-center w-24 h-24 bg-gray-100 rounded-full mb-6 text-gray-400">
           <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12">
             <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
           </svg>
        </div>
        <h2 className="text-3xl font-bold mb-4 text-gray-800">Your cart is empty</h2>
        <p className="text-gray-500 mb-8 text-lg">Looks like you haven't added any components yet.</p>
        <Link to="/" className="text-white bg-blue-600 px-8 py-3 rounded-xl font-semibold hover:bg-blue-700 transition shadow-lg inline-block hover:-translate-y-1">Start Shopping</Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto px-4 py-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-8 text-gray-900">Shopping Cart</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-4">
          {cart.map(item => (
            <div key={item.id} className="flex gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition">
              <img src={item.images[0]} alt={item.name} className="w-20 h-20 md:w-24 md:h-24 object-cover rounded-lg bg-gray-50 border" />
              <div className="flex-1 flex flex-col justify-between">
                <div>
                    <h3 className="font-bold text-base md:text-lg text-gray-800 line-clamp-1">{item.name}</h3>
                    <p className="text-gray-500 text-xs md:text-sm">₹{item.price} per unit</p>
                </div>
                <div className="flex items-center gap-3 bg-gray-50 w-fit rounded-full px-2 py-1 border border-gray-200 mt-2">
                    <button onClick={() => updateQty(item.id, -1)} className="w-6 h-6 md:w-8 md:h-8 flex items-center justify-center rounded-full bg-white hover:bg-gray-200 font-bold shadow-sm transition">-</button>
                    <span className="font-semibold text-gray-700 w-4 text-center text-sm">{item.quantity}</span>
                    <button onClick={() => updateQty(item.id, 1)} className="w-6 h-6 md:w-8 md:h-8 flex items-center justify-center rounded-full bg-white hover:bg-gray-200 font-bold shadow-sm transition">+</button>
                </div>
              </div>
              <div className="text-right font-bold text-base md:text-lg text-slate-900">
                ₹{item.price * item.quantity}
              </div>
            </div>
          ))}
        </div>
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 h-fit">
          <h3 className="text-xl font-bold mb-6">Order Summary</h3>
          <div className="flex justify-between mb-4 text-gray-600">
            <span>Subtotal</span>
            <span>₹{subtotal}</span>
          </div>
          <div className="text-xs text-gray-400 mb-6 pb-6 border-b border-gray-100">
            * Delivery & Payment fees calculated at checkout.
          </div>
          <div className="flex justify-between mb-6 font-bold text-2xl text-slate-900">
            <span>Total</span>
            <span>₹{subtotal}</span>
          </div>
          <button
            onClick={() => navigate('/checkout')}
            className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-slate-800 transition shadow-lg active:scale-95"
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

// --- App Wrapper to Provide Navigation Context ---

const AppContent: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  const navigate = useNavigate();

  // Initialize Data
  useEffect(() => {
    const u = dataService.getCurrentUser();
    setUser(u);
    if (u) setWishlist(u.wishlist || []);
    setProducts(dataService.getProducts());
    setOrders(dataService.getOrders());
  }, []);

  const handleLogin = (email: string, pass: string) => {
    const foundUser = dataService.loginUser(email, pass);
    if (foundUser) {
        setUser(foundUser);
        setWishlist(foundUser.wishlist || []);
    } else {
        alert("Invalid credentials. Try admin@campus.com / (no pass) or register.");
    }
  };

  const handleRegister = (newUser: User) => {
    const success = dataService.registerUser(newUser);
    if (success) {
        setUser(newUser);
        setWishlist([]);
        alert("Account created successfully!");
    } else {
        alert("User already exists with this email.");
    }
  };

  const handleUpdateProfile = (updatedUser: User) => {
    localStorage.setItem('campus_current_user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  const handleLogout = () => {
    dataService.logout();
    setUser(null);
    setWishlist([]);
    navigate('/');
  };

  const handleToggleWishlist = (product: Product) => {
    if (!user) {
      setNotification({ message: 'Login to add to wishlist', type: 'error' });
      return;
    }
    const updatedUser = dataService.toggleWishlist(user.id, product.id);
    if (updatedUser) {
      setUser(updatedUser);
      setWishlist(updatedUser.wishlist || []);
      const added = updatedUser.wishlist?.includes(product.id);
      setNotification({ message: added ? 'Added to wishlist' : 'Removed from wishlist', type: 'success' });
    }
  };

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) {
        return prev.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setNotification({ message: 'Added to cart', type: 'success' });
  };

  const handleBuyNow = (product: Product) => {
    addToCart(product);
    navigate('/checkout');
  };

  const updateCartQty = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) return { ...item, quantity: Math.max(0, item.quantity + delta) };
      return item;
    }).filter(i => i.quantity > 0));
  };

  const refreshData = () => {
    setProducts(dataService.getProducts());
    setOrders(dataService.getOrders());
  };

  const handlePlaceOrder = (details: { address: string; phone: string; payment: string; fullAddress: Address }) => {
    if (!user) return;
    
    const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const fees = cart.reduce((acc, item) => {
        if (details.payment === 'COD') return acc + ((item.codFee || 0) * item.quantity);
        if (details.payment === 'ONLINE') return acc + ((item.onlineFee || 0) * item.quantity);
        return acc;
    }, 0);
    const total = subtotal + fees;

    const newOrder: Order = {
      id: Date.now().toString(),
      userId: user.id,
      userName: user.name,
      items: [...cart],
      totalAmount: total,
      paymentMethod: details.payment as any,
      status: 'Pending',
      date: new Date().toISOString(),
      // Fix: Use fullAddress object instead of address string
      deliveryAddress: details.fullAddress,
      contactNumber: details.phone
    };

    dataService.placeOrder(newOrder);
    setOrders(dataService.getOrders());
    setCart([]); 
    
    // Show success notification and redirect
    setNotification({ message: 'Order placed successfully!', type: 'success' });
    navigate(`/order-confirmation/${newOrder.id}`);
  };

  const handleCancelOrder = (orderId: string) => {
    if(window.confirm("Are you sure you want to cancel this order?")) {
      dataService.cancelOrder(orderId);
      setOrders(dataService.getOrders());
      setNotification({ message: 'Order cancelled.', type: 'success' });
    }
  };

  const handleViewProduct = (p: Product) => {
    navigate(`/product/${p.id}`);
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {notification && (
        <NotificationToast 
          message={notification.message} 
          type={notification.type} 
          onClose={() => setNotification(null)} 
        />
      )}
      
      <Navbar 
        cartCount={cart.reduce((a, b) => a + b.quantity, 0)} 
        wishlistCount={wishlist.length}
        user={user} 
        onLogout={handleLogout} 
      />

      <main className="flex-grow">
        <Routes>
          <Route path="/" element={
            <HomePage
                products={products}
                wishlist={wishlist}
                onAddToCart={addToCart}
                onBuyNow={handleBuyNow}
                onViewProduct={handleViewProduct}
                onToggleWishlist={handleToggleWishlist}
            />
          } />
          <Route path="/product/:id" element={
            <ProductDetailPage
                allProducts={products}
                wishlist={wishlist}
                onAddToCart={addToCart}
                onBuyNow={handleBuyNow}
                onViewProduct={handleViewProduct}
                onToggleWishlist={handleToggleWishlist}
            />
          } />
          <Route path="/wishlist" element={
            <WishlistPage 
                products={products} 
                wishlist={wishlist} 
                onAddToCart={addToCart} 
                onBuyNow={handleBuyNow} 
                onViewProduct={handleViewProduct}
                onToggleWishlist={handleToggleWishlist}
            />
          } />
          <Route path="/cart" element={<CartPage cart={cart} updateQty={updateCartQty} />} />
          <Route path="/checkout" element={
              user ? <CheckoutPage cart={cart} user={user} onPlaceOrder={handlePlaceOrder} onUpdateUser={handleUpdateProfile} /> : <Navigate to="/login" />
          } />
          <Route path="/order-confirmation/:id" element={
              user ? <OrderSuccessPage /> : <Navigate to="/login" />
          } />
          <Route path="/orders" element={
              user ? <OrderHistoryPage orders={user.role === 'admin' ? orders : orders.filter(o => o.userId === user.id)} onCancel={handleCancelOrder} /> : <Navigate to="/login" />
          } />
          <Route path="/order/:id" element={
              user ? <OrderDetailPage orders={user.role === 'admin' ? orders : orders.filter(o => o.userId === user.id)} /> : <Navigate to="/login" />
          } />
          <Route path="/profile" element={
            user ? <ProfilePage user={user} onUpdate={handleUpdateProfile} /> : <Navigate to="/login" />
          } />
          <Route path="/ideas" element={<IdeasPage />} />
          <Route path="/login" element={
            user ? <Navigate to="/" /> : <LoginPage onLogin={handleLogin} />
          } />
          <Route path="/register" element={
            user ? <Navigate to="/" /> : <RegisterPage onRegister={handleRegister} />
          } />
          <Route path="/admin" element={
            user?.role === 'admin' ? (
              <AdminDashboard products={products} orders={orders} onRefresh={refreshData} />
            ) : (
              <div className="text-center py-20 text-red-500">Access Denied. Admins only.</div>
            )
          } />
        </Routes>
      </main>

      <Footer />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <AppContent />
    </Router>
  );
};

export default App;
