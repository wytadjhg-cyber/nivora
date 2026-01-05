
import React from 'react';
import { Page } from '../types';

interface SidebarProps {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  isPremium: boolean;
  onLogout: () => void;
  userName: string;
  saveStatus?: 'saved' | 'saving' | 'error';
  isOpen?: boolean; // Mobile state
  onClose?: () => void; // Mobile close handler
}

const Sidebar: React.FC<SidebarProps> = React.memo(({ 
  currentPage, 
  setCurrentPage, 
  isPremium, 
  onLogout, 
  userName, 
  saveStatus = 'saved',
  isOpen = false,
  onClose 
}) => {
  const [confirmLogout, setConfirmLogout] = React.useState(false);

  const navItems = [
    { id: Page.Dashboard, icon: 'fa-house', label: 'Dashboard' },
    { id: Page.Tasks, icon: 'fa-check-double', label: 'Tasks' },
    { id: Page.Schedule, icon: 'fa-calendar-day', label: 'Schedule' },
    { id: Page.Finances, icon: 'fa-wallet', label: 'Finances' },
    { id: Page.Health, icon: 'fa-heart-pulse', label: 'Health' },
    { id: Page.Reports, icon: 'fa-chart-mixed', label: 'Reports' },
  ];

  const getInitials = (name: string) => {
    return name ? name.substring(0, 2).toUpperCase() : 'AL';
  };

  const handleNavClick = (page: Page) => {
    setCurrentPage(page);
    if (onClose) onClose();
  };

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={`fixed inset-0 bg-black/80 backdrop-blur-sm z-[150] transition-opacity duration-300 lg:hidden ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      {/* Sidebar Container */}
      <aside className={`
        fixed top-0 bottom-0 left-0 z-[160] w-72 bg-[#050505] border-r border-white/5 flex flex-col h-screen overflow-hidden transition-transform duration-300 ease-in-out
        lg:translate-x-0 lg:static lg:z-auto
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-8 mb-2 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => handleNavClick(Page.Dashboard)}>
            <div className="w-8 h-8 bg-cyan-500 rounded-lg flex items-center justify-center text-black shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform">
              <i className="fa-solid fa-wind text-sm"></i>
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight uppercase">Nivora</h1>
          </div>
          {/* Mobile Close Button */}
          <button onClick={onClose} className="lg:hidden text-slate-500 hover:text-white">
            <i className="fa-solid fa-xmark text-xl"></i>
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-4 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                currentPage === item.id 
                  ? 'bg-white/10 text-white' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <i className={`fa-solid ${item.icon} w-5 text-center text-xs ${currentPage === item.id ? 'text-cyan-400' : 'opacity-70'}`}></i>
              <span className="flex-1 text-left">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="px-4 mb-4">
          <div className="bg-white/[0.02] border border-white/5 rounded-lg p-2.5 flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Sync</span>
              <div className="flex items-center gap-2">
                  {saveStatus === 'saving' && <i className="fa-solid fa-circle-notch animate-spin text-[10px] text-cyan-500"></i>}
                  {saveStatus === 'saved' && <i className="fa-solid fa-check text-[10px] text-emerald-500"></i>}
                  {saveStatus === 'error' && <i className="fa-solid fa-triangle-exclamation text-[10px] text-rose-500"></i>}
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${
                      saveStatus === 'saving' ? 'text-cyan-500' : 
                      saveStatus === 'saved' ? 'text-slate-500' : 'text-rose-500'
                  }`}>
                      {saveStatus === 'saving' ? 'Saving...' : saveStatus === 'saved' ? 'Synced' : 'Error'}
                  </span>
              </div>
          </div>
        </div>

        <div className="p-6 border-t border-white/5 bg-[#050505]">
          {!confirmLogout ? (
            <div className="flex items-center justify-between gap-3 text-slate-400">
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="w-8 h-8 rounded-full bg-slate-800 border border-white/5 flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0">
                   {getInitials(userName || '')}
                </div>
                <div className="flex-1 overflow-hidden min-w-0">
                  <p className="text-xs font-bold text-white truncate">{userName || 'User'}</p>
                </div>
              </div>
              <button 
                onClick={() => setConfirmLogout(true)}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/5 hover:text-white transition-all"
                title="Sign Out"
              >
                <i className="fa-solid fa-right-from-bracket text-xs"></i>
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2 animate-in fade-in slide-in-from-bottom-2 duration-200">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider text-center">Log out?</p>
              <div className="flex gap-2">
                 <button 
                   onClick={onLogout}
                   className="flex-1 py-2 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/20 rounded-lg text-rose-400 text-[10px] font-bold uppercase tracking-wider"
                 >
                   Yes
                 </button>
                 <button 
                   onClick={() => setConfirmLogout(false)}
                   className="flex-1 py-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-lg text-slate-400 text-[10px] font-bold uppercase tracking-wider"
                 >
                   No
                 </button>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
});

export default Sidebar;
