import React, { useState } from 'react';
import { Settings as SettingsIcon, Trash2, Download, RefreshCw, Info, Coffee } from 'lucide-react';
import { useStore } from '../store/useStore';
import { format } from 'date-fns';
import { clearPosDatabase } from '../store/dbStorage';

export const Settings: React.FC = () => {
  const { orders, expenses, menuItems, inventory, customers, clearAllData } = useStore();
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const exportData = () => {
    const data = { orders, expenses, menuItems, inventory, customers, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dostea-backup-${format(new Date(), 'yyyy-MM-dd')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearStorage = async () => {
    clearAllData();
    await clearPosDatabase();
    localStorage.removeItem('dostea-pos-storage');
    window.location.reload();
  };

  const stats = [
    { label: 'Total Orders', value: orders.length, emoji: '🛒' },
    { label: 'Total Expenses', value: expenses.length, emoji: '💸' },
    { label: 'Menu Items', value: menuItems.length, emoji: '🍵' },
    { label: 'Inventory Items', value: inventory.length, emoji: '📦' },
    { label: 'Customers', value: customers.length, emoji: '👤' },
  ];

  return (
    <div className="pb-24 px-3 pt-4">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-amber-600 rounded-2xl flex items-center justify-center">
          <SettingsIcon className="text-white" size={24} />
        </div>
        <div>
          <h2 className="text-white text-xl font-bold">Settings</h2>
          <div className="text-stone-400 text-sm">App settings & data</div>
        </div>
      </div>

      {/* App Info */}
      <div className="bg-gradient-to-br from-amber-900/50 to-stone-800 rounded-2xl p-5 mb-5 text-center">
        <div className="text-5xl mb-2">☕</div>
        <div className="text-white text-2xl font-bold">DOS-TEA</div>
        <div className="text-amber-400 text-sm">POS & Business Manager</div>
        <div className="text-stone-500 text-xs mt-1">Version 1.0.0 • Made with ❤️ for Chai Lovers</div>
      </div>

      {/* Data Stats */}
      <div className="bg-stone-800 rounded-2xl p-4 mb-4">
        <div className="text-white font-semibold mb-3 text-sm flex items-center gap-2">
          <Info size={16} className="text-amber-400" /> Data Overview
        </div>
        <div className="grid grid-cols-2 gap-3">
          {stats.map(s => (
            <div key={s.label} className="bg-stone-700/60 rounded-xl p-3 flex items-center gap-2">
              <span className="text-xl">{s.emoji}</span>
              <div>
                <div className="text-white font-bold">{s.value}</div>
                <div className="text-stone-400 text-xs">{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Data Actions */}
      <div className="bg-stone-800 rounded-2xl p-4 mb-4">
        <div className="text-white font-semibold mb-3 text-sm">Data Management</div>
        <div className="space-y-3">
          <button
            onClick={exportData}
            className="w-full bg-blue-700/30 border border-blue-600/30 text-blue-300 py-3.5 rounded-xl font-semibold flex items-center gap-3 px-4 hover:bg-blue-700/40 transition-colors"
          >
            <Download size={18} />
            <div className="text-left">
              <div>Export / Backup Data</div>
              <div className="text-blue-400/70 text-xs font-normal">JSON format mein save karo</div>
            </div>
          </button>
          <button
            onClick={() => setShowClearConfirm(true)}
            className="w-full bg-red-900/30 border border-red-700/30 text-red-400 py-3.5 rounded-xl font-semibold flex items-center gap-3 px-4 hover:bg-red-900/40 transition-colors"
          >
            <Trash2 size={18} />
            <div className="text-left">
              <div>Clear All Data</div>
              <div className="text-red-500/70 text-xs font-normal">Saara data delete kar do (cannot undo!)</div>
            </div>
          </button>
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-stone-700/60 border border-stone-600/30 text-stone-300 py-3.5 rounded-xl font-semibold flex items-center gap-3 px-4 hover:bg-stone-700 transition-colors"
          >
            <RefreshCw size={18} />
            <div className="text-left">
              <div>Refresh App</div>
              <div className="text-stone-500 text-xs font-normal">App ko reload karo</div>
            </div>
          </button>
        </div>
      </div>

      {/* Offline Note */}
      <div className="bg-green-900/30 border border-green-700/30 rounded-2xl p-4 mb-4">
        <div className="text-green-300 font-semibold text-sm mb-1">✅ Offline Ready</div>
        <div className="text-green-400/70 text-xs">
          Yeh app internet ke bina bhi kaam karta hai. Saara data aapke device mein save hota hai.
          Regular backup karte raho!
        </div>
      </div>

      {/* Help */}
      <div className="bg-stone-800 rounded-2xl p-4">
        <div className="text-white font-semibold mb-3 text-sm">
          <Coffee className="inline mr-2 text-amber-400" size={16} />
          Quick Guide
        </div>
        <div className="space-y-3 text-sm">
          {[
            { icon: '🏠', title: 'Dashboard', desc: 'Aaj ki bikri, kharcha, aur profit dekho' },
            { icon: '🛒', title: 'Orders', desc: 'Items select karo → Cart → Payment karo' },
            { icon: '📦', title: 'Inventory', desc: 'Stock update karo, low stock alerts dekho' },
            { icon: '💸', title: 'Expenses', desc: 'Roz ka kharcha add karo by category' },
            { icon: '📓', title: 'Udhaar', desc: 'Customer credit track karo, payment mark karo' },
            { icon: '📊', title: 'Reports', desc: 'Daily/weekly/monthly report aur charts dekho' },
          ].map(h => (
            <div key={h.title} className="flex gap-3">
              <span className="text-lg shrink-0">{h.icon}</span>
              <div>
                <div className="text-white font-medium">{h.title}</div>
                <div className="text-stone-400 text-xs">{h.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Clear Confirm */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
          <div className="bg-stone-800 rounded-2xl p-6 w-full max-w-sm">
            <div className="text-red-400 text-4xl text-center mb-3">⚠️</div>
            <div className="text-white font-bold text-lg text-center mb-2">Saara Data Delete Karo?</div>
            <div className="text-stone-400 text-sm text-center mb-5">
              Yeh action undo nahi ho sakta! Pehle backup lo.
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 bg-stone-700 text-white py-3 rounded-xl font-semibold"
              >Cancel</button>
              <button
                onClick={clearStorage}
                className="flex-1 bg-red-600 text-white py-3 rounded-xl font-semibold"
              >Delete All</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
