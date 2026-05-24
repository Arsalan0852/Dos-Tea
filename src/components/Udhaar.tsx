import React, { useState } from 'react';
import { Plus, Trash2, X, Check, Users, Phone, ChevronRight, ChevronDown, IndianRupee } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatCurrency, today } from '../utils/helpers';
import type { Customer } from '../types';

export const Udhaar: React.FC = () => {
  const { customers, addCustomer, addCreditTransaction, deleteCustomer } = useStore();
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [showTx, setShowTx] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showDelete, setShowDelete] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [txType, setTxType] = useState<'credit' | 'payment'>('credit');
  const [txAmount, setTxAmount] = useState('');
  const [txDesc, setTxDesc] = useState('');

  const totalPending = customers.reduce((s, c) => s + Math.max(0, c.totalCredit - c.totalPaid), 0);
  const pendingCustomers = customers.filter(c => c.totalCredit - c.totalPaid > 0);
  const clearedCustomers = customers.filter(c => c.totalCredit - c.totalPaid <= 0);

  const handleAddCustomer = () => {
    if (!newName.trim()) return;
    addCustomer(newName.trim(), newPhone.trim());
    setNewName('');
    setNewPhone('');
    setShowAddCustomer(false);
  };

  const handleAddTx = () => {
    if (!selectedCustomer || !txAmount) return;
    const amount = parseFloat(txAmount);
    if (amount <= 0) return;
    addCreditTransaction(selectedCustomer.id, {
      type: txType,
      amount,
      description: txDesc.trim() || (txType === 'credit' ? 'Udhaar diya' : 'Payment mili'),
      date: today(),
    });
    setTxAmount('');
    setTxDesc('');
    setShowTx(false);
    setSelectedCustomer(null);
  };

  const openTx = (customer: Customer, type: 'credit' | 'payment') => {
    setSelectedCustomer(customer);
    setTxType(type);
    setShowTx(true);
  };

  const getPending = (c: Customer) => Math.max(0, c.totalCredit - c.totalPaid);

  const CustomerCard: React.FC<{ customer: Customer }> = ({ customer }) => {
    const pending = getPending(customer);
    const isExpanded = expandedId === customer.id;
    const isCleared = pending <= 0;

    return (
      <div className={`bg-stone-800 rounded-2xl overflow-hidden border ${!isCleared ? 'border-purple-700/30' : 'border-transparent'}`}>
        <div
          className="p-4 flex items-center gap-3 cursor-pointer"
          onClick={() => setExpandedId(isExpanded ? null : customer.id)}
        >
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg ${isCleared ? 'bg-green-800 text-green-300' : 'bg-purple-800 text-purple-200'}`}>
            {customer.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-white font-semibold flex items-center gap-2">
              {customer.name}
              {isCleared && <span className="text-green-400 text-xs bg-green-900/40 px-2 py-0.5 rounded-full">Cleared ✓</span>}
            </div>
            <div className="flex items-center gap-1 text-stone-400 text-xs mt-0.5">
              <Phone size={10} /> {customer.phone || 'No phone'}
            </div>
            <div className="flex items-center gap-4 mt-1">
              <span className="text-xs text-stone-500">Total: <span className="text-stone-300">{formatCurrency(customer.totalCredit)}</span></span>
              <span className="text-xs text-stone-500">Paid: <span className="text-green-400">{formatCurrency(customer.totalPaid)}</span></span>
            </div>
          </div>
          <div className="text-right">
            <div className={`font-bold text-lg ${isCleared ? 'text-green-400' : 'text-red-400'}`}>
              {formatCurrency(pending)}
            </div>
            <div className="text-stone-500 text-xs">pending</div>
            {isExpanded ? <ChevronDown size={16} className="text-stone-400 ml-auto mt-1" /> : <ChevronRight size={16} className="text-stone-400 ml-auto mt-1" />}
          </div>
        </div>

        {isExpanded && (
          <div className="border-t border-stone-700 px-4 pb-4">
            {/* Actions */}
            <div className="flex gap-2 mt-3 mb-3">
              <button
                onClick={() => openTx(customer, 'credit')}
                className="flex-1 bg-purple-700 text-white py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-1.5"
              >
                <IndianRupee size={14} /> Add Udhaar
              </button>
              {pending > 0 && (
                <button
                  onClick={() => openTx(customer, 'payment')}
                  className="flex-1 bg-green-700 text-white py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-1.5"
                >
                  <Check size={14} /> Mark Paid
                </button>
              )}
              <button
                onClick={() => setShowDelete(customer.id)}
                className="w-10 h-10 bg-red-900/30 rounded-xl flex items-center justify-center text-red-400"
              >
                <Trash2 size={15} />
              </button>
            </div>

            {/* Transaction History */}
            {customer.transactions.length > 0 && (
              <div>
                <div className="text-stone-400 text-xs font-semibold mb-2">Transaction History</div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {[...customer.transactions].reverse().map(tx => (
                    <div key={tx.id} className="flex items-center gap-2 bg-stone-700/50 rounded-xl p-2.5">
                      <div className={`w-2 h-2 rounded-full ${tx.type === 'credit' ? 'bg-red-400' : 'bg-green-400'}`} />
                      <div className="flex-1 min-w-0">
                        <div className="text-white text-xs truncate">{tx.description}</div>
                        <div className="text-stone-500 text-xs">{tx.date}</div>
                      </div>
                      <div className={`font-semibold text-sm ${tx.type === 'credit' ? 'text-red-400' : 'text-green-400'}`}>
                        {tx.type === 'credit' ? '+' : '-'}{formatCurrency(tx.amount)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="pb-24 px-3 pt-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-white text-xl font-bold">Udhaar / Credit</h2>
          <div className="text-stone-400 text-sm">{customers.length} customers</div>
        </div>
        <button
          onClick={() => setShowAddCustomer(true)}
          className="bg-purple-700 text-white px-4 py-2.5 rounded-xl font-semibold flex items-center gap-2 text-sm"
        >
          <Plus size={16} /> Customer
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="bg-red-900/40 rounded-xl p-3 text-center">
          <div className="text-red-400 text-xl font-bold">{formatCurrency(totalPending)}</div>
          <div className="text-stone-500 text-xs mt-0.5">Total Baki</div>
        </div>
        <div className="bg-orange-900/40 rounded-xl p-3 text-center">
          <div className="text-orange-400 text-xl font-bold">{pendingCustomers.length}</div>
          <div className="text-stone-500 text-xs mt-0.5">Pending</div>
        </div>
        <div className="bg-green-900/40 rounded-xl p-3 text-center">
          <div className="text-green-400 text-xl font-bold">{clearedCustomers.length}</div>
          <div className="text-stone-500 text-xs mt-0.5">Cleared</div>
        </div>
      </div>

      {/* Pending Customers */}
      {pendingCustomers.length > 0 && (
        <div className="mb-4">
          <div className="text-red-400 text-sm font-semibold mb-2 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
            Pending ({pendingCustomers.length})
          </div>
          <div className="space-y-3">
            {pendingCustomers.map(c => <CustomerCard key={c.id} customer={c} />)}
          </div>
        </div>
      )}

      {/* Cleared Customers */}
      {clearedCustomers.length > 0 && (
        <div className="mb-4">
          <div className="text-green-400 text-sm font-semibold mb-2 flex items-center gap-2">
            ✓ Cleared ({clearedCustomers.length})
          </div>
          <div className="space-y-3">
            {clearedCustomers.map(c => <CustomerCard key={c.id} customer={c} />)}
          </div>
        </div>
      )}

      {customers.length === 0 && (
        <div className="text-center py-16">
          <Users size={48} className="text-stone-600 mx-auto mb-3" />
          <div className="text-stone-500">Koi customer nahi hai abhi</div>
          <button
            onClick={() => setShowAddCustomer(true)}
            className="mt-4 bg-purple-700 text-white px-6 py-2.5 rounded-full text-sm font-semibold"
          >
            + Pehla Customer Add Karo
          </button>
        </div>
      )}

      {/* Delete Confirm */}
      {showDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
          <div className="bg-stone-800 rounded-2xl p-6 w-full max-w-sm">
            <div className="text-white font-bold text-lg mb-2">Delete Customer?</div>
            <div className="text-stone-400 text-sm mb-5">Saara udhaar record bhi delete ho jayega.</div>
            <div className="flex gap-3">
              <button onClick={() => setShowDelete(null)} className="flex-1 bg-stone-700 text-white py-3 rounded-xl font-semibold">Cancel</button>
              <button
                onClick={() => { deleteCustomer(showDelete); setShowDelete(null); }}
                className="flex-1 bg-red-600 text-white py-3 rounded-xl font-semibold"
              >Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Customer Form */}
      {showAddCustomer && (
        <div className="fixed inset-0 z-50 flex flex-col">
          <div className="flex-1 bg-black/60" onClick={() => setShowAddCustomer(false)} />
          <div className="bg-stone-900 rounded-t-3xl">
            <div className="flex items-center justify-between p-4 border-b border-stone-700">
              <div className="text-white font-bold text-lg">Naya Customer</div>
              <button onClick={() => setShowAddCustomer(false)} className="text-stone-400"><X size={22} /></button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="text-stone-300 text-sm font-semibold">Naam *</label>
                <input
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="Customer ka naam"
                  className="mt-1.5 w-full bg-stone-700 text-white rounded-xl px-4 py-3 text-sm outline-none placeholder:text-stone-500"
                />
              </div>
              <div>
                <label className="text-stone-300 text-sm font-semibold">Phone (optional)</label>
                <input
                  value={newPhone}
                  onChange={e => setNewPhone(e.target.value)}
                  type="tel"
                  placeholder="9876543210"
                  className="mt-1.5 w-full bg-stone-700 text-white rounded-xl px-4 py-3 text-sm outline-none placeholder:text-stone-500"
                />
              </div>
              <button
                onClick={handleAddCustomer}
                disabled={!newName.trim()}
                className="w-full bg-purple-700 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Plus size={20} /> Add Customer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Transaction Form */}
      {showTx && selectedCustomer && (
        <div className="fixed inset-0 z-50 flex flex-col">
          <div className="flex-1 bg-black/60" onClick={() => setShowTx(false)} />
          <div className="bg-stone-900 rounded-t-3xl">
            <div className="flex items-center justify-between p-4 border-b border-stone-700">
              <div className="text-white font-bold text-lg">
                {txType === 'credit' ? '📝 Add Udhaar' : '✅ Mark Payment'}
              </div>
              <button onClick={() => setShowTx(false)} className="text-stone-400"><X size={22} /></button>
            </div>
            <div className="p-4 space-y-4">
              <div className="bg-stone-800 rounded-xl p-3 flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-800 rounded-xl flex items-center justify-center font-bold text-lg text-purple-200">
                  {selectedCustomer.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="text-white font-semibold">{selectedCustomer.name}</div>
                  <div className="text-red-400 text-sm">Pending: {formatCurrency(getPending(selectedCustomer))}</div>
                </div>
              </div>

              <div className="flex gap-2">
                {(['credit', 'payment'] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => setTxType(t)}
                    className={`flex-1 py-3 rounded-xl font-semibold text-sm transition-all
                      ${txType === t
                        ? t === 'credit' ? 'bg-red-700 text-white' : 'bg-green-700 text-white'
                        : 'bg-stone-700 text-stone-300'}`}
                  >
                    {t === 'credit' ? '📝 Udhaar' : '✅ Payment'}
                  </button>
                ))}
              </div>

              <div>
                <label className="text-stone-300 text-sm font-semibold">Amount (₹) *</label>
                <input
                  type="number"
                  value={txAmount}
                  onChange={e => setTxAmount(e.target.value)}
                  placeholder="0"
                  className="mt-1.5 w-full bg-stone-700 text-white rounded-xl px-4 py-3 text-sm outline-none"
                />
              </div>
              <div>
                <label className="text-stone-300 text-sm font-semibold">Description</label>
                <input
                  value={txDesc}
                  onChange={e => setTxDesc(e.target.value)}
                  placeholder="e.g. Chai + Snacks"
                  className="mt-1.5 w-full bg-stone-700 text-white rounded-xl px-4 py-3 text-sm outline-none placeholder:text-stone-500"
                />
              </div>
              <button
                onClick={handleAddTx}
                disabled={!txAmount}
                className={`w-full text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 disabled:opacity-50
                  ${txType === 'credit' ? 'bg-red-700' : 'bg-green-700'}`}
              >
                <Check size={20} /> Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
