import React from 'react';
import { TrendingUp, TrendingDown, ShoppingBag, AlertTriangle, Package, Users } from 'lucide-react';
import { useStore } from '../store/useStore';
import {
  formatCurrency, today, getOrdersForDate, getExpensesForDate,
  calcTotal, calcExpenseTotal, getTopItems, getLast7Days
} from '../utils/helpers';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const StatCard: React.FC<{
  label: string; value: string; sub?: string;
  color: string; icon: React.ReactNode; trend?: 'up' | 'down' | 'neutral';
}> = ({ label, value, sub, color, icon, trend }) => (
  <div className={`rounded-2xl p-4 ${color} shadow-lg`}>
    <div className="flex items-center justify-between mb-2">
      <div className="text-white/80 text-xs font-semibold uppercase tracking-wide">{label}</div>
      <div className="text-white/70">{icon}</div>
    </div>
    <div className="text-2xl font-bold text-white">{value}</div>
    {sub && <div className="text-white/70 text-xs mt-1">{sub}</div>}
    {trend && (
      <div className={`flex items-center gap-1 mt-1 text-xs ${trend === 'up' ? 'text-green-200' : trend === 'down' ? 'text-red-200' : 'text-white/60'}`}>
        {trend === 'up' ? <TrendingUp size={12} /> : trend === 'down' ? <TrendingDown size={12} /> : null}
        {trend === 'up' ? 'Accha chal raha hai!' : trend === 'down' ? 'Expenses zyada hai' : ''}
      </div>
    )}
  </div>
);

