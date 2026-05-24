import React from 'react';
import { Home, ShoppingCart, Package, BarChart2, BookOpen, Settings, Utensils } from 'lucide-react';
import { useStore } from './store/useStore';
import { Dashboard } from './components/Dashboard';
import { OrderScreen } from './components/OrderScreen';
import { MenuManagement } from './components/MenuManagement';
import { Inventory } from './components/Inventory';
import { Expenses } from './components/Expenses';
import { Udhaar } from './components/Udhaar';
import { Reports } from './components/Reports';
import { Settings as SettingsScreen } from './components/Settings';
import { SalesHistory } from './components/SalesHistory';

export default function App() {
  const { activeTab, setActiveTab, cart, inventory } = useStore();
  const [showMore, setShowMore] = React.useState(false);

  const cartCount = cart.reduce((s, c) => s + c.quantity, 0);
  const lowStockCount = inventory.filter(i => i.currentStock <= i.lowStockAlert).length;

  const moreTabIds = ['menu', 'expenses', 'udhaar', 'settings', 'inventory'];
  const moreActive = moreTabIds.includes(activeTab);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'orders': return <OrderScreen />;
      case 'sales': return <SalesHistory />;
      case 'menu': return <MenuManagement />;
      case 'inventory': return <Inventory />;
      case 'expenses': return <Expenses />;
      case 'udhaar': return <Udhaar />;
      case 'reports': return <Reports />;
      case 'settings': return <SettingsScreen />;
      default: return <Dashboard />;
    }
  };

  const moreItems = [
    { id: 'menu', label: 'Menu Items', icon: <Utensils size={20} />, emoji: '🍵' },
    { id: 'inventory', label: 'Inventory', icon: <Package size={20} />, emoji: '📦', badge: lowStockCount > 0 ? lowStockCount : undefined },
    { id: 'expenses', label: 'Kharcha', icon: <BookOpen size={20} />, emoji: '💸' },
    { id: 'udhaar', label: 'Udhaar', icon: <span className="text-lg font-bold leading-none">₹</span>, emoji: '📓' },
    { id: 'settings', label: 'Settings', icon: <Settings size={20} />, emoji: '⚙️' },
  ];

  return (
    <div className="min-h-screen bg-stone-950 text-white max-w-md mx-auto relative">
      {/* Main Content */}
      <div className="overflow-y-auto" style={{ height: '100dvh', paddingBottom: '80px' }}>
        {renderContent()}
      </div>

      {/* More Menu Overlay */}
      {showMore && (
        <>
          <div
            className="fixed inset-0 z-30 bg-black/50"
            onClick={() => setShowMore(false)}
          />
          <div className="fixed bottom-20 left-3 right-3 z-40 max-w-md mx-auto" style={{ maxWidth: 'calc(448px - 24px)' }}>
            <div className="bg-stone-800 border border-stone-600/40 rounded-2xl p-3 shadow-2xl">
              <div className="text-stone-500 text-xs font-semibold px-2 mb-2 uppercase tracking-wide">More Options</div>
              <div className="grid grid-cols-3 gap-2">
                {moreItems.map(item => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setShowMore(false);
                    }}
                    className={`relative flex flex-col items-center gap-2 p-3 rounded-xl transition-all
                      ${activeTab === item.id ? 'bg-amber-600/20 border border-amber-600/30' : 'bg-stone-700/50 hover:bg-stone-700'}`}
                  >
                    {item.badge && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 bg-orange-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                        {item.badge}
                      </div>
                    )}
                    <span className="text-2xl">{item.emoji}</span>
                    <span className={`text-xs font-semibold ${activeTab === item.id ? 'text-amber-400' : 'text-stone-300'}`}>
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 z-20 max-w-md mx-auto">
        <div className="bg-stone-900/95 backdrop-blur-md border-t border-stone-700/50">
          <div className="flex items-end justify-around px-2 pt-2 pb-3">
            {/* Home */}
            <NavBtn
              active={activeTab === 'dashboard'}
              onClick={() => { setActiveTab('dashboard'); setShowMore(false); }}
              icon={<Home size={23} />}
              label="Home"
            />

            {/* Reports */}
            <NavBtn
              active={activeTab === 'reports'}
              onClick={() => { setActiveTab('reports'); setShowMore(false); }}
              icon={<BarChart2 size={23} />}
              label="Reports"
            />

            {/* Center FAB - Orders only */}
            <button
              onClick={() => { setActiveTab('orders'); setShowMore(false); }}
              className="flex flex-col items-center -mt-5"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-amber-700 rounded-2xl flex items-center justify-center shadow-2xl border-4 border-stone-900 active:scale-95 transition-transform">
                <span className="text-3xl">☕</span>
              </div>
              <span className="text-amber-400 text-xs font-bold mt-1">Order</span>
            </button>

            {/* Sales */}
            <NavBtn
              active={activeTab === 'sales'}
              onClick={() => { setActiveTab('sales'); setShowMore(false); }}
              icon={<BarChart2 size={23} />}
              label="Sales"
            />

            {/* More */}
            <button
              onClick={() => setShowMore(prev => !prev)}
              className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all relative
                ${(showMore || moreActive) ? 'text-amber-400' : 'text-stone-500'}`}
            >
              {lowStockCount > 0 && (
                <div className="absolute -top-1 right-1 w-4 h-4 bg-orange-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                  !
                </div>
              )}
              <div className="grid grid-cols-2 gap-0.5 w-5 h-5">
                {[0,1,2,3].map(i => (
                  <div
                    key={i}
                    className={`w-2 h-2 rounded-sm transition-all ${(showMore || moreActive) ? 'bg-amber-400' : 'bg-stone-500'}`}
                  />
                ))}
              </div>
              <span className="text-xs font-semibold">More</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const NavBtn: React.FC<{
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  badge?: number;
}> = ({ active, onClick, icon, label, badge }) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all relative
      ${active ? 'text-amber-400' : 'text-stone-500'}`}
  >
    {badge && badge > 0 ? (
      <div className="absolute -top-1 right-1 w-4 h-4 bg-orange-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
        {badge}
      </div>
    ) : null}
    {icon}
    <span className="text-xs font-semibold">{label}</span>
  </button>
);
