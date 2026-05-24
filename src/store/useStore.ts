import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';
import type {
  MenuItem, CartItem, Order, Expense, Customer,
  CreditTransaction, InventoryItem, PaymentType, MenuCategory, PaymentBreakdown
} from '../types';
import { dexieStorage } from './dbStorage';

interface AppState {
  menuCategories: MenuCategory[];
  addMenuCategory: (name: string, emoji: string) => void;
  updateMenuCategory: (id: string, updates: Partial<Omit<MenuCategory, 'id'>>) => void;
  deleteMenuCategory: (id: string) => void;
  moveMenuCategory: (id: string, direction: 'up' | 'down') => void;

  menuItems: MenuItem[];
  addMenuItem: (item: Omit<MenuItem, 'id'>) => void;
  updateMenuItem: (id: string, item: Partial<MenuItem>) => void;
  deleteMenuItem: (id: string) => void;
  moveMenuItem: (id: string, direction: 'up' | 'down') => void;

  cart: CartItem[];
  addToCart: (item: MenuItem) => void;
  removeFromCart: (itemId: string) => void;
  updateCartQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  cartDiscount: number;
  setCartDiscount: (d: number) => void;

  orders: Order[];
  placeOrder: (paymentType: PaymentType, customerName?: string, customerId?: string, paymentBreakdown?: PaymentBreakdown) => Order;
  updateOrder: (id: string, updates: Partial<Order>) => void;
  deleteOrder: (id: string) => void;
  addPastOrder: (order: Omit<Order, 'id' | 'timestamp'>) => void;

  expenses: Expense[];
  addExpense: (expense: Omit<Expense, 'id' | 'timestamp'>) => void;
  deleteExpense: (id: string) => void;

  customers: Customer[];
  addCustomer: (name: string, phone: string) => Customer;
  addCreditTransaction: (customerId: string, tx: Omit<CreditTransaction, 'id' | 'timestamp'>) => void;
  deleteCustomer: (id: string) => void;

  inventory: InventoryItem[];
  addInventoryItem: (item: Omit<InventoryItem, 'id'>) => void;
  updateInventoryItem: (id: string, item: Partial<InventoryItem>) => void;
  deleteInventoryItem: (id: string) => void;
  updateStock: (id: string, delta: number) => void;

  activeTab: string;
  setActiveTab: (tab: string) => void;
  clearAllData: () => void;
}

