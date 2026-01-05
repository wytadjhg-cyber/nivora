import React, { useState } from 'react';
import { UserState } from '../types';

interface InsightsProps {
  user: UserState;
}

const InsightsCenter: React.FC<InsightsProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'coaching' | 'patterns' | 'future'>('coaching');

  return (
    <div className="p-10 max-w-5xl mx-auto space-y-10 page-enter">
      <div>
        <h2 className="text-4xl font-bold text-slate-50 tracking-tight">Neural <span className="text-gradient">Coaching</span></h2>
        <p className="text-[hsl(215,20%,55%)] text-sm mt-3 font-medium">Deep behavioral learning applied to your life architecture.</p>
      </div>

      <div className="flex gap-8 border-b border-white/[0.03]">
        {(['coaching', 'patterns', 'future'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-4 px-2 text-[11px] font-black uppercase tracking-[0.25em] transition-all relative ${
              activeTab === tab ? 'text-[hsl(175,80%,50%)]' : 'text-slate-600 hover:text-slate-300'
            }`}
          >
            {tab}
            {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[hsl(175,80%,50%)] shadow-[0_0_10px_rgba(34,211,238,0.5)]" />}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          {user.insights.map((insight, idx) => (
            <div key={insight.id} className="lux-card p-10 border-white/[0.03] hover:border-[hsl(175,80%,50%)]/20 transition-all group animate-in slide-in-from-bottom duration-700" style={{ animationDelay: `${idx * 150}ms` }}>
              <div className="flex justify-between items-start mb-8">
                <div className="flex items-center gap-4">
                  <div className={`px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-[0.2em] ${
                    insight.urgency === 'high' ? 'bg-rose-500/15 text-rose-400' :
                    insight.urgency === 'medium' ? 'bg-amber-500/15 text-amber-400' :
                    'bg-[hsl(175,80%,50%)]/15 text-[hsl(175,80%,50%)]'
                  }`}>
                    {insight.urgency} urgency
                  </div>
                  <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">{insight.type} habit</span>
                </div>
                <button className="text-slate-700 hover:text-[hsl(175,80%,50%)] transition-colors">
                  <i className="fa-solid fa-bookmark text-sm"></i>
                </button>
              </div>
              <h3 className="text-2xl font-bold text-slate-100 mb-6 leading-tight tracking-tight">{insight.text}</h3>
              <div className="p-6 bg-slate-900/50 rounded-3xl border border-white/[0.03] mb-8 relative overflow-hidden group/box">
                <div className="absolute top-0 left-0 w-1 h-full bg-[hsl(175,80%,50%)]/30"></div>
                <p className="text-[10px] font-black text-[hsl(175,80%,50%)] uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                  <i className="fa-solid fa-bolt"></i> Behavioral Optimization
                </p>
                <p className="text-sm text-slate-400 leading-relaxed font-medium italic">
                  "{insight.actionable}"
                </p>
              </div>
              <div className="flex gap-5">
                <button className="flex-1 py-4 bg-[hsl(175,80%,50%)] hover:bg-[hsl(175,80%,60%)] rounded-2xl text-[11px] font-black uppercase tracking-[0.3em] text-slate-950 transition-all hover:scale-[1.03] active:scale-95 shadow-[0_0_30px_rgba(34,211,238,0.2)]">
                  Execute Plan
                </button>
                <button className="px-8 py-4 bg-slate-900/80 hover:bg-slate-800 rounded-2xl text-[11px] font-black uppercase tracking-[0.3em] text-slate-400 hover:text-white border border-white/[0.03] transition-all active:scale-95">
                  Defer
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-8">
          <div className="lux-card p-8 border-white/[0.03] shadow-2xl">
            <h4 className="text-[11px] font-black text-slate-200 mb-8 uppercase tracking-[0.3em]">Correlation Index</h4>
            <div className="space-y-8">
              <CorrelationNode label="Deep Sleep vs. Morning Focus" correlation="+0.82" />
              <CorrelationNode label="Late Meals vs. Heart Rate" correlation="-0.45" />
              <CorrelationNode label="Exercise vs. Habit Resistance" correlation="+0.68" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-900/30 to-[#020617] rounded-[32px] p-8 border border-indigo-500/10 text-center shadow-2xl relative overflow-hidden group">
            <div className="absolute top-[-50px] right-[-50px] w-32 h-32 bg-indigo-500/10 blur-[50px] rounded-full"></div>
            <div className="w-14 h-14 bg-indigo-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-[0_0_25px_rgba(99,102,241,0.4)] transition-transform group-hover:scale-110 duration-500">
              <i className="fa-solid fa-sparkles text-xl text-white"></i>
            </div>
            <h4 className="text-lg font-black text-slate-100 mb-3 uppercase tracking-tight">Neural Deep Chat</h4>
            <p className="text-[11px] text-slate-500 mb-8 font-bold uppercase tracking-widest leading-relaxed">Analyze hidden patterns via linguistic interface.</p>
            <button className="w-full py-4 bg-indigo-500 hover:bg-indigo-400 rounded-2xl text-[11px] font-black uppercase tracking-[0.3em] text-white transition-all shadow-[0_0_25px_rgba(99,102,241,0.2)] active:scale-95">
              Start Session
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const CorrelationNode = ({ label, correlation }: any) => (
  <div className="space-y-3">
    <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
      <span className="text-slate-500">{label}</span>
      <span className={correlation.startsWith('+') ? 'text-emerald-400' : 'text-rose-400'}>{correlation}</span>
    </div>
    <div className="w-full bg-slate-900 rounded-full h-1 overflow-hidden">
      <div 
        className={`h-full ${correlation.startsWith('+') ? 'bg-emerald-500' : 'bg-rose-500'} opacity-30`} 
        style={{ width: `${Math.abs(parseFloat(correlation)) * 100}%` }}
      />
    </div>
  </div>
);

export default InsightsCenter;