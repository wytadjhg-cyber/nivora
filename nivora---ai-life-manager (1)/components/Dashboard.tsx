
import React, { useMemo, useState, useEffect } from 'react';
import { UserState, Page, Priority, ScheduleEvent } from '../types';
import { ComposedChart, Line, Area, ResponsiveContainer, Tooltip } from 'recharts';

interface DashboardProps {
  user: UserState;
  onNavigate: (page: Page) => void;
  onToggleTask: (id: string) => void;
  onOpenAddTask: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, onNavigate, onToggleTask, onOpenAddTask }) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 10000);
    return () => clearInterval(timer);
  }, []);

  const activeTasks = user.tasks.filter(t => !t.completed);
  const completedCount = user.tasks.filter(t => t.completed).length;
  const taskProgress = user.tasks.length > 0 ? (completedCount / user.tasks.length) * 100 : 0;
  
  const totalSpent = useMemo(() => {
    const INCOME_CATEGORIES = ['Salary', 'Job', 'Deposit', 'Income'];
    let total = 0;
    user.expenses.forEach(e => {
        const cat = e.category || 'Other';
        if (e.positive && INCOME_CATEGORIES.includes(cat)) return;
        if (!e.positive) total += e.amount;
        else total -= e.amount;
    });
    return Math.max(0, total);
  }, [user.expenses]);

  const budgetRemaining = Math.max(0, user.monthlyBudget - totalSpent);
  const budgetProgress = user.monthlyBudget > 0 ? (totalSpent / user.monthlyBudget) * 100 : 0;

  const todayStr = new Date().toISOString().split('T')[0];
  const todayEvents = useMemo(() => {
    return user.scheduleEvents
      .filter(e => e.date === todayStr)
      .sort((a, b) => a.start - b.start);
  }, [user.scheduleEvents, todayStr]);

  // Calculate approximate daily budget based on monthly budget / 30
  const dailyBudget = useMemo(() => user.monthlyBudget > 0 ? Math.round(user.monthlyBudget / 30) : 0, [user.monthlyBudget]);

  const chartData = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push(d);
    }

    return days.map(d => {
       const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
       // Match App.tsx date format: "Oct 24"
       const amount = user.expenses
         .filter(e => e.date === dateStr)
         .reduce((sum, e) => {
             const cat = e.category || 'Other';
             const INCOME_CATEGORIES = ['Salary', 'Job', 'Deposit', 'Income'];
             if (e.positive && INCOME_CATEGORIES.includes(cat)) return sum;
             
             if (!e.positive) return sum + e.amount;
             return sum - e.amount;
         }, 0);
       return { name: dateStr, amount: Math.max(0, amount), budget: dailyBudget };
    });
  }, [user.expenses, dailyBudget]);

  const formatTime = (h: number) => {
    const hour = Math.floor(h);
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 === 0 ? 12 : hour % 12;
    return `${displayHour} ${period}`;
  };
  
  // Robust name display
  const firstName = (user.name || 'User').split(' ')[0];
  const displayName = firstName.charAt(0).toUpperCase() + firstName.slice(1);

  return (
    <div className="p-4 md:p-10 space-y-8 md:space-y-12 page-enter max-w-[1600px] mx-auto pb-32 md:pb-40">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-start gap-4">
        <div className="space-y-1">
          <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
            Good morning, <span className="text-[#1be6ff]">{displayName}</span>
          </h2>
          <p className="text-[#64748b] text-sm md:text-base font-medium">
            {time.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} • {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
        
        <div className="w-full md:w-96 hidden md:block">
          <div className="relative">
            <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-[#475569] text-sm"></i>
            <input 
              type="text" 
              placeholder="Search anything..." 
              className="w-full bg-[#0b121f] border border-white/5 rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-[#1be6ff]/30 transition-all placeholder-[#475569]"
            />
          </div>
        </div>
      </div>

      {/* Quick Action Buttons */}
      <div className="flex flex-wrap gap-3">
        <QuickAction icon="fa-plus" label="Add Task" onClick={onOpenAddTask} />
        <QuickAction icon="fa-calendar-plus" label="New Event" onClick={() => onNavigate(Page.Schedule)} />
        <QuickAction icon="fa-dollar-sign" label="Log Expense" onClick={() => onNavigate(Page.Finances)} />
      </div>

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5">
        <StatCard 
          label="Tasks Completed" 
          value={`${completedCount}/${user.tasks.length}`} 
          sub="+2 from yesterday" 
          progress={taskProgress} 
          color="#1be6ff" 
          icon="fa-circle-check" 
        />
        <StatCard 
          label="Weekly Budget" 
          value={`$${budgetRemaining} left`} 
          sub={`${((totalSpent / user.monthlyBudget) * 100).toFixed(0)}% spent`} 
          progress={budgetProgress} 
          color="#ffc107" 
          icon="fa-wallet" 
        />
        
        {/* Spending Trend Mini Chart */}
        <div className="lux-card p-5 md:p-6 bg-[#0b121f]/60 border-white/5 relative overflow-hidden h-40 md:h-44 flex flex-col justify-between group">
           <div className="flex items-start gap-4 mb-2 z-10">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                <i className="fa-solid fa-chart-line"></i>
              </div>
              <div>
                 <p className="text-[10px] font-black text-[#64748b] uppercase tracking-widest pt-1">Daily Spending</p>
                 <p className="text-xs font-bold text-white">7-Day Trend vs Budget</p>
              </div>
           </div>
           
           <div className="absolute bottom-0 left-0 right-0 h-24 md:h-28 w-full z-0 opacity-80 group-hover:scale-105 transition-transform duration-500 origin-bottom">
             <ResponsiveContainer width="100%" height="100%">
               <ComposedChart data={chartData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                 <defs>
                   <linearGradient id="colorSplit" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                     <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                   </linearGradient>
                 </defs>
                 <Tooltip 
                   cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1 }}
                   contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '10px', padding: '4px 8px' }}
                   itemStyle={{ color: '#10b981' }}
                   labelStyle={{ display: 'none' }}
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
                   fill="url(#colorSplit)" 
                 />
                 <Line 
                   type="step"
                   dataKey="budget" 
                   stroke="#fbbf24" 
                   strokeWidth={1} 
                   strokeDasharray="4 4" 
                   dot={false}
                   activeDot={false}
                 />
               </ComposedChart>
             </ResponsiveContainer>
           </div>
        </div>
      </div>

      {/* Main Content Areas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Task List Section */}
        <div className="col-span-1 lg:col-span-5 space-y-8">
          <div className="lux-card p-6 md:p-8 bg-[#0b121f]/40 h-full">
            <div className="flex justify-between items-center mb-6 md:mb-8">
              <h3 className="text-lg font-bold text-white flex items-center gap-3 italic uppercase tracking-tighter">
                Current Tasks
                {activeTasks.length > 0 && (
                  <span className="bg-[#1be6ff]/10 text-[#1be6ff] text-[9px] px-2 py-0.5 rounded-md font-black border border-[#1be6ff]/20">{activeTasks.length}</span>
                )}
              </h3>
              <button onClick={() => onNavigate(Page.Tasks)} className="text-[10px] font-black text-[#64748b] hover:text-[#1be6ff] transition-colors uppercase tracking-widest">
                Explore <i className="fa-solid fa-arrow-right ml-1"></i>
              </button>
            </div>
            <div className="space-y-4">
              {user.tasks.length === 0 ? (
                <div className="py-16 text-center opacity-30 italic text-sm">Neural filter empty.</div>
              ) : user.tasks.slice(0, 8).map(task => (
                <div key={task.id} className="flex items-center gap-4 p-4 rounded-xl hover:bg-white/[0.02] transition-colors cursor-pointer group border border-transparent hover:border-white/5" onClick={() => onToggleTask(task.id)}>
                  <div className={`w-5 h-5 rounded flex items-center justify-center transition-all flex-shrink-0 ${task.completed ? 'bg-[#1be6ff] text-[#050811]' : 'border border-white/10 text-transparent group-hover:border-[#1be6ff]'}`}>
                    {task.completed && <i className="fa-solid fa-check text-[10px] font-black"></i>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-bold truncate transition-all ${task.completed ? 'text-[#64748b] line-through' : 'text-white'}`}>{task.title}</p>
                    <p className="text-[9px] font-black text-[#475569] uppercase tracking-widest mt-0.5">{task.category}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Schedule Timeline Preview */}
        <div className="col-span-1 lg:col-span-7 space-y-8">
          <div className="lux-card p-6 md:p-8 bg-[#0b121f]/40 h-full">
            <div className="flex justify-between items-center mb-6 md:mb-8">
              <h3 className="text-lg font-bold text-white flex items-center gap-3 italic uppercase tracking-tighter">
                Today's Timeline
                <span className="bg-emerald-500/10 text-emerald-400 text-[9px] px-2 py-0.5 rounded-md font-black border border-emerald-500/20">LIVE</span>
              </h3>
              <button onClick={() => onNavigate(Page.Schedule)} className="text-[10px] font-black text-[#64748b] hover:text-[#1be6ff] transition-colors uppercase tracking-widest">
                Expand <i className="fa-solid fa-calendar ml-1"></i>
              </button>
            </div>

            <div className="space-y-1 relative pl-8 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-px before:bg-white/5">
              {todayEvents.length === 0 ? (
                <div className="py-16 text-center opacity-30 italic text-sm">No events blocked for today.</div>
              ) : todayEvents.map(event => (
                <div key={event.id} className="relative py-4 group">
                  <div className="absolute left-[-26px] top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#0b121f] border-2 border-[#1be6ff] z-10 group-hover:scale-125 transition-transform shadow-[0_0_10px_rgba(27,230,255,0.4)]"></div>
                  <div className={`p-4 rounded-xl border transition-all ${
                    event.category === 'Focus' ? 'bg-[#1be6ff]/5 border-[#1be6ff]/10 group-hover:border-[#1be6ff]/30' :
                    event.category === 'Meeting' ? 'bg-amber-500/5 border-amber-500/10 group-hover:border-amber-500/30' :
                    event.category === 'Health' ? 'bg-emerald-500/5 border-emerald-500/10 group-hover:border-emerald-500/30' :
                    'bg-violet-500/5 border-violet-500/10 group-hover:border-violet-500/30'
                  }`}>
                    <div className="flex justify-between items-start">
                      <p className="text-sm font-bold text-white">{event.title}</p>
                      <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{formatTime(event.start)}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-2">
                       <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded ${
                         event.category === 'Focus' ? 'text-[#1be6ff]' :
                         event.category === 'Meeting' ? 'text-amber-400' :
                         event.category === 'Health' ? 'text-emerald-400' :
                         'text-violet-400'
                       }`}>
                         {event.category}
                       </span>
                       <span className="text-[8px] font-bold text-slate-600 uppercase tracking-widest">{event.duration}h Block</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const QuickAction = ({ icon, label, onClick }: any) => (
  <button onClick={onClick} className="h-10 px-4 md:px-5 rounded-xl bg-[#0b121f] border border-white/5 text-[10px] md:text-[11px] font-bold text-slate-300 flex items-center gap-2 md:gap-3 hover:bg-white/[0.08] transition-all hover:scale-[1.02] active:scale-95 shadow-sm group flex-grow md:flex-grow-0 justify-center">
    <i className={`fa-solid ${icon} text-[#1be6ff] group-hover:scale-110 transition-transform`}></i>
    <span className="uppercase tracking-widest">{label}</span>
  </button>
);

const StatCard = ({ label, value, sub, progress, color, icon }: any) => {
  return (
    <div className="lux-card p-5 md:p-6 bg-[#0b121f]/60 border-white/5 relative overflow-hidden group flex flex-col justify-between h-40 md:h-44">
      <div className="flex items-start gap-4">
        <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center text-base md:text-lg bg-white/[0.03] border border-white/5" style={{ color }}>
          <i className={`fa-solid ${icon}`}></i>
        </div>
        <p className="text-[9px] md:text-[10px] font-black text-[#64748b] uppercase tracking-widest pt-2 flex-1">{label}</p>
      </div>
      
      <div className="space-y-3 md:space-y-4">
        <p className="text-2xl md:text-3xl font-extrabold text-white tracking-tighter">{value}</p>
        <div className="w-full bg-white/[0.05] h-1 rounded-full overflow-hidden">
          <div className="h-full transition-all duration-1000 ease-out" style={{ width: `${progress}%`, backgroundColor: color }} />
        </div>
      </div>
      
      <p className="text-[9px] text-[#64748b] font-black uppercase tracking-widest mt-1">{sub}</p>
    </div>
  );
};

export default Dashboard;
