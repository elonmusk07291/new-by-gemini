
import React, { useState, useEffect } from 'react';
import { Product, Order, Category, OrderStatus, SiteSettings, Ad } from '../types';
import { dataService } from '../services/dataService';

interface AdminProps {
  products: Product[];
  orders: Order[];
  onRefresh: () => void;
}

export const AdminDashboard: React.FC<AdminProps> = ({ products, orders, onRefresh }) => {
  const [activeTab, setActiveTab] = useState<'orders' | 'inventory' | 'ads' | 'settings'>('orders');

  const handleStatusChange = (orderId: string, newStatus: OrderStatus) => {
    dataService.updateOrderStatus(orderId, newStatus);
    onRefresh();
  };

  const handleDateChange = (orderId: string, dateStr: string) => {
    dataService.updateOrderExpectedDate(orderId, dateStr);
    onRefresh();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <div className="text-sm text-gray-500 hidden md:block">Manage store & orders</div>
      </div>

      <div className="flex space-x-4 mb-6 border-b border-gray-200 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-3 px-4 font-medium transition-colors whitespace-nowrap ${activeTab === 'orders' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Orders ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab('inventory')}
          className={`pb-3 px-4 font-medium transition-colors whitespace-nowrap ${activeTab === 'inventory' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Inventory ({products.length})
        </button>
        <button
          onClick={() => setActiveTab('ads')}
          className={`pb-3 px-4 font-medium transition-colors whitespace-nowrap ${activeTab === 'ads' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Ads Manager
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`pb-3 px-4 font-medium transition-colors whitespace-nowrap ${activeTab === 'settings' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Settings
        </button>
      </div>

      <div className="animate-fade-in">
        {activeTab === 'orders' ? (
          <OrdersTable orders={orders} onStatusChange={handleStatusChange} onDateChange={handleDateChange} />
        ) : activeTab === 'inventory' ? (
          <InventoryManager products={products} onUpdate={onRefresh} />
        ) : activeTab === 'ads' ? (
          <AdsManager />
        ) : (
          <SettingsManager />
        )}
      </div>
    </div>
  );
};

const SettingsManager: React.FC = () => {
    const [settings, setSettings] = useState<SiteSettings>({ adminPhone: '' });
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        setSettings(dataService.getSettings());
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        dataService.saveSettings(settings);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    return (
        <div className="max-w-2xl bg-white p-6 md:p-8 rounded-xl border border-gray-200 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Store Configuration</h2>
            <form onSubmit={handleSubmit}>
                <div className="mb-6">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">WhatsApp Support Number</label>
                    <p className="text-xs text-gray-500 mb-2">Orders tracking links will direct users to this number.</p>
                    <input 
                        className="input-primary" 
                        value={settings.adminPhone} 
                        onChange={e => setSettings({...settings, adminPhone: e.target.value})} 
                        placeholder="e.g. 919876543210"
                    />
                </div>
                <div className="flex items-center gap-4">
                   <button type="submit" className="btn-primary">Save Settings</button>
                   {saved && <span className="text-green-600 font-bold text-sm">Settings Saved!</span>}
                </div>
            </form>
        </div>
    );
};

const AdsManager: React.FC = () => {
  const [ads, setAds] = useState<Ad[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<Ad>>({
    title: '', quote: '', description: '', cta: 'Shop Now', link: '', type: 'gradient', source: 'from-blue-600 to-purple-600', icon: '✨'
  });

  useEffect(() => {
    setAds(dataService.getAds());
  }, [isAdding]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title) return;
    
    const ad: Ad = {
      id: editId || Date.now().toString(),
      title: form.title!,
      quote: form.quote || '',
      description: form.description || '',
      cta: form.cta || 'Learn More',
      link: form.link || '/',
      type: (form.type as any) || 'gradient',
      source: form.source || '',
      icon: form.icon || '✨'
    };
    
    dataService.saveAd(ad);
    setAds(dataService.getAds());
    resetForm();
  };

  const handleEdit = (ad: Ad) => {
    setForm({ ...ad });
    setEditId(ad.id);
    setIsAdding(true);
  };

  const handleDelete = (id: string) => {
    if(window.confirm("Delete this ad?")) {
      dataService.deleteAd(id);
      setAds(dataService.getAds());
    }
  };

  const resetForm = () => {
    setIsAdding(false);
    setEditId(null);
    setForm({ title: '', quote: '', description: '', cta: 'Shop Now', link: '', type: 'gradient', source: 'from-blue-600 to-purple-600', icon: '✨' });
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800">Carousel Ads</h2>
        <button
          onClick={() => { isAdding ? resetForm() : setIsAdding(true) }}
          className={`${isAdding ? 'bg-gray-500' : 'bg-blue-600'} text-white px-5 py-2 rounded-lg font-bold transition`}
        >
          {isAdding ? 'Cancel' : '+ New Ad'}
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-gray-200 shadow-lg mb-8 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Title</label>
              <input required className="input-primary" value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Ad Headline" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Icon (Emoji)</label>
              <input className="input-primary" value={form.icon} onChange={e => setForm({...form, icon: e.target.value})} placeholder="e.g. 🚀" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Background Type</label>
              <select className="input-primary" value={form.type} onChange={e => setForm({...form, type: e.target.value as any})}>
                <option value="gradient">Gradient (Tailwind Classes)</option>
                <option value="image">Image URL</option>
                <option value="video">Video URL (mp4/webm)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Source (URL or Classes)</label>
              <input className="input-primary" value={form.source} onChange={e => setForm({...form, source: e.target.value})} placeholder={form.type === 'gradient' ? 'from-red-500 to-blue-500' : 'https://example.com/media.jpg'} />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Quote</label>
              <input className="input-primary" value={form.quote} onChange={e => setForm({...form, quote: e.target.value})} placeholder="Short inspiring quote" />
            </div>
             <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Button Text</label>
              <input className="input-primary" value={form.cta} onChange={e => setForm({...form, cta: e.target.value})} placeholder="e.g. Shop Now" />
            </div>
             <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Link / Action</label>
              <input className="input-primary" value={form.link} onChange={e => setForm({...form, link: e.target.value})} placeholder="e.g. /ideas or filter:Component" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-gray-700 mb-1">Description</label>
              <textarea className="input-primary" rows={2} value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Ad details..." />
            </div>
          </div>
          <button type="submit" className="w-full btn-primary mt-6">{editId ? 'Update Ad' : 'Create Ad'}</button>
        </form>
      )}

      <div className="grid gap-4">
        {ads.map(ad => (
          <div key={ad.id} className="bg-white p-4 rounded-xl border border-gray-200 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-4">
               <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl bg-gray-100`}>
                 {ad.icon}
               </div>
               <div>
                 <h4 className="font-bold text-gray-900">{ad.title}</h4>
                 <p className="text-xs text-gray-500">{ad.type} • {ad.cta}</p>
               </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleEdit(ad)} className="text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded text-sm font-bold">Edit</button>
              <button onClick={() => handleDelete(ad.id)} className="text-red-600 hover:bg-red-50 px-3 py-1.5 rounded text-sm font-bold">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const OrdersTable: React.FC<{ 
  orders: Order[], 
  onStatusChange: (id: string, s: OrderStatus) => void,
  onDateChange: (id: string, d: string) => void
}> = ({ orders, onStatusChange, onDateChange }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredOrders = orders.filter(order => 
    order.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
    order.userName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatAddress = (addr: any) => {
    if (typeof addr === 'string') return addr;
    if (!addr) return 'N/A';
    return `${addr.fullName}, ${addr.roomNumber}, ${addr.hostelBlock}`;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gray-50/50">
        <div className="relative w-full max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
            </div>
            <input 
                type="text" 
                className="input-primary pl-10" 
                placeholder="Search by Order ID or Customer Name..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
        <div className="text-sm text-gray-500 font-medium whitespace-nowrap">
            Found {filteredOrders.length} orders
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Order Details</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Items</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Fulfillment</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredOrders.map((order) => {
              const addressStr = formatAddress(order.deliveryAddress);
              return (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-bold text-gray-900">#{order.id.slice(-6)}</div>
                    <div className="text-sm text-gray-600">{order.userName}</div>
                    <div className="text-xs text-gray-400">{new Date(order.date).toLocaleDateString()}</div>
                    <div className="text-xs mt-1 text-blue-600">{order.contactNumber}</div>
                    <div className="text-xs mt-1 text-gray-500 truncate max-w-xs" title={addressStr}>
                        {addressStr}
                    </div>
                  </td>
                  <td className="px-6 py-4 min-w-[200px]">
                    <ul className="list-disc list-inside text-sm text-gray-600">
                      {order.items.map(i => (
                        <li key={i.id} className="truncate max-w-[200px]">{i.name} <span className="text-gray-400">x{i.quantity}</span></li>
                      ))}
                    </ul>
                    <div className="mt-2 text-sm font-bold text-gray-900">Total: ₹{order.totalAmount} <span className="text-xs font-normal text-gray-500">({order.paymentMethod})</span></div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="mb-2">
                       <span className="text-xs font-bold text-gray-500 uppercase block mb-1">Status</span>
                       <select
                        value={order.status}
                        onChange={(e) => onStatusChange(order.id, e.target.value as OrderStatus)}
                        className={`text-xs font-bold py-1 px-2 rounded border focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer ${
                            order.status === 'Delivered' ? 'bg-green-50 text-green-700 border-green-200' :
                            order.status === 'Cancelled' ? 'bg-red-50 text-red-700 border-red-200' :
                            order.status === 'Processing' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                            order.status === 'Shipped' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                            'bg-yellow-50 text-yellow-700 border-yellow-200'
                        }`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                    <div>
                        <span className="text-xs font-bold text-gray-500 uppercase block mb-1">Expected Delivery</span>
                        <input 
                          type="date" 
                          className="text-xs border border-gray-300 rounded px-2 py-1"
                          value={order.expectedDeliveryDate ? order.expectedDeliveryDate.split('T')[0] : ''}
                          onChange={(e) => onDateChange(order.id, new Date(e.target.value).toISOString())}
                        />
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                      <button onClick={() => window.open(`https://wa.me/${order.contactNumber}`, '_blank')} className="text-green-600 hover:bg-green-50 px-3 py-1.5 rounded text-xs font-bold border border-green-200 flex items-center gap-1">
                         <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.463 1.065 2.876 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>
                         Chat
                      </button>
                  </td>
                </tr>
              );
            })}
            {filteredOrders.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-gray-400">
                    {searchTerm ? 'No orders found matching your search.' : 'No orders found.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const InventoryManager: React.FC<{ products: Product[], onUpdate: () => void }> = ({ products, onUpdate }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [imageInputType, setImageInputType] = useState<'url' | 'file'>('url');
  const [currentImageInput, setCurrentImageInput] = useState('');
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '', category: Category.COMPONENT, price: 0, codFee: 0, onlineFee: 0, description: '', images: [], stock: 0, specs: []
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (reader.result) {
            setFormData(prev => ({ ...prev, images: [...(prev.images || []), reader.result as string] }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddImageUrl = () => {
    if (currentImageInput.trim()) {
        setFormData(prev => ({ ...prev, images: [...(prev.images || []), currentImageInput.trim()] }));
        setCurrentImageInput('');
    }
  };

  const handleRemoveImage = (index: number) => {
    setFormData(prev => ({
        ...prev,
        images: prev.images?.filter((_, i) => i !== index)
    }));
  };

  const resetForm = () => {
    setIsAdding(false);
    setEditId(null);
    setFormData({ name: '', category: Category.COMPONENT, price: 0, codFee: 0, onlineFee: 0, description: '', images: [], stock: 0, specs: [] });
    setCurrentImageInput('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.price) return;
    const finalImages = (formData.images && formData.images.length > 0) ? formData.images : ['https://via.placeholder.com/400'];

    const product: Product = {
      id: editId || Date.now().toString(),
      name: formData.name!,
      description: formData.description || '',
      price: Number(formData.price),
      codFee: Number(formData.codFee || 0),
      onlineFee: Number(formData.onlineFee || 0),
      category: formData.category as Category,
      images: finalImages,
      stock: Number(formData.stock),
      specs: formData.specs || []
    };

    dataService.saveProduct(product);
    resetForm();
    onUpdate();
  };

  const handleEdit = (product: Product) => {
    setFormData({ ...product });
    setEditId(product.id);
    setIsAdding(true);
    const formEl = document.getElementById('inventory-form');
    if (formEl) formEl.scrollIntoView({ behavior: 'smooth' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id: string) => {
    if(window.confirm("Delete this product?")) {
      dataService.deleteProduct(id);
      onUpdate();
    }
  };

  return (
    <div>
      <div className="flex justify-end mb-6">
        <button
          onClick={() => {
             if (isAdding) resetForm();
             else setIsAdding(true);
          }}
          className={`${isAdding ? 'bg-gray-500 hover:bg-gray-600' : 'bg-blue-600 hover:bg-blue-700'} text-white px-5 py-2.5 rounded-lg transition shadow-sm font-medium flex items-center gap-2`}
        >
          {isAdding ? 'Cancel' : '+ Add Product'}
        </button>
      </div>

      {isAdding && (
        <form id="inventory-form" onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-gray-200 shadow-lg mb-8 animate-fade-in relative overflow-hidden">
          <div className={`absolute top-0 left-0 w-1 h-full ${editId ? 'bg-yellow-400' : 'bg-blue-600'}`}></div>
          <h3 className="text-lg font-bold text-gray-800 mb-6">{editId ? 'Edit Product' : 'Add New Product'}</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
              <input required className="input-primary" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. Arduino Uno" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select className="input-primary" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value as Category})}>
                {Object.values(Category).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Stock Quantity</label>
              <input type="number" className="input-primary" value={formData.stock || ''} onChange={e => setFormData({...formData, stock: parseInt(e.target.value)})} placeholder="0" />
            </div>

            <div className="md:col-span-2 border-t border-gray-100 my-2 pt-4">
              <h4 className="text-sm font-bold text-gray-900 mb-3">Pricing & Fees</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                   <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase">Base Price (₹)</label>
                   <input required type="number" className="input-primary" value={formData.price || ''} onChange={e => setFormData({...formData, price: parseFloat(e.target.value)})} placeholder="0.00" />
                </div>
                <div>
                   <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase">COD Fee (₹)</label>
                   <input type="number" className="input-primary" value={formData.codFee || ''} onChange={e => setFormData({...formData, codFee: parseFloat(e.target.value)})} placeholder="Optional fee" />
                </div>
                <div>
                   <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase">Online Fee (₹)</label>
                   <input type="number" className="input-primary" value={formData.onlineFee || ''} onChange={e => setFormData({...formData, onlineFee: parseFloat(e.target.value)})} placeholder="Optional fee" />
                </div>
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Product Images</label>
              <div className="flex flex-col sm:flex-row gap-2 mb-4">
                 <div className="flex bg-gray-100 p-1 rounded-lg w-fit">
                    <button type="button" onClick={() => setImageInputType('url')} className={`px-3 py-1.5 text-sm rounded-md transition ${imageInputType === 'url' ? 'bg-white shadow text-blue-600 font-bold' : 'text-gray-500'}`}>URL</button>
                    <button type="button" onClick={() => setImageInputType('file')} className={`px-3 py-1.5 text-sm rounded-md transition ${imageInputType === 'file' ? 'bg-white shadow text-blue-600 font-bold' : 'text-gray-500'}`}>Upload</button>
                 </div>
                 
                 <div className="flex-1 flex gap-2">
                    {imageInputType === 'url' ? (
                       <>
                         <input 
                            className="input-primary py-1.5" 
                            value={currentImageInput} 
                            onChange={e => setCurrentImageInput(e.target.value)} 
                            placeholder="https://example.com/image.jpg" 
                            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddImageUrl())}
                         />
                         <button type="button" onClick={handleAddImageUrl} className="bg-slate-900 text-white px-4 rounded-lg font-bold hover:bg-slate-800 transition">Add</button>
                       </>
                    ) : (
                       <label className="flex-1 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer hover:bg-gray-50 transition p-2">
                          <span className="text-gray-500 text-sm font-medium">Click to choose file</span>
                          <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                       </label>
                    )}
                 </div>
              </div>

              {formData.images && formData.images.length > 0 ? (
                <div className="grid grid-cols-4 md:grid-cols-6 gap-3">
                    {formData.images.map((img, idx) => (
                        <div key={idx} className="relative group aspect-square rounded-lg border border-gray-200 overflow-hidden bg-gray-50">
                            <img src={img} alt="Product" className="w-full h-full object-cover" />
                            <button 
                                type="button" 
                                onClick={() => handleRemoveImage(idx)}
                                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition shadow-sm hover:bg-red-600"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                                  <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                                </svg>
                            </button>
                        </div>
                    ))}
                </div>
              ) : (
                <div className="text-center py-6 bg-gray-50 rounded-lg border border-dashed border-gray-200 text-gray-400 text-sm">
                    No images added yet.
                </div>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea className="input-primary" rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Product details..." />
            </div>
          </div>
          <button type="submit" className={`w-full btn-primary ${editId ? 'bg-yellow-500 hover:bg-yellow-600 text-black' : ''}`}>
             {editId ? 'Update Product' : 'Save Product'}
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {products.map(p => (
          <div key={p.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex gap-4 hover:shadow-md transition group">
            <img src={p.images[0]} alt={p.name} className="w-20 h-20 md:w-24 md:h-24 object-cover rounded-lg bg-gray-50 border border-gray-100" />
            <div className="flex-1 flex flex-col justify-between">
              <div>
                <h4 className="font-bold text-gray-800 line-clamp-1 text-sm md:text-base">{p.name}</h4>
                <div className="flex items-center gap-2 mt-1">
                    <span className="text-sm font-semibold text-slate-900">₹{p.price}</span>
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full whitespace-nowrap">{p.stock} in stock</span>
                </div>
                {(p.codFee || 0) > 0 && <div className="text-xs text-orange-600 mt-1">+₹{p.codFee} COD Fee</div>}
                {p.images.length > 1 && <div className="text-xs text-blue-600 mt-1 font-medium">{p.images.length} images</div>}
              </div>
              
              <div className="flex items-center gap-2 mt-2">
                 <button onClick={() => handleEdit(p)} className="flex-1 bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-bold py-1.5 rounded transition">
                    Edit
                 </button>
                 <button onClick={() => handleDelete(p.id)} className="flex-1 bg-red-50 text-red-500 hover:bg-red-100 text-xs font-bold py-1.5 rounded transition">
                    Delete
                 </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
