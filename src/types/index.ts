export type Category = string;
export type PaymentType = 'Cash' | 'UPI' | 'Credit' | 'Split';
export type ExpenseCategory = 'Milk' | 'Gas' | 'Staff' | 'Rent' | 'Electricity' | 'Raw Material' | 'Other';

export interface MenuCategory {
  id: string;
  name: string;
  emoji: string;
  sortOrder: number;
}

export interface PaymentBreakdown {
  cash: number;
  upi: number;
  credit: number;
}

export interface MenuItem {
  id: string;
  name: string;
  category: Category;
  costPrice: number;
  sellingPrice: number;
  stock?: number;
  lowStockAlert?: number;
  emoji: string;
  sortOrder?: number;
  isCombo?: boolean;
  comboItems?: string[]; // IDs of items in combo
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  discount: number; // per-item discount in %
}

export interface Order {
  id: string;
  items: CartItem[];
  subtotal: number;
  discount: number; // overall discount in ₹
  total: number;
  paymentType: PaymentType;
  paymentBreakdown?: PaymentBreakdown;
  customerName?: string;
  customerId?: string;
  timestamp: string;
  date: string; // YYYY-MM-DD
}

export interface Expense {
  id: string;
  description: string;
  category: ExpenseCategory;
  amount: number;
  date: string; // YYYY-MM-DD
  timestamp: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  totalCredit: number;
  totalPaid: number;
  transactions: CreditTransaction[];
}

export interface CreditTransaction {
  id: string;
  type: 'credit' | 'payment';
  amount: number;
  description: string;
  date: string;
  timestamp: string;
  orderId?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  unit: string;
  currentStock: number;
  lowStockAlert: number;
  costPerUnit: number;
}

export interface DailyReport {
  date: string;
  totalSales: number;
  totalExpenses: number;
  profit: number;
  orderCount: number;
  topItems: { name: string; quantity: number; revenue: number }[];
}
