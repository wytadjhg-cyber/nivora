
import React, { useMemo, useState } from 'react';
import { UserState, MonthlyReport } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, ComposedChart, Area, Line, CartesianGrid, XAxis, YAxis } from 'recharts';
import { geminiService } from '../services/gemini';

interface FinanceTrackerProps {
  user: UserState;
  onSetBudget: (amount: number) => void;
  onSetIncome: (amount: number) => void;
  onLogTransaction: (title: string, amount: number, category: string, positive: boolean) => void;
  onUpdateInsight: (insight: string) => void;
  onTriggerChat: (message: string) => void;
}

const FinanceTracker: React.FC<FinanceTrackerProps> = ({ user, onSetBudget, onSetIncome, onLogTransaction, onUpdateInsight, onTriggerChat }) => {
  const transactions = user.expenses;
  const budget = user.monthlyBudget || 0;
  const income = user.monthlyIncome || 0;
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [viewAllTransactions, setViewAllTransactions] = useState(false);
  
  // Categories considered as pure income sources (not refunds)
  const INCOME_CATEGORIES = ['Salary', 'Job', 'Deposit', 'Income'];

  // Calculate Actuals (Net Expenses)
  // Logic: Sum of Expenses - Sum of Refunds (Positive transactions NOT in Income Categories)
  const monthlyExpenses = useMemo(() => {
    let total = 0;
    transactions.forEach(t => {
      const cat = t.category || 'Other';
      // If it's a pure income source, ignore it for expense calculation
      if (t.positive && INCOME_CATEGORIES.includes(cat)) return;

      if (!t.positive) {
        total += t.amount;
      } else {
        // It's a refund or return (positive amount, but expense category)
        total -= t.amount;
      }
    });
    // Spending shouldn't generally be negative for display, but mathematically it could be if refunds > spend
    return Math.max(0, total);
  }, [transactions]);
  
  // Savings Calculation: Income Setting - Actual Net Expenses
  const netSavings = income - monthlyExpenses;
  const isNetPositive = netSavings >= 0;

  const budgetProgress = budget > 0 ? (monthlyExpenses / budget) * 100 : 0;

  // Daily Budget and Chart Data Calculation
  const dailyBudget = useMemo(() => budget > 0 ? Math.round(budget / 30) : 0, [budget]);

  const chartData = useMemo(() => {
    // 1. Calculate Monthly Rent/Housing spread
    const now = new Date();
    // Get total days in current month (e.g. 30 or 31)
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    
    let netHousingCost = 0;
    transactions.forEach(t => {
        const cat = t.category || 'Other';
        const isHousing = cat === 'Housing' || t.title.toLowerCase().includes('rent');
        
        // Only sum housing items here to spread them
        if (isHousing) {
             // If positive and NOT income category (e.g. a rent refund), subtract it
             if (t.positive && !INCOME_CATEGORIES.includes(cat)) {
                 netHousingCost -= t.amount;
             } 
             // If expense, add it
             else if (!t.positive) {
                 netHousingCost += t.amount;
             }
        }
    });
    
    // The amount to add to EVERY day in the chart
    const dailyRentSpread = Math.max(0, netHousingCost / daysInMonth);

    // 2. Generate last 7 days data
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push(d);
    }

    return days.map(d => {
       const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
       
       // Calculate daily net spending (Expenses - Refunds), EXCLUDING Housing/Rent
       const dailyNonRentAmount = transactions
         .filter(e => e.date === dateStr)
         .reduce((sum, e) => {
             const cat = e.category || 'Other';
             const isHousing = cat === 'Housing' || e.title.toLowerCase().includes('rent');

             // Skip housing here, it is already calculated in dailyRentSpread
             if (isHousing) return sum;

             if (e.positive && INCOME_CATEGORIES.includes(cat)) return sum;
             
             if (!e.positive) return sum + e.amount;
             return sum - e.amount; // Refund
         }, 0);
       
       // Combine Daily Variable Spend + Daily Rent Portion
       const totalDaily = Math.max(0, dailyNonRentAmount + dailyRentSpread);

       return { name: dateStr, amount: Math.round(totalDaily), budget: dailyBudget };
    });
  }, [transactions, dailyBudget]);

  const handleGenerateInsight = async () => {
    setIsAnalyzing(true);
    const advice = await geminiService.analyzeFinances(user.expenses, user.monthlyBudget);
    onUpdateInsight(advice);
    setIsAnalyzing(false);
  };

  // Colorful palette for categories - Neon/Vibrant for Glow Effect
  const CATEGORY_COLORS: Record<string, string> = {
    'Food': '#22d3ee', // Cyan 400
    'Dining': '#22d3ee',
    'Transportation': '#60a5fa', // Blue 400
    'Shopping': '#fbbf24', // Amber 400
    'Housing': '#818cf8', // Indigo 400
    'Entertainment': '#f472b6', // Pink 400
    'Coffee': '#e879f9', // Fuchsia 400
    'Groceries': '#2dd4bf', // Teal 400
    'Health': '#34d399', // Emerald 400
    'Salary': '#4ade80', // Green 400
    'Investment': '#a78bfa', // Violet 400
    'Other': '#94a3b8' // Slate 400
  };

  const DEFAULT_COLORS = ['#22d3ee', '#60a5fa', '#fbbf24', '#f472b6', '#a78bfa', '#34d399'];

  const categoryData = useMemo(() => {
    const cats: Record<string, number> = {};
    
    transactions.forEach(t => {
      const cat = t.category || 'Other';
      // Skip pure income entries
      if (t.positive && INCOME_CATEGORIES.includes(cat)) return;

      if (!t.positive) {
        // Expense
        cats[cat] = (cats[cat] || 0) + t.amount;
      } else {
        // Refund (Positive transaction in a spending category)
        cats[cat] = (cats[cat] || 0) - t.amount;
      }
    });
    
    return Object.entries(cats)
      .map(([name, value]) => ({ name, value }))
      .filter(item => item.value > 0) // Only show categories with net positive spending
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  const getCategoryColor = (cat: string, index: number) => {
    return CATEGORY_COLORS[cat] || DEFAULT_COLORS[index % DEFAULT_COLORS.length];
  };

  // Logic to generate the "Current Month" report live
  const allReports = useMemo(() => {
      const now = new Date();
      const currentMonthName = now.toLocaleDateString('en-US', { month: 'long' });
      const currentYear = now.getFullYear();

      // Filter transactions for current month only
      const currentMonthTx = user.expenses.filter(t => {
          // Simplified for demo - assumes all loaded expenses are relevant or sorted by date elsewhere
          return true; 
      });

      let spent = 0;
      let earned = 0;

      currentMonthTx.forEach(t => {
         const cat = t.category || 'Other';
         if (t.positive) {
             if (INCOME_CATEGORIES.includes(cat)) {
                 earned += t.amount;
             } else {
                 spent -= t.amount; // Refund
             }
         } else {
             spent += t.amount;
         }
      });
      spent = Math.max(0, spent);

      // Find top category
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

      const currentReport: MonthlyReport = {
          id: 'current-pending',
          month: currentMonthName,
          year: currentYear,
          finance: {
              spent,
              income: earned > 0 ? earned : user.monthlyIncome, // Use actual or setting if no deposits
              topCategory: topCat
          },
          health: {
              avgSleep: 0,
              avgEnergy: 0,
              habitConsistency: 0 // Placeholder
          }
      };

      // Combine with historic reports
      const history = user.reports.filter(r => r.month !== currentMonthName || r.year !== currentYear);
      return [currentReport, ...history];
  }, [user.expenses, user.monthlyIncome, user.reports]);

  return (
    <div className="p-4 md:p-10 space-y-6 md:space-y-8 page-enter min-h-screen pb-32 md:pb-40 max-w-[1600px] mx-auto">
      {/* Header Area */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">Finances & Budget</h1>
          <p className="text-[hsl(215,20%,55%)] text-sm mt-2 font-medium">
            Track spending and manage your budget with AI insights
          </p>
        </div>
      </div>

      {/* Financial Planner Module (Top Section) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Income & Budget Settings */}
        <div className="col-span-1 lg:col-span-2 lux-card p-0 overflow-hidden flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-white/5 bg-[#0b121f]/60">
           
           {/* INCOME SECTION (Editable) */}
           <div className="flex-1 p-6 md:p-8 group relative hover:bg-white/[0.02] transition-colors">
              <div className="flex items-center gap-3 mb-2">
                 <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                    <i className="fa-solid fa-sack-dollar text-xs"></i>
                 </div>
                 <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Monthly Income</h3>
              </div>
              <div className="relative flex items-center gap-2">
                 <span className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">$</span>
                 <span className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">{income}</span>
                 <button 
                   onClick={() => onTriggerChat("Set my monthly income to ")}
                   className="ml-auto w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-[hsl(175,80%,50%)] hover:text-black transition-all group/btn"
                 >
                    <i className="fa-solid fa-pen text-[10px] text-slate-400 group-hover/btn:text-black"></i>
                 </button>
              </div>
              <p className="text-[10px] font-medium text-slate-500 mt-2">Target monthly earnings</p>
           </div>

           {/* BUDGET SECTION (Editable) */}
           <div className="flex-1 p-6 md:p-8 group relative hover:bg-white/[0.02] transition-colors">
              <div className="flex items-center gap-3 mb-2">
                 <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400">
                    <i className="fa-solid fa-scale-balanced text-xs"></i>
                 </div>
                 <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Target Budget</h3>
              </div>
              <div className="relative flex items-center gap-2">
                 <span className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">$</span>
                 <span className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">{budget}</span>
                 <button 
                   onClick={() => onTriggerChat("Change my target budget to ")}
                   className="ml-auto w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-[hsl(175,80%,50%)] hover:text-black transition-all group/btn"
                 >
                    <i className="fa-solid fa-pen text-[10px] text-slate-400 group-hover/btn:text-black"></i>
                 </button>
              </div>
              <div className="w-full bg-slate-800 h-1 rounded-full mt-3 overflow-hidden">
                 <div className={`h-full ${budgetProgress > 100 ? 'bg-rose-500' : 'bg-amber-400'} transition-all duration-500`} style={{ width: `${Math.min(100, budgetProgress)}%` }}></div>
              </div>
              <p className="text-[10px] font-medium text-slate-500 mt-2">{Math.round(budgetProgress)}% of budget utilized</p>
           </div>
        </div>

        {/* NET SAVINGS DISPLAY (Calculated) */}
        <div className="lux-card p-6 md:p-8 bg-[#0b121f]/60 flex flex-col justify-center relative overflow-hidden h-40 lg:h-auto">
           <div className={`absolute top-0 right-0 p-4 opacity-20 text-6xl ${isNetPositive ? 'text-emerald-500' : 'text-rose-500'}`}>
              <i className={`fa-solid ${isNetPositive ? 'fa-arrow-trend-up' : 'fa-arrow-trend-down'}`}></i>
           </div>
           
           <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-2 z-10">Net Savings (Cash Flow)</h3>
           <div className="z-10">
              <div className={`text-4xl font-extrabold tracking-tighter ${isNetPositive ? 'text-emerald-400' : 'text-rose-500'}`}>
                 {netSavings < 0 ? '-' : '+'}${Math.abs(netSavings).toLocaleString()}
              </div>
              <p className="text-[10px] font-bold text-slate-400 mt-2">
                 Income - Total Expenses
              </p>
           </div>
           
           {/* Visual Indicator Background */}
           <div className={`absolute bottom-0 left-0 w-full h-1 ${isNetPositive ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
        </div>
      </div>

      {/* AI Insight Banner */}
      <div className="lux-card p-5 bg-amber-500/5 border-amber-500/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
         <div className="flex items-center gap-4 max-w-2xl">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all flex-shrink-0 ${isAnalyzing ? 'bg-amber-500/20 text-amber-400 animate-pulse' : 'bg-amber-500/10 text-amber-500'}`}>
               <i className={`fa-solid ${isAnalyzing ? 'fa-spinner animate-spin' : 'fa-triangle-exclamation'}`}></i>
            </div>
            <div>
               <h4 className="text-sm font-bold text-white">Financial Intelligence</h4>
               <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                 {isAnalyzing ? "Analyzing transaction patterns..." : (user.financialInsight || "No insights yet. Log transactions to generate spending patterns.")}
               </p>
            </div>
         </div>
         <button 
           onClick={handleGenerateInsight}
           disabled={isAnalyzing}
           className="w-full md:w-auto px-4 py-2 bg-[#0b121f] hover:bg-white/5 border border-white/10 rounded-lg text-[10px] font-black uppercase tracking-widest text-slate-300 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
         >
            <i className="fa-solid fa-wand-magic-sparkles"></i> {isAnalyzing ? 'Analyzing' : 'Analyze'}
         </button>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Column 1: Spending Distribution (Donut) */}
        <div className="lux-card p-6 md:p-8 bg-[#0b121f]/40 flex flex-col">
          <h3 className="text-sm font-bold text-white mb-6">Spending Distribution</h3>
          <div className="flex-1 min-h-[250px] relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData.length > 0 ? categoryData : [{ name: 'Empty', value: 1 }]}
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={5}
                  cornerRadius={6}
                  dataKey="value"
                  stroke="none"
                >
                  {categoryData.length > 0 ? categoryData.map((entry, index) => {
                    const color = getCategoryColor(entry.name, index);
                    return (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={color} 
                          style={{ 
                            filter: `drop-shadow(0px 0px 8px ${color}90)`, // Strong neon glow
                            transition: 'all 0.3s ease',
                            outline: 'none'
                          }}
                        />
                    );
                  }) : <Cell fill="#1e293b" />}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', backdropFilter: 'blur(8px)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.5)' }}
                  itemStyle={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                  formatter={(value: number) => `$${value}`}
                  cursor={false}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Center Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
               <span className="text-2xl font-black text-white tracking-tight drop-shadow-lg">${monthlyExpenses.toLocaleString()}</span>
               <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Net Spent</span>
            </div>
          </div>
          
          {/* Legend */}
          <div className="mt-6 flex flex-wrap gap-3 justify-center">
             {categoryData.slice(0, 5).map((cat, i) => (
                <div key={cat.name} className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full shadow-[0_0_8px]" style={{ backgroundColor: getCategoryColor(cat.name, i), boxShadow: `0 0 5px ${getCategoryColor(cat.name, i)}` }}></div>
                   <span className="text-[10px] font-bold text-slate-400">{cat.name}</span>
                </div>
             ))}
          </div>
        </div>

        {/* Column 2: Weekly Spending Chart (Area/Trend) */}
        <div className="lux-card p-6 md:p-8 bg-[#0b121f]/40 flex flex-col">
          <div className="flex justify-between items-center mb-6">
             <h3 className="text-sm font-bold text-white">Weekly Spending</h3>
             <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
               <i className="fa-solid fa-chart-line"></i> Trend
             </span>
          </div>
          
          <div className="flex-1 min-h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
               <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                 <defs>
                   <linearGradient id="colorSplitFinance" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                     <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                   </linearGradient>
                 </defs>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                 <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#64748b', fontSize: 10}} 
                    dy={10}
                 />
                 <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#64748b', fontSize: 10}} 
                 />
                 <Tooltip 
                   cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1 }}
                   contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px', padding: '8px 12px' }}
                   itemStyle={{ color: '#10b981' }}
                   formatter={(value: number, name: string) => {
                     if (name === 'budget') return [`$${value}`, 'Daily Budget'];
                     return [`$${value}`, 'Spent'];
                   }}
                 />
                 <Area 
                   type="monotone" 
                   dataKey="amount" 
                   stroke="#10b981" 
                   strokeWidth={2}
                   fillOpacity={1} 
                   fill="url(#colorSplitFinance)" 
                 />
                 <Line 
                   type="step"
                   dataKey="budget" 
                   stroke="#fbbf24" 
                   strokeWidth={2} 
                   strokeDasharray="4 4" 
                   dot={false}
                   activeDot={false}
                 />
               </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 text-center">
             <p className="text-[10px] font-medium text-slate-500">
               Green Area: Actual Spending (Rent spread daily) • Yellow Line: Daily Budget Target
             </p>
          </div>
        </div>

        {/* Column 3: Recent Transactions */}
        <div className="lux-card p-6 md:p-8 bg-[#0b121f]/40 flex flex-col">
          <div className="flex justify-between items-center mb-6">
             <h3 className="text-sm font-bold text-white">Recent Transactions</h3>
             <button 
              onClick={() => setViewAllTransactions(!viewAllTransactions)}
              className="text-[10px] font-bold text-slate-500 hover:text-white transition-colors flex items-center gap-1"
             >
                {viewAllTransactions ? 'Show Less' : 'View All'} <i className={`fa-solid ${viewAllTransactions ? 'fa-arrow-up' : 'fa-arrow-right'}`}></i>
             </button>
          </div>

          <div className="space-y-4 overflow-y-auto custom-scrollbar pr-2 max-h-[400px]">
             {(viewAllTransactions ? transactions : transactions.slice(0, 10)).map((t, i) => (
                <div key={t.id} className="group flex items-center gap-4 p-3 rounded-xl hover:bg-white/[0.03] transition-colors cursor-pointer border border-transparent hover:border-white/5">
                   <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm border border-white/5 flex-shrink-0 ${
                      t.positive 
                        ? 'bg-emerald-500/10 text-emerald-400' 
                        : 'bg-slate-800 text-slate-400'
                   }`}>
                      <i className={`fa-solid ${t.positive ? 'fa-arrow-down' : 'fa-credit-card'}`}></i>
                   </div>
                   <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-white truncate group-hover:text-[#22d3ee] transition-colors">{t.title}</h4>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{t.category}</p>
                   </div>
                   <div className="text-right flex-shrink-0">
                      <p className={`text-xs font-bold ${t.positive ? 'text-emerald-400' : 'text-white'}`}>
                         {t.positive ? '+' : ''}${t.amount.toLocaleString()}
                      </p>
                      <p className="text-[9px] font-medium text-slate-600">{t.date}</p>
                   </div>
                </div>
             ))}
             {transactions.length === 0 && (
                <div className="text-center py-12 text-xs text-slate-600 italic">
                   No recent transactions.
                </div>
             )}
          </div>
        </div>
      </div>

      {/* Monthly Financial Reports Subsection */}
      <div className="lux-card p-6 md:p-8 bg-[#0b121f]/40 mt-6">
         <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
               <i className="fa-solid fa-file-invoice-dollar text-xs"></i>
            </div>
            <h3 className="text-lg font-bold text-white">Monthly Financial Reports</h3>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {allReports.length === 0 ? (
               <div className="col-span-full py-8 text-center text-slate-600 text-xs italic border border-dashed border-white/5 rounded-xl">
                  No monthly reports available yet.
               </div>
            ) : (
               allReports.map((report, idx) => (
                  <div key={report.id || idx} className={`p-5 rounded-xl bg-[#0b121f] border transition-all group ${report.id === 'current-pending' ? 'border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.1)]' : 'border-white/5 hover:border-indigo-500/30'}`}>
                     <div className="flex justify-between items-start mb-4">
                        <div>
                           <p className="text-sm font-bold text-white flex items-center gap-2">
                             {report.month}
                             {report.id === 'current-pending' && <span className="bg-emerald-500 text-[8px] text-[#0b121f] px-1.5 rounded font-black uppercase">Active</span>}
                           </p>
                           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{report.year}</p>
                        </div>
                        {report.finance.income > report.finance.spent ? (
                           <i className="fa-solid fa-arrow-trend-up text-emerald-500 text-xs"></i>
                        ) : (
                           <i className="fa-solid fa-arrow-trend-down text-rose-500 text-xs"></i>
                        )}
                     </div>
                     
                     <div className="space-y-2 mb-4">
                        <div className="flex justify-between text-[11px]">
                           <span className="text-slate-400">Income</span>
                           <span className="text-emerald-400 font-bold">+${report.finance.income.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-[11px]">
                           <span className="text-slate-400">Spent</span>
                           <span className="text-rose-400 font-bold">-${report.finance.spent.toLocaleString()}</span>
                        </div>
                     </div>
                     
                     <div className="pt-3 border-t border-white/5 flex justify-between items-center">
                        <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Top Spend</span>
                        <span className="text-[9px] font-bold text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded">{report.finance.topCategory}</span>
                     </div>
                  </div>
               ))
            )}
         </div>
      </div>
    </div>
  );
};

export default FinanceTracker;
