import React, { useState } from 'react';
import { BarChart2, TrendingUp, TrendingDown, Award, Calendar, CalendarDays } from 'lucide-react';
import { useStore } from '../store/useStore';
import {
  formatCurrency, today, getOrdersForDate, getOrdersForWeek, getOrdersForMonth,
  getExpensesForDate, getExpensesForWeek, getExpensesForMonth,
  calcTotal, calcExpenseTotal, getTopItems, getMostProfitable, getLast7Days
} from '../utils/helpers';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { format as fmtDate } from 'date-fns';

type Period = 'daily' | 'weekly' | 'monthly' | 'date';

const COLORS = ['#d97706', '#dc2626', '#2563eb', '#7c3aed', '#059669', '#ea580c'];

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{name: string; value: number; color: string}>; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-stone-800 border border-stone-600 rounded-xl p-3 shadow-xl">
        <div className="text-stone-300 text-xs mb-1">{label}</div>
        {payload.map((p, i) => (
          <div key={i} className="text-sm font-semibold" style={{ color: p.color }}>
            {p.name}: ₹{p.value?.toFixed(0) ?? 0}
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export const Reports: React.FC = () => {
  const { orders, expenses } = useStore();
  const [period, setPeriod] = useState<Period>('daily');
  const [customDate, setCustomDate] = useState(fmtDate(new Date(), 'yyyy-MM-dd'));

  const todayStr = today();

  const getOrders = () => {
    if (period === 'daily') return getOrdersForDate(orders, todayStr);
    if (period === 'weekly') return getOrdersForWeek(orders);
    if (period === 'monthly') return getOrdersForMonth(orders);
    if (period === 'date') return getOrdersForDate(orders, customDate);
    return getOrdersForDate(orders, todayStr);
  };

  const getExpenses = () => {
    if (period === 'daily') return getExpensesForDate(expenses, todayStr);
    if (period === 'weekly') return getExpensesForWeek(expenses);
    if (period === 'monthly') return getExpensesForMonth(expenses);
    if (period === 'date') return getExpensesForDate(expenses, customDate);
    return getExpensesForDate(expenses, todayStr);
  };

  const periodOrders = getOrders();
  const periodExpenses = getExpenses();
  const totalSales = calcTotal(periodOrders);
  const totalExpenses = calcExpenseTotal(periodExpenses);
  const profit = totalSales - totalExpenses;
  const topItems = getTopItems(periodOrders);
  const topProfitable = getMostProfitable(periodOrders);
  const chartData = getLast7Days(orders, expenses);

  // Payment breakdown
  const payBreakdown = { Cash: 0, UPI: 0, Credit: 0 };
  periodOrders.forEach(o => {
    if (o.paymentBreakdown) {
      payBreakdown.Cash += o.paymentBreakdown.cash || 0;
      payBreakdown.UPI += o.paymentBreakdown.upi || 0;
      payBreakdown.Credit += o.paymentBreakdown.credit || 0;
      return;
    }
    if (o.paymentType === 'Cash') payBreakdown.Cash += o.total;
    if (o.paymentType === 'UPI') payBreakdown.UPI += o.total;
    if (o.paymentType === 'Credit') payBreakdown.Credit += o.total;
  });
  const pieData = Object.entries(payBreakdown)
    .filter(([, v]) => v > 0)
    .map(([name, value]) => ({ name, value }));

  // Category sales breakdown
  const catBreakdown: Record<string, number> = {};
  periodOrders.forEach(o => o.items.forEach(ci => {
    const cat = ci.menuItem.category;
    catBreakdown[cat] = (catBreakdown[cat] || 0) + ci.menuItem.sellingPrice * ci.quantity;
  }));
  const catData = Object.entries(catBreakdown).map(([name, value]) => ({ name, value }));

  const profitMargin = totalSales > 0 ? ((profit / totalSales) * 100).toFixed(1) : '0';
  const avgOrderValue = periodOrders.length > 0 ? (totalSales / periodOrders.length).toFixed(0) : '0';

  return (
    <div className="pb-24 px-3 pt-4">
      {/* Header */}
      <div className="mb-5">
        <h2 className="text-white text-xl font-bold flex items-center gap-2">
          <BarChart2 className="text-amber-400" size={22} />
          Reports & Analytics
        </h2>
        <div className="text-stone-400 text-sm">Aapka business ki poori report</div>
      </div>

      {/* Period Tabs */}
      <div className="flex bg-stone-800 rounded-2xl p-1 mb-5 gap-0.5">
        {(['daily', 'weekly', 'monthly', 'date'] as Period[]).map(p => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`flex-1 py-2.5 rounded-xl font-semibold text-xs capitalize transition-all
              ${period === p ? 'bg-amber-600 text-white shadow-md' : 'text-stone-400'}`}
          >
            {p === 'daily' ? 'Aaj' : p === 'weekly' ? 'Week' : p === 'monthly' ? 'Month' : 'Date'}
          </button>
        ))}
      </div>

      {/* Custom Date Picker */}
      {period === 'date' && (
        <div className="flex items-center gap-2 mb-5 bg-stone-800 border border-amber-600/30 rounded-2xl px-3 py-2.5">
          <CalendarDays size={16} className="text-amber-400 shrink-0" />
          <input
            type="date"
            value={customDate}
            max={fmtDate(new Date(), 'yyyy-MM-dd')}
            onChange={e => setCustomDate(e.target.value)}
            className="bg-transparent text-white text-sm outline-none flex-1"
          />
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <div className="bg-gradient-to-br from-amber-700 to-amber-900 rounded-2xl p-4">
          <div className="text-amber-200 text-xs font-semibold mb-1">Total Sales</div>
          <div className="text-white text-2xl font-bold">{formatCurrency(totalSales)}</div>
          <div className="text-amber-300 text-xs mt-1">{periodOrders.length} orders</div>
        </div>
        <div className={`bg-gradient-to-br ${profit >= 0 ? 'from-green-700 to-green-900' : 'from-red-700 to-red-900'} rounded-2xl p-4`}>
          <div className={`${profit >= 0 ? 'text-green-200' : 'text-red-200'} text-xs font-semibold mb-1 flex items-center gap-1`}>
            {profit >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            Net Profit
          </div>
          <div className="text-white text-2xl font-bold">{formatCurrency(profit)}</div>
          <div className={`${profit >= 0 ? 'text-green-300' : 'text-red-300'} text-xs mt-1`}>{profitMargin}% margin</div>
        </div>
        <div className="bg-gradient-to-br from-red-800 to-red-950 rounded-2xl p-4">
          <div className="text-red-200 text-xs font-semibold mb-1">Total Expenses</div>
          <div className="text-white text-2xl font-bold">{formatCurrency(totalExpenses)}</div>
          <div className="text-red-300 text-xs mt-1">{periodExpenses.length} entries</div>
        </div>
        <div className="bg-gradient-to-br from-blue-800 to-blue-950 rounded-2xl p-4">
          <div className="text-blue-200 text-xs font-semibold mb-1">Avg Order</div>
          <div className="text-white text-2xl font-bold">{formatCurrency(parseFloat(avgOrderValue))}</div>
          <div className="text-blue-300 text-xs mt-1">per order</div>
        </div>
      </div>

      {/* 7-Day Chart */}
      <div className="bg-stone-800 rounded-2xl p-4 mb-4">
        <div className="text-white font-semibold mb-3 text-sm flex items-center gap-2">
          <Calendar size={16} className="text-amber-400" />
          7-Din ka Sales Trend
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#d97706" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#d97706" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#16a34a" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#44403c" />
            <XAxis dataKey="date" tick={{ fill: '#a8a29e', fontSize: 11 }} />
            <YAxis tick={{ fill: '#a8a29e', fontSize: 10 }} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="sales" stroke="#d97706" fill="url(#salesGrad)" strokeWidth={2} name="Sales" />
            <Area type="monotone" dataKey="profit" stroke="#16a34a" fill="url(#profitGrad)" strokeWidth={2} name="Profit" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Payment Breakdown */}
      {pieData.length > 0 && (
        <div className="bg-stone-800 rounded-2xl p-4 mb-4">
          <div className="text-white font-semibold mb-3 text-sm">Payment Method Breakdown</div>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="50%" height={140}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={60} dataKey="value" strokeWidth={0}>
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={i === 0 ? '#16a34a' : i === 1 ? '#2563eb' : '#7c3aed'} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {pieData.map((p, i) => (
                <div key={p.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: i === 0 ? '#16a34a' : i === 1 ? '#2563eb' : '#7c3aed' }} />
                  <div className="flex-1 text-stone-300 text-sm">{p.name}</div>
                  <div className="text-white font-semibold text-sm">{formatCurrency(p.value)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Category Breakdown */}
      {catData.length > 0 && (
        <div className="bg-stone-800 rounded-2xl p-4 mb-4">
          <div className="text-white font-semibold mb-3 text-sm">Category-wise Sales</div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={catData} layout="vertical" margin={{ top: 0, right: 10, left: 40, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#44403c" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#a8a29e', fontSize: 10 }} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#a8a29e', fontSize: 11 }} width={80} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" name="Sales" radius={[0, 4, 4, 0]}>
                {catData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Top Selling Items */}
      {topItems.length > 0 && (
        <div className="bg-stone-800 rounded-2xl p-4 mb-4">
          <div className="text-white font-semibold mb-3 flex items-center gap-2 text-sm">
            <Award className="text-amber-400" size={16} />
            Top Selling Items
          </div>
          <div className="space-y-3">
            {topItems.map((item, i) => (
              <div key={item.name} className="flex items-center gap-3">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold
                  ${i === 0 ? 'bg-amber-500 text-amber-950' : i === 1 ? 'bg-stone-400 text-stone-950' : i === 2 ? 'bg-amber-800 text-amber-200' : 'bg-stone-700 text-stone-300'}`}>
                  {i + 1}
                </div>
                <span className="text-lg">{item.emoji}</span>
                <div className="flex-1">
                  <div className="text-white text-sm font-medium">{item.name}</div>
                  <div className="h-1.5 bg-stone-700 rounded-full mt-1">
                    <div
                      className="h-full bg-amber-600 rounded-full"
                      style={{ width: `${topItems[0].quantity > 0 ? (item.quantity / topItems[0].quantity) * 100 : 0}%` }}
                    />
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-amber-400 font-bold text-sm">{formatCurrency(item.revenue)}</div>
                  <div className="text-stone-500 text-xs">{item.quantity} sold</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Most Profitable */}
      {topProfitable.length > 0 && (
        <div className="bg-stone-800 rounded-2xl p-4 mb-4">
          <div className="text-white font-semibold mb-3 flex items-center gap-2 text-sm">
            <TrendingUp className="text-green-400" size={16} />
            Most Profitable Items
          </div>
          <div className="space-y-2">
            {topProfitable.map((item) => (
              <div key={item.name} className="flex items-center gap-3 bg-stone-700/50 rounded-xl p-3">
                <span className="text-lg">{item.emoji}</span>
                <div className="flex-1">
                  <div className="text-white text-sm font-medium">{item.name}</div>
                </div>
                <div className="text-green-400 font-bold text-sm">{formatCurrency(item.profit)} profit</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No Data State */}
      {periodOrders.length === 0 && (
        <div className="text-center py-12">
          <BarChart2 size={48} className="text-stone-600 mx-auto mb-3" />
          <div className="text-stone-500">Is period mein koi data nahi hai</div>
          <div className="text-stone-600 text-sm mt-1">Orders place karo to report dikhega</div>
        </div>
      )}
    </div>
  );
};