export const Dashboard: React.FC = () => {
  const { orders, expenses, inventory, customers, setActiveTab } = useStore();
  const todayStr = today();
  const todayOrders = getOrdersForDate(orders, todayStr);
  const todayExpenses = getExpensesForDate(expenses, todayStr);

  const totalSales = calcTotal(todayOrders);
  const totalExpenses = calcExpenseTotal(todayExpenses);
  const profit = totalSales - totalExpenses;
  const topItems = getTopItems(todayOrders);
  const chartData = getLast7Days(orders, expenses);

  const lowStockItems = inventory.filter(i => i.currentStock <= i.lowStockAlert);
  const totalAlerts = lowStockItems.length;
  const pendingCredit = customers.reduce((s, c) => s + (c.totalCredit - c.totalPaid), 0);

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Subah' : hour < 17 ? 'Dopahar' : 'Shaam';

  return (
    <div className="pb-24 px-3 pt-4 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="text-amber-400 text-sm font-medium">{greeting} ki chai ☕</div>
          <h1 className="text-white text-2xl font-bold">DOS-TEA</h1>
          <div className="text-stone-400 text-xs">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
        </div>
        <div className="w-14 h-14 rounded-2xl bg-amber-600 flex items-center justify-center text-2xl shadow-lg">
          ☕
        </div>
      </div>

      {/* Alerts */}
      {totalAlerts > 0 && (
        <div
          className="bg-red-900/60 border border-red-600/50 rounded-2xl p-3 flex items-center gap-3 cursor-pointer"
          onClick={() => setActiveTab('inventory')}
        >
          <AlertTriangle className="text-red-400 shrink-0" size={20} />
          <div>
            <div className="text-red-300 font-semibold text-sm">{totalAlerts} Low Stock Alert{totalAlerts > 1 ? 's' : ''}!</div>
            <div className="text-red-400/70 text-xs">Tap to check inventory</div>
          </div>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          label="Aaj ki Bikri" value={formatCurrency(totalSales)}
          sub={`${todayOrders.length} orders`}
          color="bg-gradient-to-br from-amber-600 to-amber-800"
          icon={<ShoppingBag size={20} />} trend="up"
        />
        <StatCard
          label="Aaj ka Kharcha" value={formatCurrency(totalExpenses)}
          sub={`${todayExpenses.length} entries`}
          color="bg-gradient-to-br from-red-700 to-red-900"
          icon={<TrendingDown size={20} />}
        />
        <StatCard
          label="Aaj ka Munafa"
          value={formatCurrency(profit)}
          sub={profit >= 0 ? 'Profit 🎉' : 'Loss ⚠️'}
          color={profit >= 0
            ? "bg-gradient-to-br from-green-700 to-green-900"
            : "bg-gradient-to-br from-orange-700 to-orange-900"}
          icon={<TrendingUp size={20} />}
          trend={profit >= 0 ? 'up' : 'down'}
        />
        <StatCard
          label="Udhaar Baki"
          value={formatCurrency(pendingCredit)}
          sub={`${customers.length} customers`}
          color="bg-gradient-to-br from-purple-700 to-purple-900"
          icon={<Users size={20} />}
        />
      </div>

      {/* Quick Actions */}
      <div>
        <div className="text-stone-300 text-sm font-semibold mb-3 px-1">⚡ Quick Actions</div>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'New Order', emoji: '🛒', tab: 'orders', color: 'bg-amber-700' },
            { label: 'Add Expense', emoji: '💸', tab: 'expenses', color: 'bg-red-800' },
            { label: 'Reports', emoji: '📊', tab: 'reports', color: 'bg-blue-800' },
          ].map(a => (
            <button
              key={a.tab}
              onClick={() => setActiveTab(a.tab)}
              className={`${a.color} rounded-2xl p-3 text-center hover:opacity-90 active:scale-95 transition-all`}
            >
              <div className="text-2xl mb-1">{a.emoji}</div>
              <div className="text-white text-xs font-semibold">{a.label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="bg-stone-800 rounded-2xl p-4">
        <div className="text-white font-semibold mb-3 flex items-center gap-2">
          <TrendingUp size={16} className="text-amber-400" />
          7-Din ka Overview
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#44403c" />
            <XAxis dataKey="date" tick={{ fill: '#a8a29e', fontSize: 11 }} />
            <YAxis tick={{ fill: '#a8a29e', fontSize: 10 }} />
            <Tooltip
              contentStyle={{ background: '#1c1917', border: '1px solid #44403c', borderRadius: 8, color: '#fff' }}
              formatter={(v) => [`₹${Number(v ?? 0).toFixed(0)}`, '']}
            />
            <Legend wrapperStyle={{ fontSize: 11, color: '#a8a29e' }} />
            <Bar dataKey="sales" fill="#d97706" radius={[4, 4, 0, 0]} name="Bikri" />
            <Bar dataKey="expenses" fill="#dc2626" radius={[4, 4, 0, 0]} name="Kharcha" />
            <Bar dataKey="profit" fill="#16a34a" radius={[4, 4, 0, 0]} name="Munafa" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Top Selling */}
      {topItems.length > 0 && (
        <div className="bg-stone-800 rounded-2xl p-4">
          <div className="text-white font-semibold mb-3 flex items-center gap-2">
            <Package size={16} className="text-amber-400" />
            Aaj ke Top Items
          </div>
          <div className="space-y-2">
            {topItems.map((item, i) => (
              <div key={item.name} className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-full bg-amber-700/30 flex items-center justify-center text-xs font-bold text-amber-400">
                  {i + 1}
                </div>
                <div className="text-lg">{item.emoji}</div>
                <div className="flex-1">
                  <div className="text-white text-sm font-medium">{item.name}</div>
                  <div className="text-stone-400 text-xs">{item.quantity} bechey</div>
                </div>
                <div className="text-amber-400 font-bold text-sm">{formatCurrency(item.revenue)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Today's Orders Preview */}
      {todayOrders.length === 0 && (
        <div className="bg-stone-800/50 rounded-2xl p-8 text-center">
          <div className="text-4xl mb-2">☕</div>
          <div className="text-stone-400 text-sm">Aaj koi order nahi hai abhi</div>
          <button
            onClick={() => setActiveTab('orders')}
            className="mt-3 bg-amber-600 text-white px-6 py-2 rounded-full text-sm font-semibold hover:bg-amber-500 transition-colors"
          >
            Pehla Order Lelo!
          </button>
        </div>
      )}
    </div>
  );
};
