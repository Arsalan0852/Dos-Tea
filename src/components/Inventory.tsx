import React, { useState } from 'react';
import { Plus, Edit2, Trash2, X, Check, AlertTriangle, Package, ArrowUp, ArrowDown } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatCurrency } from '../utils/helpers';
import type { InventoryItem } from '../types';

const defaultForm: Omit<InventoryItem, 'id'> = {
  name: '', unit: 'Kg', currentStock: 0, lowStockAlert: 1, costPerUnit: 0
};

const UNITS = ['Kg', 'Litre', 'Gram', 'Unit', 'Pack (100)', 'Dozen', 'Piece', 'Box'];

export const Inventory: React.FC = () => {
  const { inventory, addInventoryItem, updateInventoryItem, deleteInventoryItem, updateStock } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<InventoryItem, 'id'>>(defaultForm);
  const [showDelete, setShowDelete] = useState<string | null>(null);
  const [stockAdjust, setStockAdjust] = useState<{ id: string; value: string } | null>(null);

  const lowStockItems = inventory.filter(i => i.currentStock <= i.lowStockAlert);
  const totalValue = inventory.reduce((s, i) => s + i.currentStock * i.costPerUnit, 0);

  const startEdit = (item: InventoryItem) => {
    setForm({ name: item.name, unit: item.unit, currentStock: item.currentStock, lowStockAlert: item.lowStockAlert, costPerUnit: item.costPerUnit });
    setEditingId(item.id);
    setShowForm(true);
  };

  const handleSave = () => {
    if (!form.name.trim()) return;
    if (editingId) updateInventoryItem(editingId, form);
    else addInventoryItem(form);
    setShowForm(false);
    setEditingId(null);
    setForm(defaultForm);
  };

  const handleStockAdjust = (id: string, type: 'add' | 'remove') => {
    if (!stockAdjust || stockAdjust.id !== id) return;
    const val = parseFloat(stockAdjust.value) || 0;
    if (val <= 0) return;
    updateStock(id, type === 'add' ? val : -val);
    setStockAdjust(null);
  };

  const stockPercent = (item: InventoryItem) => {
    const max = Math.max(item.currentStock, item.lowStockAlert * 3);
    return Math.min(100, (item.currentStock / max) * 100);
  };

  return (
    <div className="pb-24 px-3 pt-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-white text-xl font-bold">Inventory</h2>
          <div className="text-stone-400 text-sm">{inventory.length} items • Value: {formatCurrency(totalValue)}</div>
        </div>
        <button
          onClick={() => { setForm(defaultForm); setEditingId(null); setShowForm(true); }}
          className="bg-amber-600 text-white px-4 py-2.5 rounded-xl font-semibold flex items-center gap-2 text-sm"
        >
          <Plus size={16} /> Add
        </button>
      </div>

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <div className="bg-red-900/40 border border-red-600/40 rounded-2xl p-4 mb-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="text-red-400" size={18} />
            <div className="text-red-300 font-semibold">{lowStockItems.length} Item{lowStockItems.length > 1 ? 's' : ''} Low/Out of Stock!</div>
          </div>
          <div className="space-y-1">
            {lowStockItems.map(i => (
              <div key={i.id} className="text-red-400 text-sm">
                ⚠ {i.name}: {i.currentStock} {i.unit} remaining
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Total Stock Value */}
      <div className="bg-gradient-to-r from-amber-900/40 to-stone-800 rounded-2xl p-4 mb-4 flex items-center gap-3">
        <Package className="text-amber-400" size={24} />
        <div>
          <div className="text-stone-400 text-xs">Total Inventory Value</div>
          <div className="text-white text-xl font-bold">{formatCurrency(totalValue)}</div>
        </div>
      </div>

      {/* Inventory List */}
      <div className="space-y-3">
        {inventory.map(item => {
          const isLow = item.currentStock <= item.lowStockAlert;
          const isEmpty = item.currentStock === 0;
          const pct = stockPercent(item);
          const isAdjusting = stockAdjust?.id === item.id;

          return (
            <div key={item.id} className={`bg-stone-800 rounded-2xl p-4 border ${isEmpty ? 'border-red-600/40' : isLow ? 'border-orange-600/40' : 'border-transparent'}`}>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-white font-semibold">{item.name}</span>
                    {isEmpty && <span className="bg-red-700 text-red-200 text-xs px-1.5 py-0.5 rounded-full">Empty!</span>}
                    {isLow && !isEmpty && <span className="bg-orange-700 text-orange-200 text-xs px-1.5 py-0.5 rounded-full">Low</span>}
                  </div>
                  <div className="text-stone-400 text-xs mt-0.5">{formatCurrency(item.costPerUnit)}/{item.unit} • Alert: {item.lowStockAlert}</div>
                </div>
                <div className="flex gap-1.5">
                  <button onClick={() => startEdit(item)} className="w-8 h-8 bg-blue-700/30 rounded-lg flex items-center justify-center text-blue-400">
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => setShowDelete(item.id)} className="w-8 h-8 bg-red-700/30 rounded-lg flex items-center justify-center text-red-400">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {/* Stock Level */}
              <div className="mb-3">
                <div className="flex justify-between text-sm mb-1">
                  <span className={`font-bold ${isEmpty ? 'text-red-400' : isLow ? 'text-orange-400' : 'text-white'}`}>
                    {item.currentStock} {item.unit}
                  </span>
                  <span className="text-stone-500 text-xs">Value: {formatCurrency(item.currentStock * item.costPerUnit)}</span>
                </div>
                <div className="h-2 bg-stone-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${isEmpty ? 'bg-red-600' : isLow ? 'bg-orange-500' : 'bg-green-500'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              {/* Stock Adjust */}
              {isAdjusting ? (
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={stockAdjust.value}
                    onChange={e => setStockAdjust({ id: item.id, value: e.target.value })}
                    placeholder="Amount"
                    className="flex-1 bg-stone-700 text-white rounded-xl px-3 py-2 text-sm outline-none"
                  />
                  <button
                    onClick={() => handleStockAdjust(item.id, 'add')}
                    className="bg-green-700 text-white px-3 py-2 rounded-xl text-sm font-semibold flex items-center gap-1"
                  >
                    <ArrowUp size={14} /> Add
                  </button>
                  <button
                    onClick={() => handleStockAdjust(item.id, 'remove')}
                    className="bg-red-700 text-white px-3 py-2 rounded-xl text-sm font-semibold flex items-center gap-1"
                  >
                    <ArrowDown size={14} /> Use
                  </button>
                  <button onClick={() => setStockAdjust(null)} className="text-stone-400 p-1"><X size={16} /></button>
                </div>
              ) : (
                <button
                  onClick={() => setStockAdjust({ id: item.id, value: '' })}
                  className="text-amber-400 text-sm font-semibold"
                >
                  + Update Stock
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Delete Confirm */}
      {showDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
          <div className="bg-stone-800 rounded-2xl p-6 w-full max-w-sm">
            <div className="text-white font-bold text-lg mb-2">Delete Item?</div>
            <div className="text-stone-400 text-sm mb-5">Yeh item delete ho jayega.</div>
            <div className="flex gap-3">
              <button onClick={() => setShowDelete(null)} className="flex-1 bg-stone-700 text-white py-3 rounded-xl font-semibold">Cancel</button>
              <button
                onClick={() => { deleteInventoryItem(showDelete); setShowDelete(null); }}
                className="flex-1 bg-red-600 text-white py-3 rounded-xl font-semibold"
              >Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex flex-col">
          <div className="flex-1 bg-black/60" onClick={() => setShowForm(false)} />
          <div className="bg-stone-900 rounded-t-3xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-stone-700 sticky top-0 bg-stone-900">
              <div className="text-white font-bold text-lg">{editingId ? 'Edit Item' : 'Add Inventory Item'}</div>
              <button onClick={() => setShowForm(false)} className="text-stone-400"><X size={22} /></button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="text-stone-300 text-sm font-semibold">Item ka Naam *</label>
                <input
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Milk, Tea Powder"
                  className="mt-1.5 w-full bg-stone-700 text-white rounded-xl px-4 py-3 text-sm outline-none placeholder:text-stone-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-stone-300 text-sm font-semibold">Unit</label>
                  <select
                    value={form.unit}
                    onChange={e => setForm(f => ({ ...f, unit: e.target.value }))}
                    className="mt-1.5 w-full bg-stone-700 text-white rounded-xl px-4 py-3 text-sm outline-none"
                  >
                    {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-stone-300 text-sm font-semibold">Cost/Unit (₹)</label>
                  <input
                    type="number"
                    value={form.costPerUnit || ''}
                    onChange={e => setForm(f => ({ ...f, costPerUnit: parseFloat(e.target.value) || 0 }))}
                    placeholder="0"
                    className="mt-1.5 w-full bg-stone-700 text-white rounded-xl px-4 py-3 text-sm outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-stone-300 text-sm font-semibold">Current Stock</label>
                  <input
                    type="number"
                    value={form.currentStock || ''}
                    onChange={e => setForm(f => ({ ...f, currentStock: parseFloat(e.target.value) || 0 }))}
                    placeholder="0"
                    className="mt-1.5 w-full bg-stone-700 text-white rounded-xl px-4 py-3 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="text-stone-300 text-sm font-semibold">Low Alert</label>
                  <input
                    type="number"
                    value={form.lowStockAlert || ''}
                    onChange={e => setForm(f => ({ ...f, lowStockAlert: parseFloat(e.target.value) || 0 }))}
                    placeholder="1"
                    className="mt-1.5 w-full bg-stone-700 text-white rounded-xl px-4 py-3 text-sm outline-none"
                  />
                </div>
              </div>
              <button
                onClick={handleSave}
                disabled={!form.name.trim()}
                className="w-full bg-amber-600 text-white py-4 rounded-2xl font-bold text-base flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Check size={20} /> {editingId ? 'Update' : 'Add Item'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
