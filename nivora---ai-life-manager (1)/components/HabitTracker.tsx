import React from 'react';
import { UserState, Habit } from '../types';

interface HabitTrackerProps {
  user: UserState;
}

const HabitTracker: React.FC<HabitTrackerProps> = ({ user }) => {
  return (
    <div className="p-10 space-y-8 page-enter">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-bold text-white tracking-tight">Daily Habits</h2>
          <p className="text-[hsl(215,20%,55%)] text-sm mt-2 font-medium">Build momentum through biological consistency.</p>
        </div>
        <button className="bg-[hsl(175,80%,50%)] hover:bg-[hsl(175,80%,60%)] px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-[hsl(222,47%,6%)] flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(34,211,238,0.2)]">
          <i className="fa-solid fa-plus"></i> New Habit
        </button>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {user.habits.map((habit, idx) => (
          <div key={habit.id} className="lux-card p-6 border-white/[0.02] hover:border-[hsl(175,80%,50%)]/20 transition-all group">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-5">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl transition-all ${habit.completedToday ? 'bg-emerald-500/10 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]' : 'bg-slate-900 border border-white/5 text-slate-500'}`}>
                  <i className={`fa-solid ${habit.icon}`}></i>
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">{habit.title}</h3>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[9px] font-black text-[hsl(215,20%,55%)] uppercase tracking-widest">{habit.category}</span>
                    <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded ${
                      habit.difficulty === 'Easy' ? 'bg-emerald-500/10 text-emerald-400' :
                      habit.difficulty === 'Medium' ? 'bg-amber-500/10 text-amber-400' :
                      'bg-rose-500/10 text-rose-400'
                    }`}>{habit.difficulty}</span>
                  </div>
                </div>
              </div>
              <button className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all hover:scale-105 active:scale-95 ${
                habit.completedToday 
                  ? 'bg-emerald-500 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.3)]' 
                  : 'bg-transparent border border-white/10 text-slate-500 hover:text-white hover:border-white/20'
              }`}>
                {habit.completedToday ? 'Complete' : 'Check In'}
              </button>
            </div>

            <div className="flex items-center gap-6">
               <div className="flex items-center gap-2">
                 <i className="fa-solid fa-fire text-amber-500 text-[10px]"></i>
                 <span className="text-[10px] text-slate-300 font-bold">{habit.streak} days</span>
                 <span className="text-[10px] text-slate-600 font-medium ml-2">Best: {habit.bestStreak}</span>
               </div>
               
               <div className="flex gap-1.5 ml-auto">
                 {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
                   <div 
                    key={i} 
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-black transition-all ${
                      habit.weeklyProgress[i] 
                        ? 'bg-emerald-500 text-slate-950 shadow-[0_0_10px_rgba(16,185,129,0.3)]' 
                        : 'bg-slate-900 text-slate-600 border border-white/[0.03]'
                    }`}
                   >
                     {day}
                   </div>
                 ))}
               </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HabitTracker;