
import React, { useMemo } from 'react';
import { UserState, MonthlyReport } from '../types';

interface ReportsProps {
  user: UserState;
}

const DetailedReports: React.FC<ReportsProps> = ({ user }) => {
  
  // Calculate the current pending report dynamically to show real-time progress
  const allReports = useMemo(() => {
     const now = new Date();
     const currentMonthName = now.toLocaleDateString('en-US', { month: 'long' });
     const currentYear = now.getFullYear();
     const INCOME_CATEGORIES = ['Salary', 'Job', 'Deposit', 'Income'];

     const currentMonthTx = user.expenses.filter(t => {
         // Simplified check assuming date strings are recent or match current year logic
         return true; // For demo, assuming all current expenses are relevant
     });

     let spent = 0;
     let earned = 0;
     
     currentMonthTx.forEach(t => {
        const cat = t.category || 'Other';
        if (t.positive) {
            if (INCOME_CATEGORIES.includes(cat)) {
                earned += t.amount;
            } else {
                spent -= t.amount; // Refund reduces spending
            }
        } else {
            spent += t.amount;
        }
     });
     spent = Math.max(0, spent);
     
     // Top Category Logic
     const catMap: Record<string, number> = {};
     currentMonthTx.forEach(t => {
        const cat = t.category || 'Other';
        if (t.positive && INCOME_CATEGORIES.includes(cat)) return;

        if (!t.positive) {
             catMap[cat] = (catMap[cat] || 0) + t.amount;
        } else {
             catMap[cat] = (catMap[cat] || 0) - t.amount;
        }
     });
     const topCat = Object.entries(catMap).sort((a,b) => b[1] - a[1])[0]?.[0] || 'None';

     // Task Metrics
     const totalTasks = user.tasks.length;
     const completedTasks = user.tasks.filter(t => t.completed).length;
     const taskCompletionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

     const pendingReport: MonthlyReport = {
         id: 'pending-report',
         month: currentMonthName,
         year: currentYear,
         finance: {
             spent: spent,
             income: earned > 0 ? earned : user.monthlyIncome,
             topCategory: topCat
         },
         health: {
             avgSleep: completedTasks, // Re-purposed for "Tasks Done"
             avgEnergy: 85, // Mock Focus Score
             habitConsistency: taskCompletionRate // Re-purposed for "Task Consistency"
         }
     };
     
     // Merge pending with history
     return [pendingReport, ...user.reports];
  }, [user.expenses, user.monthlyIncome, user.reports, user.tasks]);

  // Calculate audit countdown
  const daysInMonth = (month: number, year: number) => new Date(year, month + 1, 0).getDate();
  const now = new Date();
  const daysLeft = daysInMonth(now.getMonth(), now.getFullYear()) - now.getDate();

  return (
    <div className="p-10 max-w-6xl mx-auto space-y-10 page-enter">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-bold text-white tracking-tight">Archive & <span className="text-gradient">Intelligence</span></h2>
          <p className="text-[hsl(215,20%,55%)] text-sm mt-3 font-medium">Historical audit of your neural and capital synchronization.</p>
        </div>
      </div>

      {/* Hero Analytics Summary */}
      <div className="w-full">
        <div className="lux-card p-8 flex flex-col justify-center text-center bg-gradient-to-br from-[hsla(175,80%,50%,0.05)] to-transparent">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Next Audit In</p>
          <p className="text-4xl font-bold text-white">{daysLeft} Days</p>
          <p className="text-[10px] font-black text-[hsl(175,80%,50%)] uppercase tracking-widest mt-4">Automated Reset Active</p>
        </div>
      </div>

      {/* Monthly Reports Grid */}
      <div className="space-y-8">
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.4em] flex items-center gap-3">
          Monthly Logs
          <div className="h-px flex-1 bg-white/[0.05]"></div>
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allReports.length === 0 ? (
            <div className="col-span-full py-24 text-center lux-card border-dashed border-white/5 opacity-50">
               <i className="fa-solid fa-folder-open text-3xl mb-4 text-slate-700"></i>
               <p className="text-sm font-medium italic">Archive is currently empty. Reports are synthesized at the end of each cycle.</p>
            </div>
          ) : allReports.map((report) => (
            <div key={report.id} className={`lux-card p-8 group transition-all flex flex-col ${report.id === 'pending-report' ? 'border-emerald-500/30' : 'hover:border-[hsla(175,80%,50%,0.3)]'}`}>
              <div className="flex justify-between items-start mb-10">
                <div>
                  <h4 className="text-xl font-bold text-white flex items-center gap-2">
                    {report.month}
                    {report.id === 'pending-report' && <span className="text-[8px] bg-emerald-500 text-slate-900 px-1.5 py-0.5 rounded font-black uppercase">Live</span>}
                  </h4>
                  <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">{report.year} Fiscal • Neural Cycle</p>
                </div>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${report.id === 'pending-report' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-900 text-slate-500 group-hover:text-[hsl(175,80%,50%)]'}`}>
                  <i className="fa-solid fa-file-invoice"></i>
                </div>
              </div>

              <div className="space-y-6 flex-1">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Finance</span>
                    <span className="text-[10px] font-bold text-white">${report.finance.income - report.finance.spent} saved</span>
                  </div>
                  <div className="p-4 bg-slate-900/40 rounded-2xl border border-white/[0.03] space-y-2">
                    <div className="flex justify-between items-center text-[11px] font-bold text-slate-300">
                      <span>Spent: <span className="text-rose-400">${report.finance.spent}</span></span>
                      <span>Income: <span className="text-emerald-400">${report.finance.income}</span></span>
                    </div>
                    <div className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Peak category: {report.finance.topCategory}</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Productivity</span>
                    <span className="text-[10px] font-bold text-white">{report.health.habitConsistency}% Consistency</span>
                  </div>
                  <div className="p-4 bg-slate-900/40 rounded-2xl border border-white/[0.03] space-y-2">
                    <div className="flex justify-between items-center text-[11px] font-bold text-slate-300">
                      <span>Tasks Done: <span className="text-cyan-400">{Math.round(report.health.avgSleep)}</span></span>
                      <span>Focus: <span className="text-amber-400">{report.health.avgEnergy}%</span></span>
                    </div>
                    <div className="w-full bg-slate-950 h-1 rounded-full mt-2 overflow-hidden">
                       <div className="h-full bg-cyan-500/50" style={{ width: `${report.health.habitConsistency}%` }}></div>
                    </div>
                  </div>
                </div>
              </div>

              <button className="mt-8 w-full py-3 bg-white/[0.03] border border-white/[0.06] rounded-xl text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 hover:text-white hover:border-white/10 transition-all">
                Download Audit
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DetailedReports;
