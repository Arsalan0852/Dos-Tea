import React, { useState } from 'react';
import { ShoppingCart, Plus, Minus, Trash2, Check, X, ChevronDown, Tag } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatCurrency } from '../utils/helpers';
import type { PaymentType } from '../types';

export const OrderScreen: React.FC = () => {
  const {
    menuItems, menuCategories, cart, addToCart, removeFromCart, updateCartQuantity,
    clearCart, placeOrder, setCartDiscount, cartDiscount, customers, addCustomer
  } = useStore();

  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [paymentType, setPaymentType] = useState<PaymentType>('Cash');
  const [splitCash, setSplitCash] = useState('');
  const [splitUpi, setSplitUpi] = useState('');
  const [discountInput, setDiscountInput] = useState('');
  const [showDiscount, setShowDiscount] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<{ orderId: string; total: number; payment: string } | null>(null);
  const [creditCustomer, setCreditCustomer] = useState('');
  const [creditPhone, setCreditPhone] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');

  const sortedCategories = [...menuCategories].sort((a, b) => a.sortOrder - b.sortOrder);
  const sortedItems = [...menuItems].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  const filteredItems = sortedItems.filter(m => activeCategory === 'All' || m.category === activeCategory);
  const cartCount = cart.reduce((s, c) => s + c.quantity, 0);
  const subtotal = cart.reduce((s, c) => s + c.menuItem.sellingPrice * c.quantity, 0);
  const total = Math.max(0, subtotal - cartDiscount);
  const splitCashAmount = parseFloat(splitCash) || 0;
  const splitUpiAmount = parseFloat(splitUpi) || 0;
  const splitTotal = splitCashAmount + splitUpiAmount;
  const splitValid = paymentType !== 'Split' || Math.abs(splitTotal - total) < 0.01;

  const choosePayment = (type: PaymentType) => {
    setPaymentType(type);
    if (type === 'Split') {
      const half = Math.floor(total / 2);
      setSplitCash(String(half));
      setSplitUpi(String(total - half));
    }
  };

  const handleOrder = () => {
    let custId = selectedCustomerId;
    let custName = creditCustomer;

    if (paymentType === 'Credit') {
      if (!selectedCustomerId && creditCustomer.trim()) {
        const newCust = addCustomer(creditCustomer.trim(), creditPhone.trim());
        custId = newCust.id;
        custName = newCust.name;
      } else if (selectedCustomerId) {
        const cust = customers.find(c => c.id === selectedCustomerId);
        custName = cust?.name || '';
      }
    }

    const paymentBreakdown = paymentType === 'Split'
      ? { cash: splitCashAmount, upi: splitUpiAmount, credit: 0 }
      : {
          cash: paymentType === 'Cash' ? total : 0,
          upi: paymentType === 'UPI' ? total : 0,
          credit: paymentType === 'Credit' ? total : 0,
        };

    const order = placeOrder(paymentType, custName || undefined, custId || undefined, paymentBreakdown);
    setOrderSuccess({
      orderId: order.id.slice(0, 8).toUpperCase(),
      total: order.total,
      payment: paymentType === 'Split' ? `Cash ${formatCurrency(splitCashAmount)} + UPI ${formatCurrency(splitUpiAmount)}` : paymentType,
    });
    setShowCheckout(false);
    setShowCart(false);
    setDiscountInput('');
    setCreditCustomer('');
    setCreditPhone('');
    setSelectedCustomerId('');
    setSplitCash('');
    setSplitUpi('');
  };

  const applyDiscount = () => {
    const d = parseFloat(discountInput) || 0;
    setCartDiscount(Math.min(d, subtotal));
    setShowDiscount(false);
  };

  if (orderSuccess) {
    return (
      <div className="fixed inset-0 bg-stone-950 flex flex-col items-center justify-center p-6 z-50">
        <div className="text-7xl mb-4 animate-bounce">✅</div>
        <div className="text-white text-2xl font-bold mb-2">Order Placed!</div>
        <div className="text-amber-400 text-lg font-semibold mb-1">#{orderSuccess.orderId}</div>
        <div className="text-3xl font-bold text-green-400 mb-6">{formatCurrency(orderSuccess.total)}</div>
        <div className="bg-stone-800 rounded-2xl p-4 w-full max-w-xs text-center mb-6">
          <div className="text-stone-400 text-sm">Payment: <span className="text-white font-semibold">{orderSuccess.payment}</span></div>
          <div className="text-stone-400 text-sm mt-1">Ready for next order</div>
        </div>
        <button
          onClick={() => setOrderSuccess(null)}
          className="bg-amber-600 text-white px-10 py-4 rounded-2xl font-bold text-lg w-full max-w-xs"
        >
          Next Order
        </button>
      </div>
    );
  }

  return (
    <div className="pb-24 relative">
      <div className="sticky top-0 z-20 bg-stone-950 px-3 pt-4 pb-2">
        <div className="text-white font-bold text-lg mb-3">New Order</div>
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <CategoryButton active={activeCategory === 'All'} label="All" onClick={() => setActiveCategory('All')} />
          {sortedCategories.map(cat => (
            <CategoryButton
              key={cat.id}
              active={activeCategory === cat.name}
              label={`${cat.emoji} ${cat.name}`}
              onClick={() => setActiveCategory(cat.name)}
            />
          ))}
        </div>
      </div>

      <div className="px-3 pt-2">
        {filteredItems.length === 0 ? (
          <div className="text-center py-12 text-stone-500">
            <div className="text-4xl mb-2">🍵</div>
            <div>{activeCategory === 'All' ? 'No menu items yet' : 'No items in this category'}</div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredItems.map(item => {
              const cartItem = cart.find(c => c.menuItem.id === item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => addToCart(item)}
                  className="bg-stone-800 rounded-2xl p-4 relative transition-all active:scale-95 select-none cursor-pointer hover:bg-stone-700"
                >
                  {item.isCombo && (
                    <div className="absolute top-2 left-2 bg-purple-600 text-white text-xs px-1.5 py-0.5 rounded-full">Combo</div>
                  )}
                  <div className="text-3xl mb-2 text-center">{item.emoji}</div>
                  <div className="text-white font-semibold text-sm text-center leading-tight">{item.name}</div>
                  <div className="text-amber-400 font-bold text-lg text-center mt-1">{formatCurrency(item.sellingPrice)}</div>
                  {cartItem ? (
                    <div className="mt-2 flex items-center justify-center gap-2">
                      <button
                        onClick={e => { e.stopPropagation(); updateCartQuantity(item.id, cartItem.quantity - 1); }}
                        className="w-7 h-7 bg-red-700 rounded-full flex items-center justify-center text-white"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="text-white font-bold w-6 text-center">{cartItem.quantity}</span>
                      <button
                        onClick={e => { e.stopPropagation(); addToCart(item); }}
                        className="w-7 h-7 bg-green-700 rounded-full flex items-center justify-center text-white"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  ) : (
                    <div className="mt-2 flex justify-center">
                      <div className="w-7 h-7 bg-amber-600/30 rounded-full flex items-center justify-center">
                        <Plus size={14} className="text-amber-400" />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {cartCount > 0 && (
        <div className="fixed bottom-20 left-3 right-3 z-30">
          <button
            onClick={() => setShowCart(true)}
            className="w-full bg-amber-600 text-white py-4 rounded-2xl flex items-center justify-between px-5 shadow-xl font-bold text-lg active:scale-98 transition-all"
          >
            <div className="flex items-center gap-2">
              <ShoppingCart size={22} />
              <span>{cartCount} Items</span>
            </div>
            <div className="flex items-center gap-2">
              <span>{formatCurrency(total)}</span>
              <ChevronDown size={18} className="rotate-180" />
            </div>
          </button>
        </div>
      )}

      {showCart && (
        <div className="fixed inset-0 z-40 flex flex-col">
          <div className="flex-1 bg-black/60" onClick={() => setShowCart(false)} />
          <div className="bg-stone-900 rounded-t-3xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-stone-700">
              <div className="text-white font-bold text-lg flex items-center gap-2">
                <ShoppingCart size={20} className="text-amber-400" />
                Cart ({cartCount} items)
              </div>
              <button onClick={() => setShowCart(false)} className="text-stone-400 p-1"><X size={22} /></button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
              {cart.map(ci => (
                <div key={ci.menuItem.id} className="flex items-center gap-3 bg-stone-800 rounded-xl p-3">
                  <div className="text-2xl">{ci.menuItem.emoji}</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-white font-medium text-sm truncate">{ci.menuItem.name}</div>
                    <div className="text-amber-400 text-sm">{formatCurrency(ci.menuItem.sellingPrice)} x {ci.quantity}</div>
                  </div>
                  <div className="text-white font-bold text-sm mr-2">
                    {formatCurrency(ci.menuItem.sellingPrice * ci.quantity)}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => updateCartQuantity(ci.menuItem.id, ci.quantity - 1)} className="w-7 h-7 bg-stone-700 rounded-full flex items-center justify-center text-white">
                      <Minus size={13} />
                    </button>
                    <span className="text-white text-sm w-5 text-center font-bold">{ci.quantity}</span>
                    <button onClick={() => addToCart(ci.menuItem)} className="w-7 h-7 bg-amber-700 rounded-full flex items-center justify-center text-white">
                      <Plus size={13} />
                    </button>
                    <button onClick={() => removeFromCart(ci.menuItem.id)} className="w-7 h-7 bg-red-800 rounded-full flex items-center justify-center text-white ml-1">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="px-4 py-3 border-t border-stone-700 space-y-2">
              <div className="flex justify-between text-stone-300 text-sm">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              {cartDiscount > 0 && (
                <div className="flex justify-between text-green-400 text-sm">
                  <span>Discount</span>
                  <span>-{formatCurrency(cartDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-white font-bold text-xl border-t border-stone-700 pt-2">
                <span>Total</span>
                <span className="text-amber-400">{formatCurrency(total)}</span>
              </div>

              {showDiscount ? (
                <div className="flex gap-2 mt-1">
                  <input
                    type="number"
                    value={discountInput}
                    onChange={e => setDiscountInput(e.target.value)}
                    placeholder="Discount"
                    className="flex-1 bg-stone-700 text-white rounded-xl px-3 py-2 text-sm outline-none"
                  />
                  <button onClick={applyDiscount} className="bg-green-700 text-white px-4 rounded-xl text-sm font-semibold">Apply</button>
                  <button onClick={() => { setShowDiscount(false); setCartDiscount(0); }} className="bg-stone-700 text-white px-3 rounded-xl"><X size={14} /></button>
                </div>
              ) : (
                <button onClick={() => setShowDiscount(true)} className="flex items-center gap-1.5 text-amber-400 text-sm font-medium mt-1">
                  <Tag size={14} /> Add Discount
                </button>
              )}

              <div className="flex gap-2 mt-2">
                <button onClick={clearCart} className="flex-1 bg-stone-700 text-stone-300 py-3 rounded-xl font-semibold text-sm">
                  Clear
                </button>
                <button onClick={() => { setShowCart(false); setShowCheckout(true); }} className="flex-1 bg-amber-600 text-white py-3 px-6 rounded-xl font-bold text-sm">
                  Checkout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showCheckout && (
        <div className="fixed inset-0 z-40 flex flex-col">
          <div className="flex-1 bg-black/60" onClick={() => setShowCheckout(false)} />
          <div className="bg-stone-900 rounded-t-3xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-stone-700">
              <div className="text-white font-bold text-lg">Payment</div>
              <button onClick={() => setShowCheckout(false)} className="text-stone-400"><X size={22} /></button>
            </div>
            <div className="p-4 space-y-4">
              <div className="bg-stone-800 rounded-xl p-3 space-y-1">
                {cart.map(ci => (
                  <div key={ci.menuItem.id} className="flex justify-between text-sm">
                    <span className="text-stone-300">{ci.menuItem.name} x {ci.quantity}</span>
                    <span className="text-white">{formatCurrency(ci.menuItem.sellingPrice * ci.quantity)}</span>
                  </div>
                ))}
                {cartDiscount > 0 && (
                  <div className="flex justify-between text-sm border-t border-stone-700 pt-1">
                    <span className="text-green-400">Discount</span>
                    <span className="text-green-400">-{formatCurrency(cartDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold border-t border-stone-700 pt-1">
                  <span className="text-white">Total</span>
                  <span className="text-amber-400 text-xl">{formatCurrency(total)}</span>
                </div>
              </div>

              <div>
                <div className="text-stone-300 text-sm font-semibold mb-2">Payment Method</div>
                <div className="grid grid-cols-4 gap-2">
                  {(['Cash', 'UPI', 'Split', 'Credit'] as PaymentType[]).map(pt => (
                    <button
                      key={pt}
                      onClick={() => choosePayment(pt)}
                      className={`py-3 rounded-xl font-bold text-sm transition-all
                        ${paymentType === pt
                          ? pt === 'Cash' ? 'bg-green-600 text-white' : pt === 'UPI' ? 'bg-blue-600 text-white' : pt === 'Split' ? 'bg-cyan-600 text-white' : 'bg-purple-600 text-white'
                          : 'bg-stone-700 text-stone-300'}`}
                    >
                      {pt === 'Split' ? 'Cash+UPI' : pt}
                    </button>
                  ))}
                </div>
              </div>

              {paymentType === 'Split' && (
                <div className="bg-stone-800 rounded-2xl p-3 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-stone-400 text-xs font-semibold">Cash</label>
                      <input type="number" value={splitCash} onChange={e => setSplitCash(e.target.value)} className="mt-1 w-full bg-stone-700 text-white rounded-xl px-3 py-3 text-sm outline-none" />
                    </div>
                    <div>
                      <label className="text-stone-400 text-xs font-semibold">UPI</label>
                      <input type="number" value={splitUpi} onChange={e => setSplitUpi(e.target.value)} className="mt-1 w-full bg-stone-700 text-white rounded-xl px-3 py-3 text-sm outline-none" />
                    </div>
                  </div>
                  <div className={`text-xs font-semibold ${splitValid ? 'text-green-400' : 'text-red-400'}`}>
                    Split total: {formatCurrency(splitTotal)} / {formatCurrency(total)}
                  </div>
                </div>
              )}

              {paymentType === 'Credit' && (
                <div className="space-y-2">
                  <div className="text-stone-300 text-sm font-semibold">Customer (Udhaar)</div>
                  <select value={selectedCustomerId} onChange={e => setSelectedCustomerId(e.target.value)} className="w-full bg-stone-700 text-white rounded-xl px-3 py-3 text-sm outline-none">
                    <option value="">-- New Customer --</option>
                    {customers.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
                    ))}
                  </select>
                  {!selectedCustomerId && (
                    <>
                      <input value={creditCustomer} onChange={e => setCreditCustomer(e.target.value)} placeholder="Customer name" className="w-full bg-stone-700 text-white rounded-xl px-3 py-3 text-sm outline-none placeholder:text-stone-500" />
                      <input value={creditPhone} onChange={e => setCreditPhone(e.target.value)} placeholder="Phone number (optional)" type="tel" className="w-full bg-stone-700 text-white rounded-xl px-3 py-3 text-sm outline-none placeholder:text-stone-500" />
                    </>
                  )}
                </div>
              )}

              <button
                onClick={handleOrder}
                disabled={!splitValid || (paymentType === 'Credit' && !selectedCustomerId && !creditCustomer.trim())}
                className="w-full bg-amber-600 text-white py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-amber-500 transition-colors"
              >
                <Check size={22} /> Confirm Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const CategoryButton: React.FC<{ active: boolean; label: string; onClick: () => void }> = ({ active, label, onClick }) => (
  <button
    onClick={onClick}
    className={`shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all
      ${active ? 'bg-amber-600 text-white shadow-lg' : 'bg-stone-800 text-stone-300 hover:bg-stone-700'}`}
  >
    {label}
  </button>
);