const emptyShopState = {
  menuCategories: [
    { id: uuidv4(), name: 'Tea', emoji: '🍵', sortOrder: 0 },
    { id: uuidv4(), name: 'Coffee', emoji: '☕', sortOrder: 1 },
    { id: uuidv4(), name: 'Cold Drinks', emoji: '🧊', sortOrder: 2 },
    { id: uuidv4(), name: 'Snacks', emoji: '🍟', sortOrder: 3 },
    { id: uuidv4(), name: 'Combo', emoji: '🎁', sortOrder: 4 },
  ] as MenuCategory[],
  menuItems: [] as MenuItem[],
  cart: [] as CartItem[],
  cartDiscount: 0,
  orders: [] as Order[],
  expenses: [] as Expense[],
  customers: [] as Customer[],
  inventory: [] as InventoryItem[],
  activeTab: 'dashboard',
};

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...emptyShopState,

      addMenuCategory: (name, emoji) => set(s => {
        const trimmed = name.trim();
        if (!trimmed || s.menuCategories.some(c => c.name.toLowerCase() === trimmed.toLowerCase())) return {};
        const maxOrder = s.menuCategories.reduce((max, c) => Math.max(max, c.sortOrder), -1);
        return { menuCategories: [...s.menuCategories, { id: uuidv4(), name: trimmed, emoji, sortOrder: maxOrder + 1 }] };
      }),
      updateMenuCategory: (id, updates) => set(s => {
        const current = s.menuCategories.find(c => c.id === id);
        if (!current) return {};
        const nextName = updates.name?.trim() || current.name;
        const duplicate = s.menuCategories.some(c => c.id !== id && c.name.toLowerCase() === nextName.toLowerCase());
        if (duplicate) return {};
        return {
          menuCategories: s.menuCategories.map(c => c.id === id ? { ...c, ...updates, name: nextName } : c),
          menuItems: s.menuItems.map(m => m.category === current.name ? { ...m, category: nextName } : m),
          cart: s.cart.map(ci => ci.menuItem.category === current.name
            ? { ...ci, menuItem: { ...ci.menuItem, category: nextName } }
            : ci
          ),
        };
      }),
      deleteMenuCategory: (id) => set(s => {
        if (s.menuCategories.length <= 1) return {};
        const target = s.menuCategories.find(c => c.id === id);
        if (!target) return {};
        const remaining = s.menuCategories
          .filter(c => c.id !== id)
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((c, index) => ({ ...c, sortOrder: index }));
        const fallback = remaining[0]?.name || 'General';
        return {
          menuCategories: remaining,
          menuItems: s.menuItems.map(m => m.category === target.name ? { ...m, category: fallback } : m),
          cart: s.cart.map(ci => ci.menuItem.category === target.name
            ? { ...ci, menuItem: { ...ci.menuItem, category: fallback } }
            : ci
          ),
        };
      }),
      moveMenuCategory: (id, direction) => set(s => {
        const sorted = [...s.menuCategories].sort((a, b) => a.sortOrder - b.sortOrder);
        const index = sorted.findIndex(c => c.id === id);
        const swapIndex = direction === 'up' ? index - 1 : index + 1;
        if (index < 0 || swapIndex < 0 || swapIndex >= sorted.length) return {};
        [sorted[index], sorted[swapIndex]] = [sorted[swapIndex], sorted[index]];
        return { menuCategories: sorted.map((c, sortOrder) => ({ ...c, sortOrder })) };
      }),

      addMenuItem: (item) => set(s => {
        const maxOrder = s.menuItems.reduce((max, m) => Math.max(max, m.sortOrder ?? 0), -1);
        return { menuItems: [...s.menuItems, { ...item, id: uuidv4(), sortOrder: maxOrder + 1 }] };
      }),
      updateMenuItem: (id, item) => set(s => ({
        menuItems: s.menuItems.map(m => m.id === id ? { ...m, ...item } : m),
        cart: s.cart.map(c => c.menuItem.id === id ? { ...c, menuItem: { ...c.menuItem, ...item } } : c),
      })),
      deleteMenuItem: (id) => set(s => ({
        menuItems: s.menuItems.filter(m => m.id !== id),
        cart: s.cart.filter(c => c.menuItem.id !== id),
      })),
      moveMenuItem: (id, direction) => set(s => {
        const sorted = [...s.menuItems].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        const index = sorted.findIndex(item => item.id === id);
        const swapIndex = direction === 'up' ? index - 1 : index + 1;
        if (index < 0 || swapIndex < 0 || swapIndex >= sorted.length) return {};
        [sorted[index], sorted[swapIndex]] = [sorted[swapIndex], sorted[index]];
        return { menuItems: sorted.map((item, sortOrder) => ({ ...item, sortOrder })) };
      }),

      addToCart: (item) => set(s => {
        const existing = s.cart.find(c => c.menuItem.id === item.id);
        if (existing) {
          return {
            cart: s.cart.map(c => c.menuItem.id === item.id
              ? { ...c, quantity: c.quantity + 1 }
              : c
            )
          };
        }
        return { cart: [...s.cart, { menuItem: item, quantity: 1, discount: 0 }] };
      }),
      removeFromCart: (itemId) => set(s => ({ cart: s.cart.filter(c => c.menuItem.id !== itemId) })),
      updateCartQuantity: (itemId, quantity) => set(s => {
        if (quantity <= 0) return { cart: s.cart.filter(c => c.menuItem.id !== itemId) };
        return { cart: s.cart.map(c => c.menuItem.id === itemId ? { ...c, quantity } : c) };
      }),
      clearCart: () => set({ cart: [], cartDiscount: 0 }),
      setCartDiscount: (d) => set({ cartDiscount: Math.max(0, d) }),

      placeOrder: (paymentType, customerName, customerId, paymentBreakdown) => {
        const { cart, cartDiscount } = get();
        const subtotal = cart.reduce((s, c) => s + c.menuItem.sellingPrice * c.quantity, 0);
        const total = Math.max(0, subtotal - cartDiscount);
        const today = format(new Date(), 'yyyy-MM-dd');
        const order: Order = {
          id: uuidv4(),
          items: [...cart],
          subtotal,
          discount: cartDiscount,
          total,
          paymentType,
          paymentBreakdown,
          customerName,
          customerId,
          timestamp: new Date().toISOString(),
          date: today,
        };

        set(s => ({
          orders: [...s.orders, order],
        }));

        if (paymentType === 'Credit' && customerId) {
          get().addCreditTransaction(customerId, {
            type: 'credit',
            amount: total,
            description: `Order #${order.id.slice(0, 6)}`,
            date: today,
            orderId: order.id,
          });
        }

        set({ cart: [], cartDiscount: 0 });
        return order;
      },
      updateOrder: (id, updates) => set(s => ({
        orders: s.orders.map(o => o.id === id ? { ...o, ...updates } : o)
      })),
      deleteOrder: (id) => set(s => ({ orders: s.orders.filter(o => o.id !== id) })),
      addPastOrder: (orderData) => {
        const subtotal = orderData.items.reduce((s, ci) => s + ci.menuItem.sellingPrice * ci.quantity, 0);
        const total = Math.max(0, subtotal - (orderData.discount || 0));
        const order: Order = {
          ...orderData,
          id: uuidv4(),
          subtotal,
          total,
          timestamp: new Date(`${orderData.date}T12:00:00`).toISOString(),
        };
        set(s => ({ orders: [...s.orders, order] }));
      },

      addExpense: (expense) => set(s => ({
        expenses: [...s.expenses, { ...expense, id: uuidv4(), timestamp: new Date().toISOString() }]
      })),
      deleteExpense: (id) => set(s => ({ expenses: s.expenses.filter(e => e.id !== id) })),

      addCustomer: (name, phone) => {
        const customer: Customer = {
          id: uuidv4(),
          name,
          phone,
          totalCredit: 0,
          totalPaid: 0,
          transactions: [],
        };
        set(s => ({ customers: [...s.customers, customer] }));
        return customer;
      },
      addCreditTransaction: (customerId, tx) => set(s => ({
        customers: s.customers.map(c => {
          if (c.id !== customerId) return c;
          const newTx: CreditTransaction = { ...tx, id: uuidv4(), timestamp: new Date().toISOString() };
          return {
            ...c,
            totalCredit: tx.type === 'credit' ? c.totalCredit + tx.amount : c.totalCredit,
            totalPaid: tx.type === 'payment' ? c.totalPaid + tx.amount : c.totalPaid,
            transactions: [...c.transactions, newTx],
          };
        })
      })),
      deleteCustomer: (id) => set(s => ({ customers: s.customers.filter(c => c.id !== id) })),

      addInventoryItem: (item) => set(s => ({ inventory: [...s.inventory, { ...item, id: uuidv4() }] })),
      updateInventoryItem: (id, item) => set(s => ({
        inventory: s.inventory.map(i => i.id === id ? { ...i, ...item } : i)
      })),
      deleteInventoryItem: (id) => set(s => ({ inventory: s.inventory.filter(i => i.id !== id) })),
      updateStock: (id, delta) => set(s => ({
        inventory: s.inventory.map(i => i.id === id ? { ...i, currentStock: Math.max(0, i.currentStock + delta) } : i)
      })),

      setActiveTab: (tab) => set({ activeTab: tab }),
      clearAllData: () => set({ ...emptyShopState }),
    }),
    {
      name: 'dostea-pos-storage-v2',
      storage: createJSONStorage(() => dexieStorage),
      partialize: (state) => ({
        menuItems: state.menuItems,
        menuCategories: state.menuCategories,
        cart: state.cart,
        cartDiscount: state.cartDiscount,
        orders: state.orders,
        expenses: state.expenses,
        customers: state.customers,
        inventory: state.inventory,
        activeTab: state.activeTab,
      }),
      merge: (persisted, current) => {
        const persistedState = persisted as Partial<AppState> | undefined;
        const categories = persistedState?.menuCategories?.length
          ? persistedState.menuCategories
          : current.menuCategories;
        return {
          ...current,
          ...persistedState,
          menuCategories: categories.map((category, index) => ({
            ...category,
            sortOrder: category.sortOrder ?? index,
          })),
          menuItems: (persistedState?.menuItems ?? current.menuItems).map((item, index) => ({
            ...item,
            sortOrder: item.sortOrder ?? index,
          })),
        };
      },
    }
  )
);
