
import React from 'react';
import { UserState, Page } from '../types';

interface HealthProps {
  user: UserState;
  onNavigate: (page: Page) => void;
}

const HealthMetrics: React.FC<HealthProps> = () => {
  return (
    <div className="h-[70vh] flex flex-col items-center justify-center p-10 page-enter">
      <div className="relative group mb-12">
        <div className="absolute -inset-4 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-full blur-xl opacity-50 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
        <div className="relative w-32 h-32 bg-[hsl(222,47%,9%)] rounded-3xl border border-white/10 flex items-center justify-center shadow-2xl backdrop-blur-sm group-hover:scale-105 transition-transform duration-300">
          <i className="fa-solid fa-lock text-4xl text-slate-500 group-hover:text-cyan-400 transition-colors duration-300"></i>
        </div>
        <div className="absolute -bottom-3 -right-3 w-12 h-12 bg-[hsl(222,47%,11%)] rounded-xl border border-white/10 flex items-center justify-center shadow-lg">
            <i className="fa-solid fa-heart-pulse text-slate-600 text-sm"></i>
        </div>
      </div>

      <h2 className="text-5xl font-black text-white tracking-tighter uppercase italic mb-6 text-center">
        Health <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">Module</span>
      </h2>

      <p className="text-slate-500 text-center max-w-md text-sm font-medium leading-relaxed tracking-wide mb-10">
        This neural interface is currently locked for maintenance and upgrades. Biometric synchronization protocols will resume in the next cycle.
      </p>

      <div className="flex items-center gap-3 px-6 py-3 bg-cyan-950/30 border border-cyan-500/20 rounded-full backdrop-blur-md">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
        </span>
        <span className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.2em]">Coming Soon</span>
      </div>
    </div>
  );
};

export default HealthMetrics;
