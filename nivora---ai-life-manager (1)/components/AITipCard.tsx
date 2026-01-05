
import React, { useState, useEffect } from 'react';
import { geminiService } from '../services/gemini';

interface AITipCardProps {
  context: string;
  data: any;
  color?: 'cyan' | 'indigo' | 'emerald' | 'amber' | 'rose' | 'violet';
}

const AITipCard: React.FC<AITipCardProps> = ({ context, data, color = 'cyan' }) => {
  const [tip, setTip] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const colors = {
    cyan: 'border-cyan-500/20 text-cyan-400 bg-cyan-500/5',
    indigo: 'border-indigo-500/20 text-indigo-400 bg-indigo-500/5',
    emerald: 'border-emerald-500/20 text-emerald-400 bg-emerald-500/5',
    amber: 'border-amber-500/20 text-amber-400 bg-amber-500/5',
    rose: 'border-rose-500/20 text-rose-400 bg-rose-500/5',
    violet: 'border-violet-500/20 text-violet-400 bg-violet-500/5',
  };

  const glowColors = {
    cyan: 'shadow-cyan-500/10',
    indigo: 'shadow-indigo-500/10',
    emerald: 'shadow-emerald-500/10',
    amber: 'shadow-amber-500/10',
    rose: 'shadow-rose-500/10',
    violet: 'shadow-violet-500/10',
  };

  const fetchTip = async () => {
    setLoading(true);
    const result = await geminiService.generateContextualTip(context, data);
    setTip(result);
    setLoading(false);
  };

  useEffect(() => {
    fetchTip();
  }, [context]); // Refresh when page changes

  return (
    <div className={`lux-card p-6 border ${colors[color]} ${glowColors[color]} relative overflow-hidden transition-all duration-500`}>
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs bg-black/20 ${loading ? 'animate-pulse' : ''}`}>
            <i className="fa-solid fa-sparkles"></i>
          </div>
          <div>
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">Neural Advice</h4>
            <p className="text-[11px] font-black text-white uppercase tracking-tight">{context} synchronization</p>
          </div>
        </div>
        <button 
          onClick={fetchTip}
          disabled={loading}
          className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-all active:scale-90"
        >
          <i className={`fa-solid fa-arrows-rotate text-[10px] ${loading ? 'animate-spin' : ''}`}></i>
        </button>
      </div>

      <div className="min-h-[40px] flex items-center">
        {loading ? (
          <div className="space-y-2 w-full">
            <div className="h-2 bg-white/5 rounded-full w-full animate-pulse"></div>
            <div className="h-2 bg-white/5 rounded-full w-2/3 animate-pulse"></div>
          </div>
        ) : (
          <p className="text-xs font-medium text-slate-300 leading-relaxed italic animate-in fade-in slide-in-from-left-2 duration-700">
            "{tip}"
          </p>
        )}
      </div>

      {/* Background visual element */}
      <div className={`absolute -right-4 -bottom-4 w-24 h-24 blur-[40px] rounded-full opacity-20 pointer-events-none ${
        color === 'cyan' ? 'bg-cyan-500' : 
        color === 'indigo' ? 'bg-indigo-500' :
        color === 'emerald' ? 'bg-emerald-500' :
        color === 'amber' ? 'bg-amber-500' :
        color === 'rose' ? 'bg-rose-500' : 'bg-violet-500'
      }`}></div>
    </div>
  );
};

export default AITipCard;
