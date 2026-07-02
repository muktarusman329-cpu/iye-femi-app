'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Package,
  UtensilsCrossed,
  DollarSign,
  MessageSquare,
  Plus,
  Trash2,
  LogOut,
  Edit,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { api, formatPrice, type Food, type Order } from '@/utils/api';
import { useAuthStore } from '@/store/authStore';
import { connectSocket } from '@/utils/socket';
import { fadeInUp } from '@/animations/variants';

type Tab = 'dashboard' | 'orders' | 'foods' | 'chat';

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-400/20 text-yellow-600',
  preparing: 'bg-blue-400/20 text-blue-600',
  out_for_delivery: 'bg-purple-400/20 text-purple-600',
  delivered: 'bg-secondary/20 text-secondary',
  cancelled: 'bg-red-400/20 text-red-400',
};

const playChime = () => {
  if (typeof window === 'undefined') return;
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const playNote = (frequency: number, startTime: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, startTime);
      gain.gain.setValueAtTime(0.15, startTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration);
    };
    const now = ctx.currentTime;
    playNote(523.25, now, 0.4);
    playNote(783.99, now + 0.12, 0.5);
  } catch (err) {
    console.warn('Audio play failed:', err);
  }
};

export default function AdminPage() {
  const router = useRouter();
  const { user, isAdmin, logout } = useAuthStore();
  const [tab, setTab] = useState<Tab>('dashboard');
  const [orders, setOrders] = useState<Order[]>([]);
  const [foods, setFoods] = useState<Food[]>([]);
  const [summary, setSummary] = useState<Record<string, number> | null>(null);
  const [chatSessions, setChatSessions] = useState<Array<{ _id: string; lastMessage: string; senderName: string; unread: number }>>([]);
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<Array<{ _id: string; content: string; sender: string; createdAt: string }>>([]);
  const [chatInput, setChatInput] = useState('');
  const [showFoodForm, setShowFoodForm] = useState(false);
  const [editingFoodId, setEditingFoodId] = useState<string | null>(null);
  const [foodForm, setFoodForm] = useState({
    name: '', description: '', price: '', category: 'Rice', image: '', featured: false, available: true,
  });

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    if (!isAdmin()) {
      router.push('/');
      return;
    }

    loadData();

    const socket = connectSocket();
    socket.emit('adminOnline');
    socket.on('newOrder', (order: Order) => {
      setOrders((prev) => [order, ...prev]);
      toast.success('New order received!');
      playChime();
    });
    socket.on('adminNewMessage', () => {
      api.chat.getSessions().then((res) => setChatSessions(res.data || []));
    });

    return () => {
      socket.off('newOrder');
      socket.off('adminNewMessage');
    };
  }, [user, isAdmin, router]);

  const loadData = async () => {
    try {
      const [ordersRes, foodsRes, summaryRes, sessionsRes] = await Promise.all([
        api.orders.getAll(),
        api.foods.getAll({ available: 'false' }),
        api.orders.getSummary(),
        api.chat.getSessions(),
      ]);
      setOrders(ordersRes.data || []);
      setFoods(foodsRes.data || []);
      setSummary(summaryRes.data || null);
      setChatSessions(sessionsRes.data || []);
    } catch {
      toast.error('Failed to load admin data');
    }
  };

  const updateStatus = async (orderId: string, status: string) => {
    try {
      await api.orders.updateStatus(orderId, status);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, status: status as Order['status'] } : o)));
      toast.success('Status updated');
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleCreateFood = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingFoodId) {
        await api.foods.update(editingFoodId, {
          ...foodForm,
          price: Number(foodForm.price),
        });
        toast.success('Food item updated');
      } else {
        await api.foods.create({
          ...foodForm,
          price: Number(foodForm.price),
        });
        toast.success('Food item added');
      }
      setShowFoodForm(false);
      setEditingFoodId(null);
      setFoodForm({ name: '', description: '', price: '', category: 'Rice', image: '', featured: false, available: true });
      loadData();
    } catch {
      toast.error(editingFoodId ? 'Failed to update food' : 'Failed to add food');
    }
  };

  const handleEditClick = (food: Food) => {
    setEditingFoodId(food._id);
    setFoodForm({
      name: food.name,
      description: food.description,
      price: String(food.price),
      category: food.category,
      image: food.image,
      featured: food.featured,
      available: food.available,
    });
    setShowFoodForm(true);
  };

  const handleToggleAvailable = async (food: Food) => {
    try {
      await api.foods.update(food._id, { available: !food.available });
      toast.success(`${food.name} is now ${!food.available ? 'available' : 'sold out'}`);
      loadData();
    } catch {
      toast.error('Failed to update availability');
    }
  };

  const handleDeleteFood = async (id: string) => {
    if (!confirm('Delete this food item?')) return;
    try {
      await api.foods.delete(id);
      toast.success('Food deleted');
      loadData();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const openChat = async (sessionId: string) => {
    setActiveChat(sessionId);
    const res = await api.chat.getMessages(sessionId);
    setChatMessages(res.data || []);
  };

  const sendAdminReply = async () => {
    if (!activeChat || !chatInput.trim()) return;
    await api.chat.send({
      sessionId: activeChat,
      content: chatInput.trim(),
      sender: 'admin',
      senderName: 'Iya-Femi Admin',
    });
    setChatInput('');
    const res = await api.chat.getMessages(activeChat);
    setChatMessages(res.data || []);
  };

  const tabs = [
    { id: 'dashboard' as Tab, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'orders' as Tab, label: 'Orders', icon: Package },
    { id: 'foods' as Tab, label: 'Menu', icon: UtensilsCrossed },
    { id: 'chat' as Tab, label: 'Chat', icon: MessageSquare },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-muted text-sm">Welcome, {user?.name}</p>
        </div>
        <button
          onClick={() => { logout(); router.push('/login'); }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl glass text-sm hover:bg-red-400/10 text-red-400"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto mb-8 pb-2">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
              tab === id ? 'gradient-primary text-white' : 'glass hover:bg-primary/5'
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {tab === 'dashboard' && summary && (
        <motion.div {...fadeInUp} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Revenue', value: formatPrice(summary.totalRevenue), icon: DollarSign, color: 'text-primary' },
            { label: 'Total Orders', value: summary.totalOrders, icon: Package, color: 'text-secondary' },
            { label: "Today's Revenue", value: formatPrice(summary.todayRevenue), icon: DollarSign, color: 'text-accent' },
            { label: "Today's Orders", value: summary.todayOrders, icon: UtensilsCrossed, color: 'text-primary-light' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="glass-card rounded-2xl p-6">
              <Icon className={`w-8 h-8 ${color} mb-3`} />
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-sm text-muted">{label}</p>
            </div>
          ))}
        </motion.div>
      )}

      {tab === 'orders' && (
        <motion.div {...fadeInUp} className="space-y-4">
          {orders.length === 0 ? (
            <p className="text-center text-muted py-12">No orders yet</p>
          ) : (
            orders.map((order) => (
              <div key={order._id} className="glass-card rounded-2xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                  <div>
                    <p className="font-semibold">{order.customerName}</p>
                    <p className="text-sm text-muted">{order.customerPhone} • {order.deliveryAddress}</p>
                    <p className="text-xs text-muted mt-1">
                      #{order._id.slice(-8)} • {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary">{formatPrice(order.totalAmount)}</p>
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs mt-1 ${statusColors[order.status]}`}>
                      {order.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                </div>
                <div className="text-sm mb-3">
                  {order.items.map((item, i) => (
                    <span key={i} className="mr-3">{item.quantity}x {item.name}</span>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  {(['pending', 'preparing', 'out_for_delivery', 'delivered'] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => updateStatus(order._id, s)}
                      disabled={order.status === s}
                      className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                        order.status === s ? 'gradient-primary text-white' : 'glass hover:bg-primary/10'
                      }`}
                    >
                      {s.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </motion.div>
      )}

      {tab === 'foods' && (
        <motion.div {...fadeInUp}>
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => {
                setShowFoodForm(!showFoodForm);
                if (showFoodForm) {
                  setEditingFoodId(null);
                  setFoodForm({ name: '', description: '', price: '', category: 'Rice', image: '', featured: false, available: true });
                }
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl gradient-primary text-white text-sm font-medium"
            >
              <Plus className="w-4 h-4" /> {editingFoodId ? 'Editing Food Item' : 'Add Food Item'}
            </button>
          </div>

          {showFoodForm && (
            <form onSubmit={handleCreateFood} className="glass-card rounded-2xl p-6 mb-6 grid sm:grid-cols-2 gap-4">
              <h3 className="sm:col-span-2 text-lg font-bold">
                {editingFoodId ? 'Edit Food Item' : 'Add New Food Item'}
              </h3>
              {(['name', 'description', 'price', 'image'] as const).map((field) => (
                <input
                  key={field}
                  required={field !== 'description'}
                  placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
                  value={foodForm[field]}
                  onChange={(e) => setFoodForm({ ...foodForm, [field]: e.target.value })}
                  className="px-4 py-3 rounded-xl glass bg-transparent outline-none text-foreground"
                />
              ))}
              <select
                value={foodForm.category}
                onChange={(e) => setFoodForm({ ...foodForm, category: e.target.value })}
                className="px-4 py-3 rounded-xl glass bg-transparent outline-none text-foreground"
              >
                {['Rice', 'Swallow', 'Soup', 'Grills', 'Drinks', 'Snacks', 'Combo'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <div className="flex flex-wrap gap-6 items-center">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={foodForm.featured}
                    onChange={(e) => setFoodForm({ ...foodForm, featured: e.target.checked })}
                    className="accent-primary"
                  />
                  Featured item
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={foodForm.available}
                    onChange={(e) => setFoodForm({ ...foodForm, available: e.target.checked })}
                    className="accent-primary"
                  />
                  Available (In Stock)
                </label>
              </div>
              <div className="sm:col-span-2 flex gap-3 pt-2">
                <button type="submit" className="flex-1 py-3 rounded-xl gradient-primary text-white font-medium">
                  {editingFoodId ? 'Update Food Item' : 'Save Food Item'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowFoodForm(false);
                    setEditingFoodId(null);
                    setFoodForm({ name: '', description: '', price: '', category: 'Rice', image: '', featured: false, available: true });
                  }}
                  className="px-6 py-3 rounded-xl glass hover:bg-primary/5 font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {foods.map((food) => (
              <div key={food._id} className="glass-card rounded-2xl p-4 flex justify-between items-start">
                <div className="space-y-1">
                  <p className="font-semibold">{food.name}</p>
                  <p className="text-primary font-bold text-sm">{formatPrice(food.price)}</p>
                  <p className="text-xs text-muted">{food.category}</p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                      food.available ? 'bg-secondary/15 text-secondary' : 'bg-red-400/15 text-red-400'
                    }`}>
                      {food.available ? 'Available' : 'Sold Out'}
                    </span>
                    {food.featured && (
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-accent/25 text-foreground/80">
                        Featured
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <button
                    onClick={() => handleToggleAvailable(food)}
                    className={`p-2 rounded-lg text-xs font-semibold border ${
                      food.available 
                        ? 'border-red-400/20 text-red-400 hover:bg-red-400/10' 
                        : 'border-secondary/20 text-secondary hover:bg-secondary/10'
                    }`}
                    title={food.available ? 'Mark as Sold Out' : 'Mark as Available'}
                  >
                    {food.available ? 'Sold Out' : 'Restock'}
                  </button>
                  <button 
                    onClick={() => handleEditClick(food)} 
                    className="p-2 text-primary hover:bg-primary/10 rounded-lg border border-primary/20"
                    title="Edit Item"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDeleteFood(food._id)} 
                    className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg border border-red-400/20"
                    title="Delete Item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {tab === 'chat' && (
        <motion.div {...fadeInUp} className="grid lg:grid-cols-3 gap-4 min-h-[400px]">
          <div className="glass-card rounded-2xl p-4 space-y-2 overflow-y-auto max-h-[500px]">
            <h3 className="font-semibold mb-3">Conversations</h3>
            {chatSessions.length === 0 ? (
              <p className="text-muted text-sm">No messages yet</p>
            ) : (
              chatSessions.map((s) => (
                <button
                  key={s._id}
                  onClick={() => openChat(s._id)}
                  className={`w-full text-left p-3 rounded-xl transition-all ${
                    activeChat === s._id ? 'bg-primary/10' : 'hover:bg-primary/5'
                  }`}
                >
                  <div className="flex justify-between">
                    <span className="font-medium text-sm">{s.senderName}</span>
                    {s.unread > 0 && (
                      <span className="w-5 h-5 rounded-full gradient-primary text-white text-xs flex items-center justify-center">
                        {s.unread}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted truncate">{s.lastMessage}</p>
                </button>
              ))
            )}
          </div>

          <div className="lg:col-span-2 glass-card rounded-2xl flex flex-col">
            {activeChat ? (
              <>
                <div className="flex-1 p-4 overflow-y-auto space-y-3 max-h-[400px]">
                  {chatMessages.map((msg) => (
                    <div key={msg._id} className={`flex ${msg.sender === 'admin' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] px-3 py-2 rounded-2xl text-sm ${
                        msg.sender === 'admin' ? 'gradient-primary text-white' : 'glass'
                      }`}>
                        {msg.content}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-3 border-t border-white/10 flex gap-2">
                  <input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendAdminReply()}
                    placeholder="Type reply..."
                    className="flex-1 px-3 py-2 rounded-xl glass bg-transparent outline-none text-sm"
                  />
                  <button onClick={sendAdminReply} className="px-4 py-2 rounded-xl gradient-primary text-white text-sm">
                    Send
                  </button>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-muted text-sm">
                Select a conversation
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
