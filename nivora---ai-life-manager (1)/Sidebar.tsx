
import React from 'react';
import { Page } from '../types';

interface SidebarProps {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  isPremium: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ currentPage, setCurrentPage, isPremium }) => {
  const navItems = [
    { id: Page.Dashboard, icon: 'fa-house', label: 'Dashboard' },
    { id: Page.Tasks, icon: 'fa-check-double', label: 'Tasks' },
    { id: Page.Schedule, icon: 'fa-calendar-day', label: 'Schedule' },
    { id: Page.Finances, icon: 'fa-wallet', label: 'Finances' },
    { id: Page.Health, icon: 'fa-heart-pulse', label: 'Health' },
    { id: Page.Reports, icon: 'fa-chart-mixed', label: 'Reports' },
  ];

  return (
    <aside className="w-72 flex-shrink-0 flex flex-col bg-[hsl(222,47%,6%)] border-r border-[hsla(215,25%,20%,0.5)] h-screen sticky top-0 overflow-hidden z-[110]">
      <div className="p-10 mb-6 flex items-center gap-3 cursor-pointer group" onClick={() => setCurrentPage(Page.Dashboard)}>
        <div className="w-10 h-10 bg-[hsl(175,80%,50%)] rounded-xl flex items-center justify-center text-[hsl(222,47%,6%)] shadow-lg shadow-[hsla(175,80%,50%,0.2)] group-hover:scale-110 transition-transform">
          <i className="fa-solid fa-wind text-base"></i>
        </div>
        <h1 className="text-2xl font-extrabold text-white tracking-tighter uppercase italic text-gradient">Nivora</h1>
      </div>

      <nav className="flex-1 space-y-2 px-6">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setCurrentPage(item.id)}
            className={`w-full flex items-center gap-4 px-5 py-3 rounded-xl text-sm font-semibold transition-all group ${
              currentPage === item.id 
                ? 'bg-[hsla(175,80%,50%,0.1)] text-[hsl(175,80%,50%)] border-l-2 border-[hsl(175,80%,50%)]' 
                : 'text-[hsl(215,20%,55%)] hover:text-white hover:bg-[hsla(255,255,255,0.05)]'
            }`}
          >
            <i className={`fa-solid ${item.icon} w-5 text-center text-sm opacity-70 group-hover:opacity-100`}></i>
            <span className="flex-1 text-left tracking-tight">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-8 flex items-center gap-4 text-[hsl(215,20%,55%)] border-t border-[hsla(215,25%,20%,0.5)]">
        <div className="w-10 h-10 rounded-full bg-[hsl(222,47%,11%)] border border-[hsla(255,255,255,0.05)] flex items-center justify-center text-xs font-bold text-white shadow-inner">AL</div>
        <div className="flex-1 overflow-hidden">
          <p className="text-sm font-bold text-white truncate">Alex Loomis</p>
          <p className="text-[10px] font-semibold text-[hsl(175,80%,50%)]/60 uppercase tracking-widest">Premium Elite</p>
        </div>
        <button className="hover:text-white transition-colors opacity-40 hover:opacity-100">
          <i className="fa-solid fa-gear text-sm"></i>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
