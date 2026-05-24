import React, { useState, useMemo } from 'react';
import {
  Receipt, Search, ChevronDown, ChevronUp,
  TrendingUp, ShoppingBag, Banknote, Smartphone, Clock,
  Pencil, Trash2, Plus, X, Check, CalendarDays, PlusCircle, Minus
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatCurrency } from '../utils/helpers';
import type { Order, PaymentType, CartItem } from '../types';
import {
  format, parseISO, isToday, isYesterday,
  startOfWeek, isWithinInterval, endOfWeek, startOfMonth, endOfMonth
} from 'date-fns';

type FilterPeriod = 'today' | 'yesterday' | 'week' | 'month' | 'date' | 'all';
type FilterPayment = 'all' | PaymentType;

const paymentColor = (type: PaymentType) => {
  if (type === 'Cash') return 'text-green-400 bg-green-400/10';
  if (type === 'UPI') return 'text-blue-400 bg-blue-400/10';
  if (type === 'Split') return 'text-cyan-400 bg-cyan-400/10';
  return 'text-purple-400 bg-purple-400/10';
};

const paymentAmount = (order: Order, type: 'cash' | 'upi' | 'credit') => {
  if (order.paymentBreakdown) return order.paymentBreakdown[type] || 0;
  if (type === 'cash' && order.paymentType === 'Cash') return order.total;
  if (type === 'upi' && order.paymentType === 'UPI') return order.total;
  if (type === 'credit' && order.paymentType === 'Credit') return order.total;
  return 0;
};

const formatOrderDate = (dateStr: string, timestamp: string) => {
  try {
    const date = parseISO(dateStr);
    if (isToday(date)) return `Today, ${format(parseISO(timestamp), 'h:mm a')}`;
    if (isYesterday(date)) return `Yesterday, ${format(parseISO(timestamp), 'h:mm a')}`;
    return format(date, 'd MMM yyyy');
  } catch { return dateStr; }
};

