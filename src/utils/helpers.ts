import { format, startOfWeek, startOfMonth, endOfWeek, endOfMonth, isWithinInterval, parseISO } from 'date-fns';
import type { Order, Expense } from '../types';

export const formatCurrency = (amount: number): string => `₹${amount.toFixed(0)}`;

export const today = (): string => format(new Date(), 'yyyy-MM-dd');

export const getOrdersForDate = (orders: Order[], date: string): Order[] =>
  orders.filter(o => o.date === date);

export const getOrdersForWeek = (orders: Order[]): Order[] => {
  const start = startOfWeek(new Date(), { weekStartsOn: 1 });
  const end = endOfWeek(new Date(), { weekStartsOn: 1 });
  return orders.filter(o => {
    const d = parseISO(o.date);
    return isWithinInterval(d, { start, end });
  });
};

export const getOrdersForMonth = (orders: Order[]): Order[] => {
  const start = startOfMonth(new Date());
  const end = endOfMonth(new Date());
  return orders.filter(o => {
    const d = parseISO(o.date);
    return isWithinInterval(d, { start, end });
  });
};

export const getExpensesForDate = (expenses: Expense[], date: string): Expense[] =>
  expenses.filter(e => e.date === date);

export const getExpensesForWeek = (expenses: Expense[]): Expense[] => {
  const start = startOfWeek(new Date(), { weekStartsOn: 1 });
  const end = endOfWeek(new Date(), { weekStartsOn: 1 });
  return expenses.filter(e => {
    const d = parseISO(e.date);
    return isWithinInterval(d, { start, end });
  });
};

export const getExpensesForMonth = (expenses: Expense[]): Expense[] => {
  const start = startOfMonth(new Date());
  const end = endOfMonth(new Date());
  return expenses.filter(e => {
    const d = parseISO(e.date);
    return isWithinInterval(d, { start, end });
  });
};

export const calcTotal = (orders: Order[]): number =>
  orders.reduce((sum, o) => sum + o.total, 0);

export const calcExpenseTotal = (expenses: Expense[]): number =>
  expenses.reduce((sum, e) => sum + e.amount, 0);

export const getTopItems = (orders: Order[]): { name: string; quantity: number; revenue: number; emoji: string }[] => {
  const itemMap: Record<string, { name: string; quantity: number; revenue: number; emoji: string }> = {};
  orders.forEach(o => {
    o.items.forEach(ci => {
      const key = ci.menuItem.id;
      if (!itemMap[key]) {
        itemMap[key] = { name: ci.menuItem.name, quantity: 0, revenue: 0, emoji: ci.menuItem.emoji };
      }
      itemMap[key].quantity += ci.quantity;
      itemMap[key].revenue += ci.menuItem.sellingPrice * ci.quantity;
    });
  });
  return Object.values(itemMap).sort((a, b) => b.quantity - a.quantity).slice(0, 5);
};

export const getMostProfitable = (orders: Order[]): { name: string; profit: number; emoji: string }[] => {
  const itemMap: Record<string, { name: string; profit: number; emoji: string }> = {};
  orders.forEach(o => {
    o.items.forEach(ci => {
      const key = ci.menuItem.id;
      if (!itemMap[key]) itemMap[key] = { name: ci.menuItem.name, profit: 0, emoji: ci.menuItem.emoji };
      const itemProfit = (ci.menuItem.sellingPrice - ci.menuItem.costPrice) * ci.quantity;
      itemMap[key].profit += itemProfit;
    });
  });
  return Object.values(itemMap).sort((a, b) => b.profit - a.profit).slice(0, 5);
};

export const getLast7Days = (orders: Order[], expenses: Expense[]) => {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = format(d, 'yyyy-MM-dd');
    const dayOrders = getOrdersForDate(orders, dateStr);
    const dayExpenses = getExpensesForDate(expenses, dateStr);
    const sales = calcTotal(dayOrders);
    const exp = calcExpenseTotal(dayExpenses);
    return {
      date: format(d, 'EEE'),
      fullDate: dateStr,
      sales,
      expenses: exp,
      profit: sales - exp,
    };
  });
};
