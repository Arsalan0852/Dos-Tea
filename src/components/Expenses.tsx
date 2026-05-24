import React, { useState } from 'react';
import { Plus, Trash2, X, Check, TrendingDown, Calendar } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatCurrency, today, getExpensesForDate } from '../utils/helpers';
import { format } from 'date-fns';
import type { ExpenseCategory } from '../types';

const CATEGORIES: ExpenseCategory[] = ['Milk', 'Gas', 'Staff', 'Rent', 'Electricity', 'Raw Material', 'Other'];
const CAT_EMOJI: Record<ExpenseCategory, string> = {
  Milk: '🥛', Gas: '🔥', Staff: '👤', Rent: '🏠', Electricity: '⚡', 'Raw Material': '🌿', Other: '📦'
};
const CAT_COLOR: Record<ExpenseCategory, string> = {
  Milk: 'bg-blue-700', Gas: 'bg-orange-700', Staff: 'bg-purple-700', Rent: 'bg-red-700',
  Electricity: 'bg-yellow-700', 'Raw Material': 'bg-green-700', Other: 'bg-stone-600'
};

interface ExpenseForm {
  description: string;
  category: ExpenseCategory;
  amount: string;
  date: string;
}

export const Expenses: React.FC = () => {
  const { expenses, addExpense, deleteExpense } = useStore();
  const todayStr = today();
  const [showForm, setShowForm] = useState(false);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [showDelete, setShowDelete] = useState<string | null>(null);
  const [form, setForm] = useState<ExpenseForm>({
    description: '', category: 'Milk', amount: '', date: todayStr
  });

  const dayExpenses = getExpensesForDate(expenses, selectedDate);
  const dayTotal = dayExpenses.reduce((s, e) => s + e.amount, 0);

  // Category breakdown for today
  const catBreakdown: Partial<Record<ExpenseCategory, number>> = {};
  dayExpenses.forEach(e => {
    catBreakdown[e.category] = (catBreakdown[e.category] || 0) + e.amount;
  });

  const handleSave = () => {
    const amount = parseFloat(form.amount);
    if (!amount || amount <= 0 || !form.description.trim()) return;
    addExpense({
      description: form.description.trim(),
      category: form.category,
      amount,
      date: form.date,
    });
    setForm({ description: '', category: 'Milk', amount: '', date: todayStr });
    setShowForm(false);
  };

  const quickAdd = (desc: string, cat: ExpenseCategory, amt: number) => {
    addExpense({ description: desc, category: cat, amount: amt, date: todayStr });
  };

  return (
    <div className="pb-24 px-3 pt-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-white text-xl font-bold">Expenses / Kharcha</h2>
          <div className="text-stone-400 text-sm">Daily expense tracker</div>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-red-700 text-white px-4 py-2.5 rounded-xl font-semibold flex items-center gap-2 text-sm"
        >
          <Plus size={16} /> Add
        </button>
      </div>

      {/* Date Picker */}
      <div className="bg-stone-800 rounded-2xl p-3 mb-4 flex items-center gap-3">
        <Calendar size={18} className="text-amber-400" />
        <input
          type="date"
          value={selectedDate}
          max={todayStr}
          onChange={e => setSelectedDate(e.target.value)}
          className="flex-1 bg-transparent text-white text-sm outline-none"
        />
      </div>

      {/* Day Summary */}
      <div className="bg-gradient-to-r from-red-900/50 to-stone-800 rounded-2xl p-4 mb-4">
        <div className="flex items-center gap-3">
          <TrendingDown className="text-red-400" size={24} />
          <div>
            <div className="text-stone-400 text-xs">
              {selectedDate === todayStr ? 'Aaj ka' : format(new Date(selectedDate + 'T00:00:00'), 'dd MMM')} Total Kharcha
            </div>
            <div className="text-red-400 text-2xl font-bold">{formatCurrency(dayTotal)}</div>
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      {Object.keys(catBreakdown).length > 0 && (
        <div className="bg-stone-800 rounded-2xl p-4 mb-4">
          <div className="text-white font-semibold mb-3 text-sm">Category-wise Breakdown</div>
          <div className="space-y-2">
            {(Object.entries(catBreakdown) as [ExpenseCategory, number][]).sort((a, b) => b[1] - a[1]).map(([cat, amt]) => (
              <div key={cat} className="flex items-center gap-3">
                <div className={`w-8 h-8 ${CAT_COLOR[cat]} rounded-lg flex items-center justify-center text-base`}>
                  {CAT_EMOJI[cat]}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between">
                    <span className="text-white text-sm">{cat}</span>
                    <span className="text-red-400 font-semibold text-sm">{formatCurrency(amt)}</span>
                  </div>
                  <div className="h-1.5 bg-stone-700 rounded-full mt-1">
                    <div
                      className="h-full bg-red-600 rounded-full"
                      style={{ width: `${dayTotal > 0 ? (amt / dayTotal) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Add Buttons */}
      {selectedDate === todayStr && (
        <div className="mb-4">
          <div className="text-stone-400 text-xs font-semibold mb-2 px-1">⚡ Quick Add</div>
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Milk ₹550', cat: 'Milk' as ExpenseCategory, amt: 550, desc: 'Milk purchase' },
              { label: 'Gas ₹900', cat: 'Gas' as ExpenseCategory, amt: 900, desc: 'Gas refill' },
              { label: 'Staff ₹200', cat: 'Staff' as ExpenseCategory, amt: 200, desc: 'Staff payment' },
              { label: 'Tea Powder ₹200', cat: 'Raw Material' as ExpenseCategory, amt: 200, desc: 'Tea powder' },
            ].map(q => (
              <button
                key={q.label}
                onClick={() => quickAdd(q.desc, q.cat, q.amt)}
                className="bg-stone-700 text-white px-3 py-2 rounded-xl text-sm font-medium hover:bg-stone-600 active:scale-95 transition-all"
              >
                {CAT_EMOJI[q.cat]} {q.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Expense List */}
      <div className="space-y-2">
        {dayExpenses.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-2">💰</div>
            <div className="text-stone-500 text-sm">Is din ka koi kharcha nahi hai</div>
            <button
              onClick={() => setShowForm(true)}
              className="mt-3 bg-red-700 text-white px-6 py-2 rounded-full text-sm font-semibold"
            >
              + Kharcha Add Karo
            </button>
          </div>
        ) : (
          dayExpenses.map(exp => (
            <div key={exp.id} className="bg-stone-800 rounded-xl p-3.5 flex items-center gap-3">
              <div className={`w-10 h-10 ${CAT_COLOR[exp.category]} rounded-xl flex items-center justify-center text-lg shrink-0`}>
                {CAT_EMOJI[exp.category]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-white font-medium text-sm truncate">{exp.description}</div>
                <div className="text-stone-500 text-xs">{exp.category}</div>
              </div>
              <div className="text-red-400 font-bold text-base mr-2">{formatCurrency(exp.amount)}</div>
              <button
                onClick={() => setShowDelete(exp.id)}
                className="w-8 h-8 bg-red-900/30 rounded-lg flex items-center justify-center text-red-400"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Delete Confirm */}
      {showDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
          <div className="bg-stone-800 rounded-2xl p-6 w-full max-w-sm">
            <div className="text-white font-bold text-lg mb-2">Delete Expense?</div>
            <div className="text-stone-400 text-sm mb-5">Yeh entry delete ho jayegi.</div>
            <div className="flex gap-3">
              <button onClick={() => setShowDelete(null)} className="flex-1 bg-stone-700 text-white py-3 rounded-xl font-semibold">Cancel</button>
              <button
                onClick={() => { deleteExpense(showDelete); setShowDelete(null); }}
                className="flex-1 bg-red-600 text-white py-3 rounded-xl font-semibold"
              >Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex flex-col">
          <div className="flex-1 bg-black/60" onClick={() => setShowForm(false)} />
          <div className="bg-stone-900 rounded-t-3xl">
            <div className="flex items-center justify-between p-4 border-b border-stone-700">
              <div className="text-white font-bold text-lg">Add Kharcha</div>
              <button onClick={() => setShowForm(false)} className="text-stone-400"><X size={22} /></button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="text-stone-300 text-sm font-semibold">Description *</label>
                <input
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="e.g. Milk purchase from dairy"
                  className="mt-1.5 w-full bg-stone-700 text-white rounded-xl px-4 py-3 text-sm outline-none placeholder:text-stone-500"
                />
              </div>

              <div>
                <label className="text-stone-300 text-sm font-semibold">Category</label>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setForm(f => ({ ...f, category: cat }))}
                      className={`px-3 py-2 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-all
                        ${form.category === cat ? 'bg-red-700 text-white' : 'bg-stone-700 text-stone-300'}`}
                    >
                      {CAT_EMOJI[cat]} {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-stone-300 text-sm font-semibold">Amount (₹) *</label>
                  <input
                    type="number"
                    value={form.amount}
                    onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                    placeholder="0"
                    className="mt-1.5 w-full bg-stone-700 text-white rounded-xl px-4 py-3 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="text-stone-300 text-sm font-semibold">Date</label>
                  <input
                    type="date"
                    value={form.date}
                    max={todayStr}
                    onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                    className="mt-1.5 w-full bg-stone-700 text-white rounded-xl px-4 py-3 text-sm outline-none"
                  />
                </div>
              </div>

              <button
                onClick={handleSave}
                disabled={!form.description.trim() || !form.amount}
                className="w-full bg-red-700 text-white py-4 rounded-2xl font-bold text-base flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Check size={20} /> Add Kharcha
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