const EditOrderModal: React.FC<{ order: Order; onClose: () => void }> = ({ order, onClose }) => {
  const { updateOrder } = useStore();
  const [paymentType, setPaymentType] = useState<PaymentType>(order.paymentType);
  const [discount, setDiscount] = useState(order.discount);
  const [customerName, setCustomerName] = useState(order.customerName || '');
  const subtotal = order.items.reduce((s, ci) => s + ci.menuItem.sellingPrice * ci.quantity, 0);
  const total = Math.max(0, subtotal - discount);
  const save = () => {
    updateOrder(order.id, { paymentType, discount, total, customerName: customerName || undefined });
    onClose();
  };
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-end justify-center" onClick={onClose}>
      <div className="bg-stone-900 border border-stone-700 rounded-t-3xl w-full max-w-md p-5 pb-8" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-white font-bold text-lg">Edit Order #{order.id.slice(0,6).toUpperCase()}</h3>
          <button onClick={onClose} className="text-stone-400 hover:text-white"><X size={20} /></button>
        </div>
        <div className="bg-stone-800 rounded-2xl p-3 mb-4 space-y-2">
          {order.items.map((ci, i) => (
            <div key={i} className="flex items-center gap-2 text-sm">
              <span>{ci.menuItem.emoji}</span>
              <span className="flex-1 text-stone-200">{ci.menuItem.name} x {ci.quantity}</span>
              <span className="text-stone-400">{formatCurrency(ci.menuItem.sellingPrice * ci.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="mb-4">
          <label className="text-stone-400 text-xs font-semibold mb-1.5 block">Customer Name</label>
          <input value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Customer ka naam..." className="w-full bg-stone-800 border border-stone-700 rounded-xl px-3 py-2.5 text-white text-sm outline-none focus:border-amber-600" />
        </div>
        <div className="mb-4">
          <label className="text-stone-400 text-xs font-semibold mb-1.5 block">Payment Type</label>
          <div className="flex gap-2">
            {(['Cash', 'UPI', 'Credit'] as PaymentType[]).map(pt => (
              <button key={pt} onClick={() => setPaymentType(pt)} className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${paymentType === pt ? 'bg-amber-600 text-white' : 'bg-stone-800 text-stone-400 border border-stone-700'}`}>{pt}</button>
            ))}
          </div>
        </div>
        <div className="mb-5">
          <label className="text-stone-400 text-xs font-semibold mb-1.5 block">Discount (Rs.)</label>
          <input type="number" value={discount} onChange={e => setDiscount(Math.max(0, Number(e.target.value)))} className="w-full bg-stone-800 border border-stone-700 rounded-xl px-3 py-2.5 text-white text-sm outline-none focus:border-amber-600" />
        </div>
        <div className="flex justify-between items-center bg-stone-800 rounded-xl px-4 py-3 mb-5">
          <span className="text-stone-400 text-sm">New Total</span>
          <span className="text-amber-400 font-bold text-lg">{formatCurrency(total)}</span>
        </div>
        <button onClick={save} className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 transition-all">
          <Check size={18} /> Save Changes
        </button>
      </div>
    </div>
  );
};

const AddPastOrderModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { menuItems, addPastOrder } = useStore();
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [paymentType, setPaymentType] = useState<PaymentType>('Cash');
  const [customerName, setCustomerName] = useState('');
  const [discount, setDiscount] = useState(0);
  const [items, setItems] = useState<CartItem[]>([]);
  const [showItemPicker, setShowItemPicker] = useState(false);
  const [itemSearch, setItemSearch] = useState('');
  const subtotal = items.reduce((s, ci) => s + ci.menuItem.sellingPrice * ci.quantity, 0);
  const total = Math.max(0, subtotal - discount);
  const addItem = (menuItem: typeof menuItems[0]) => {
    setItems(prev => {
      const existing = prev.find(ci => ci.menuItem.id === menuItem.id);
      if (existing) return prev.map(ci => ci.menuItem.id === menuItem.id ? { ...ci, quantity: ci.quantity + 1 } : ci);
      return [...prev, { menuItem, quantity: 1, discount: 0 }];
    });
    setShowItemPicker(false);
    setItemSearch('');
  };
  const changeQty = (id: string, delta: number) => {
    setItems(prev => prev.map(ci => ci.menuItem.id === id ? { ...ci, quantity: ci.quantity + delta } : ci).filter(ci => ci.quantity > 0));
  };
  const save = () => {
    if (items.length === 0) return;
    addPastOrder({ items, date, paymentType, customerName: customerName || undefined, discount, subtotal, total });
    onClose();
  };
  const filtered = menuItems.filter(m => !itemSearch || m.name.toLowerCase().includes(itemSearch.toLowerCase()));
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-end justify-center" onClick={onClose}>
      <div className="bg-stone-900 border border-stone-700 rounded-t-3xl w-full max-w-md p-5 pb-8 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-white font-bold text-lg">Add Past Order</h3>
          <button onClick={onClose} className="text-stone-400 hover:text-white"><X size={20} /></button>
        </div>
        <div className="mb-4">
          <label className="text-stone-400 text-xs font-semibold mb-1.5 block">Date</label>
          <input type="date" value={date} max={format(new Date(), 'yyyy-MM-dd')} onChange={e => setDate(e.target.value)} className="w-full bg-stone-800 border border-stone-700 rounded-xl px-3 py-2.5 text-white text-sm outline-none focus:border-amber-600" />
        </div>
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-stone-400 text-xs font-semibold">Items</label>
            <button onClick={() => setShowItemPicker(p => !p)} className="flex items-center gap-1 text-amber-400 text-xs font-semibold"><PlusCircle size={14} /> Add Item</button>
          </div>
          {showItemPicker && (
            <div className="bg-stone-800 border border-stone-700 rounded-2xl p-2 mb-2">
              <input type="text" placeholder="Item search karo..." value={itemSearch} onChange={e => setItemSearch(e.target.value)} className="w-full bg-stone-700 rounded-xl px-3 py-2 text-white text-sm outline-none mb-2" />
              <div className="max-h-40 overflow-y-auto space-y-1">
                {filtered.map(m => (
                  <button key={m.id} onClick={() => addItem(m)} className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-stone-700 text-left transition-colors">
                    <span>{m.emoji}</span>
                    <span className="flex-1 text-stone-200 text-sm">{m.name}</span>
                    <span className="text-amber-400 text-sm font-semibold">{formatCurrency(m.sellingPrice)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {items.length > 0 ? (
            <div className="bg-stone-800 rounded-2xl p-3 space-y-2">
              {items.map(ci => (
                <div key={ci.menuItem.id} className="flex items-center gap-2">
                  <span>{ci.menuItem.emoji}</span>
                  <span className="flex-1 text-stone-200 text-sm">{ci.menuItem.name}</span>
                  <div className="flex items-center gap-2">
                    <button onClick={() => changeQty(ci.menuItem.id, -1)} className="w-6 h-6 rounded-full bg-stone-700 flex items-center justify-center text-white"><Minus size={12} /></button>
                    <span className="text-white text-sm w-4 text-center">{ci.quantity}</span>
                    <button onClick={() => changeQty(ci.menuItem.id, 1)} className="w-6 h-6 rounded-full bg-amber-600 flex items-center justify-center text-white"><Plus size={12} /></button>
                    <span className="text-stone-400 text-sm w-14 text-right">{formatCurrency(ci.menuItem.sellingPrice * ci.quantity)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-stone-800 rounded-2xl p-4 text-center text-stone-500 text-sm">Koi item nahi add kiya</div>
          )}
        </div>
        <div className="mb-4">
          <label className="text-stone-400 text-xs font-semibold mb-1.5 block">Customer Name (optional)</label>
          <input value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Customer ka naam..." className="w-full bg-stone-800 border border-stone-700 rounded-xl px-3 py-2.5 text-white text-sm outline-none focus:border-amber-600" />
        </div>
        <div className="mb-4">
          <label className="text-stone-400 text-xs font-semibold mb-1.5 block">Payment Type</label>
          <div className="flex gap-2">
            {(['Cash', 'UPI', 'Credit'] as PaymentType[]).map(pt => (
              <button key={pt} onClick={() => setPaymentType(pt)} className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${paymentType === pt ? 'bg-amber-600 text-white' : 'bg-stone-800 text-stone-400 border border-stone-700'}`}>{pt}</button>
            ))}
          </div>
        </div>
        <div className="mb-4">
          <label className="text-stone-400 text-xs font-semibold mb-1.5 block">Discount (Rs.)</label>
          <input type="number" value={discount} onChange={e => setDiscount(Math.max(0, Number(e.target.value)))} className="w-full bg-stone-800 border border-stone-700 rounded-xl px-3 py-2.5 text-white text-sm outline-none focus:border-amber-600" />
        </div>
        <div className="flex justify-between items-center bg-stone-800 rounded-xl px-4 py-3 mb-5">
          <span className="text-stone-400 text-sm">Total</span>
          <span className="text-amber-400 font-bold text-lg">{formatCurrency(total)}</span>
        </div>
        <button onClick={save} disabled={items.length === 0} className="w-full bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-white font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 transition-all">
          <Plus size={18} /> Add Order
        </button>
      </div>
    </div>
  );
};

const OrderCard: React.FC<{ order: Order; index: number }> = ({ order, index }) => {
  const { deleteOrder } = useStore();
  const [expanded, setExpanded] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  return (
    <>
      {editOpen && <EditOrderModal order={order} onClose={() => setEditOpen(false)} />}
      <div className="bg-stone-800/80 border border-stone-700/40 rounded-2xl overflow-hidden" style={{ animationDelay: `${index * 30}ms` }}>
        <button onClick={() => setExpanded(e => !e)} className="w-full flex items-center gap-3 p-3.5 text-left active:bg-stone-700/30 transition-colors">
          <div className="w-10 h-10 rounded-xl bg-amber-600/20 border border-amber-600/30 flex items-center justify-center shrink-0">
            <Receipt size={17} className="text-amber-400" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
              <span className="text-white font-semibold text-sm">#{order.id.slice(0,6).toUpperCase()}</span>
              <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${paymentColor(order.paymentType)}`}>{order.paymentType === 'Split' ? 'Cash+UPI' : order.paymentType}</span>
              {order.customerName && <span className="text-stone-400 text-xs truncate max-w-[80px]">· {order.customerName}</span>}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-stone-400 text-xs">{formatOrderDate(order.date, order.timestamp)}</span>
              <span className="text-stone-600 text-xs">·</span>
              <span className="text-stone-400 text-xs">{order.items.reduce((s, i) => s + i.quantity, 0)} items</span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="text-right">
              <div className="text-amber-400 font-bold text-base">{formatCurrency(order.total)}</div>
              {order.discount > 0 && <div className="text-stone-500 text-xs line-through">{formatCurrency(order.subtotal)}</div>}
            </div>
            <div className="text-stone-500">{expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</div>
          </div>
        </button>
        {expanded && (
          <div className="border-t border-stone-700/50 px-3.5 pb-3.5 pt-3">
            <div className="space-y-2 mb-3">
              {order.items.map((ci, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-base">{ci.menuItem.emoji}</span>
                  <div className="flex-1"><span className="text-stone-200 text-sm">{ci.menuItem.name}</span><span className="text-stone-500 text-xs ml-2">x {ci.quantity}</span></div>
                  <span className="text-stone-300 text-sm font-medium">{formatCurrency(ci.menuItem.sellingPrice * ci.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="pt-2 border-t border-stone-700/50 space-y-1 mb-3">
              <div className="flex justify-between text-sm"><span className="text-stone-400">Subtotal</span><span className="text-stone-300">{formatCurrency(order.subtotal)}</span></div>
              {order.discount > 0 && <div className="flex justify-between text-sm"><span className="text-stone-400">Discount</span><span className="text-green-400">- {formatCurrency(order.discount)}</span></div>}
              <div className="flex justify-between font-bold"><span className="text-white">Total</span><span className="text-amber-400">{formatCurrency(order.total)}</span></div>
              {order.paymentType === 'Split' && order.paymentBreakdown && (
                <div className="flex justify-between text-xs text-cyan-300">
                  <span>Cash {formatCurrency(order.paymentBreakdown.cash || 0)}</span>
                  <span>UPI {formatCurrency(order.paymentBreakdown.upi || 0)}</span>
                </div>
              )}
            </div>
            {!confirmDelete ? (
              <div className="flex gap-2">
                <button onClick={() => setEditOpen(true)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-blue-600/20 border border-blue-600/30 text-blue-400 text-sm font-semibold hover:bg-blue-600/30 transition-all">
                  <Pencil size={14} /> Edit
                </button>
                <button onClick={() => setConfirmDelete(true)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-red-600/20 border border-red-600/30 text-red-400 text-sm font-semibold hover:bg-red-600/30 transition-all">
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            ) : (
              <div className="bg-red-900/30 border border-red-600/30 rounded-xl p-3">
                <div className="text-red-300 text-sm font-semibold mb-2 text-center">Pakka delete karna hai?</div>
                <div className="flex gap-2">
                  <button onClick={() => setConfirmDelete(false)} className="flex-1 py-2 rounded-xl bg-stone-700 text-stone-300 text-sm font-semibold">Cancel</button>
                  <button onClick={() => deleteOrder(order.id)} className="flex-1 py-2 rounded-xl bg-red-600 text-white text-sm font-semibold">Haan, Delete</button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export const SalesHistory: React.FC = () => {
  const { orders } = useStore();
  const [period, setPeriod] = useState<FilterPeriod>('today');
  const [payFilter, setPayFilter] = useState<FilterPayment>('all');
  const [search, setSearch] = useState('');
  const [customDate, setCustomDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [showAddPast, setShowAddPast] = useState(false);

  const filtered = useMemo(() => {
    let result = [...orders].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    const now = new Date();
    if (period === 'today') result = result.filter(o => isToday(parseISO(o.date)));
    else if (period === 'yesterday') result = result.filter(o => isYesterday(parseISO(o.date)));
    else if (period === 'week') {
      const start = startOfWeek(now, { weekStartsOn: 1 }), end = endOfWeek(now, { weekStartsOn: 1 });
      result = result.filter(o => isWithinInterval(parseISO(o.date), { start, end }));
    } else if (period === 'month') {
      const start = startOfMonth(now), end = endOfMonth(now);
      result = result.filter(o => isWithinInterval(parseISO(o.date), { start, end }));
    } else if (period === 'date') {
      result = result.filter(o => o.date === customDate);
    }
    if (payFilter !== 'all') result = result.filter(o => o.paymentType === payFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(o => o.id.toLowerCase().includes(q) || o.customerName?.toLowerCase().includes(q) || o.items.some(ci => ci.menuItem.name.toLowerCase().includes(q)));
    }
    return result;
  }, [orders, period, payFilter, search, customDate]);

  const totalSales = filtered.reduce((s, o) => s + o.total, 0);
  const cashTotal = filtered.reduce((s, o) => s + paymentAmount(o, 'cash'), 0);
  const upiTotal = filtered.reduce((s, o) => s + paymentAmount(o, 'upi'), 0);
  const creditTotal = filtered.reduce((s, o) => s + paymentAmount(o, 'credit'), 0);

  const periodLabels: Record<FilterPeriod, string> = { today: 'Aaj', yesterday: 'Kal', week: 'Week', month: 'Month', date: 'Date', all: 'Sab' };

  return (
    <>
      {showAddPast && <AddPastOrderModal onClose={() => setShowAddPast(false)} />}
      <div className="pb-24 px-3 pt-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-white text-xl font-bold flex items-center gap-2"><ShoppingBag className="text-amber-400" size={22} />Sales History</h2>
            <div className="text-stone-400 text-sm">Saari bikiyon ka record</div>
          </div>
          <button onClick={() => setShowAddPast(true)} className="flex items-center gap-1.5 bg-amber-600 hover:bg-amber-500 text-white px-3 py-2 rounded-xl text-sm font-semibold transition-all">
            <Plus size={15} /> Past Sale
          </button>
        </div>

        <div className="flex bg-stone-800 rounded-2xl p-1 mb-3 gap-0.5">
          {(Object.keys(periodLabels) as FilterPeriod[]).map(p => (
            <button key={p} onClick={() => setPeriod(p)} className={`flex-1 py-2 rounded-xl font-semibold text-xs transition-all ${period === p ? 'bg-amber-600 text-white shadow-md' : 'text-stone-400'}`}>
              {periodLabels[p]}
            </button>
          ))}
        </div>

        {period === 'date' && (
          <div className="flex items-center gap-2 mb-3 bg-stone-800 border border-amber-600/30 rounded-2xl px-3 py-2.5">
            <CalendarDays size={16} className="text-amber-400 shrink-0" />
            <input type="date" value={customDate} max={format(new Date(), 'yyyy-MM-dd')} onChange={e => setCustomDate(e.target.value)} className="bg-transparent text-white text-sm outline-none flex-1" />
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5 mb-4">
          <div className="col-span-2 bg-gradient-to-br from-amber-700 to-amber-900 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <div className="text-amber-200 text-xs font-semibold mb-0.5">Total Sales</div>
              <div className="text-white text-2xl font-bold">{formatCurrency(totalSales)}</div>
              <div className="text-amber-300 text-xs mt-0.5">{filtered.length} orders</div>
            </div>
            <TrendingUp size={36} className="text-amber-500/40" />
          </div>
          {cashTotal > 0 && (
            <div className="bg-stone-800 rounded-2xl p-3 flex items-center gap-2.5 border border-green-500/20">
              <Banknote size={20} className="text-green-400 shrink-0" />
              <div><div className="text-stone-400 text-xs">Cash</div><div className="text-white font-bold text-sm">{formatCurrency(cashTotal)}</div></div>
            </div>
          )}
          {upiTotal > 0 && (
            <div className="bg-stone-800 rounded-2xl p-3 flex items-center gap-2.5 border border-blue-500/20">
              <Smartphone size={20} className="text-blue-400 shrink-0" />
              <div><div className="text-stone-400 text-xs">UPI</div><div className="text-white font-bold text-sm">{formatCurrency(upiTotal)}</div></div>
            </div>
          )}
          {creditTotal > 0 && (
            <div className="bg-stone-800 rounded-2xl p-3 flex items-center gap-2.5 border border-purple-500/20">
              <Clock size={20} className="text-purple-400 shrink-0" />
              <div><div className="text-stone-400 text-xs">Udhaar</div><div className="text-white font-bold text-sm">{formatCurrency(creditTotal)}</div></div>
            </div>
          )}
        </div>

        <div className="flex gap-2 mb-4">
          <div className="flex-1 flex items-center gap-2 bg-stone-800 rounded-xl px-3 py-2.5 border border-stone-700/40">
            <Search size={16} className="text-stone-500 shrink-0" />
            <input type="text" placeholder="Order ID, item, ya customer..." value={search} onChange={e => setSearch(e.target.value)} className="bg-transparent text-white text-sm placeholder-stone-500 outline-none w-full" />
          </div>
          <div className="flex gap-1">
            {(['all', 'Cash', 'UPI', 'Split', 'Credit'] as FilterPayment[]).map(p => (
              <button key={p} onClick={() => setPayFilter(p)} className={`px-2.5 py-2 rounded-xl text-xs font-semibold border transition-all ${payFilter === p ? 'bg-amber-600 border-amber-600 text-white' : 'bg-stone-800 border-stone-700/40 text-stone-400'}`}>
                {p === 'all' ? 'All' : p === 'Split' ? 'Split' : p}
              </button>
            ))}
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="space-y-2.5">
            {filtered.map((order, i) => <OrderCard key={order.id} order={order} index={i} />)}
          </div>
        ) : (
          <div className="text-center py-16">
            <ShoppingBag size={48} className="text-stone-700 mx-auto mb-3" />
            <div className="text-stone-400 font-medium">Koi order nahi mila</div>
            <div className="text-stone-600 text-sm mt-1">{search ? 'Search filter change karo' : 'Is period mein koi bikri nahi hai'}</div>
            <button onClick={() => setShowAddPast(true)} className="mt-4 flex items-center gap-1.5 mx-auto bg-stone-800 border border-stone-700 text-stone-300 px-4 py-2 rounded-xl text-sm font-semibold">
              <Plus size={14} /> Purana order add karo
            </button>
          </div>
        )}
      </div>
    </>
  );
};
