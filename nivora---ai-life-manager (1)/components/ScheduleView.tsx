
import React, { useState, useMemo } from 'react';
import { UserState, ScheduleEvent } from '../types';

interface ScheduleProps {
  user: UserState;
}

const ScheduleView: React.FC<ScheduleProps> = ({ user }) => {
  const [view, setView] = useState<'day' | 'week'>('week');
  const [currentDate, setCurrentDate] = useState(new Date());

  const hours = Array.from({ length: 17 }, (_, i) => i + 6); // 6 AM to 10 PM

  // Calculate the dates for the current week starting from Monday
  const weekDates = useMemo(() => {
    const dates = [];
    const startOfWeek = new Date(currentDate);
    // Adjust to Monday
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
    startOfWeek.setDate(diff);

    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      dates.push(d);
    }
    return dates;
  }, [currentDate]);

  const formatDate = (date: Date) => date.toISOString().split('T')[0];

  const formatTime = (h: number) => {
    const hour = Math.floor(h);
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 === 0 ? 12 : hour % 12;
    return `${displayHour} ${period}`;
  };

  const navigateDate = (direction: number) => {
    const newDate = new Date(currentDate);
    if (view === 'day') {
      newDate.setDate(currentDate.getDate() + direction);
    } else {
      newDate.setDate(currentDate.getDate() + direction * 7);
    }
    setCurrentDate(newDate);
  };

  const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const getEventsForDate = (date: Date) => {
    const dateStr = formatDate(date);
    return user.scheduleEvents.filter(e => e.date === dateStr);
  };

  const renderWeekView = () => (
    <div className="lux-card bg-[hsl(222,47%,9%)] border-[hsla(215,25%,20%,0.5)] overflow-hidden">
      <div className="overflow-x-auto custom-scrollbar">
        <div className="min-w-[800px]">
          <div className="flex bg-[hsl(222,47%,11%)] border-b border-[hsla(215,25%,20%,0.5)] px-6 py-4">
            <div className="w-16 flex-shrink-0"></div>
            {weekDates.map((date, i) => {
              const isToday = formatDate(date) === formatDate(new Date());
              return (
                <div key={i} className={`flex-1 text-center py-2 rounded-xl transition-all ${isToday ? 'bg-[hsla(175,80%,50%,0.1)] text-[hsl(175,80%,50%)] border border-[hsla(175,80%,50%,0.2)]' : 'text-slate-600'}`}>
                  <p className="text-[10px] font-black uppercase tracking-widest">{dayLabels[i]}</p>
                  <p className="text-sm font-bold">{date.getDate()}</p>
                </div>
              );
            })}
          </div>

          <div className="relative h-[650px] overflow-y-auto custom-scrollbar p-6">
            {hours.map(h => (
              <div key={h} className="flex h-20 border-b border-white/[0.03] group relative">
                <span className="w-16 text-[9px] text-slate-700 font-mono mt-[-6px] pr-4 text-right flex-shrink-0">{formatTime(h)}</span>
                <div className="flex-1 flex gap-2 relative">
                  {weekDates.map((date, i) => (
                    <div key={i} className="flex-1 h-full border-r border-white/[0.02] last:border-0 relative">
                      {getEventsForDate(date).filter(e => Math.floor(e.start) === h).map(event => (
                        <div 
                          key={event.id}
                          className={`absolute left-0 right-0 rounded-lg p-2 border transition-all hover:z-20 hover:scale-[1.02] cursor-pointer shadow-xl ${
                            event.category === 'Focus' ? 'bg-[hsla(175,80%,50%,0.15)] border-[hsla(175,80%,50%,0.3)] text-white' :
                            event.category === 'Meeting' ? 'bg-amber-500/10 border-amber-500/30 text-white' :
                            event.category === 'Health' ? 'bg-emerald-500/10 border-emerald-500/30 text-white' :
                            'bg-violet-500/10 border-violet-500/30 text-white'
                          }`}
                          style={{ 
                            top: `${(event.start - h) * 80}px`,
                            height: `${Math.max(20, event.duration * 80)}px`,
                            minHeight: '40px'
                          }}
                        >
                          <p className="text-[9px] font-black leading-tight truncate uppercase tracking-tighter mb-1">{event.title}</p>
                          <p className="text-[8px] opacity-60 font-bold uppercase tracking-widest hidden lg:block">
                            {formatTime(event.start)} - {formatTime(event.start + event.duration)}
                          </p>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderDayView = () => {
    const dateEvents = getEventsForDate(currentDate);
    return (
      <div className="lux-card bg-[hsl(222,47%,9%)] border-[hsla(215,25%,20%,0.5)] overflow-hidden">
        <div className="bg-[hsl(222,47%,11%)] border-b border-[hsla(215,25%,20%,0.5)] px-4 md:px-10 py-6">
           <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[hsl(175,80%,50%)]/10 flex items-center justify-center text-[hsl(175,80%,50%)] text-xl font-black flex-shrink-0">
                {currentDate.getDate()}
              </div>
              <div>
                <h4 className="text-lg md:text-xl font-bold text-white tracking-tight">{currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</h4>
                <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] mt-1">{dateEvents.length} Events Scheduled</p>
              </div>
           </div>
        </div>

        <div className="relative h-[650px] overflow-y-auto custom-scrollbar p-4 md:p-10">
          {hours.map(h => (
            <div key={h} className="flex h-24 border-b border-white/[0.03] group relative">
              <span className="w-16 md:w-24 text-[10px] md:text-[11px] text-slate-700 font-mono mt-[-8px] font-black flex-shrink-0">{formatTime(h)}</span>
              <div className="flex-1 relative">
                {dateEvents.filter(e => Math.floor(e.start) === h).map(event => (
                  <div 
                    key={event.id}
                    className={`absolute left-0 md:left-4 right-0 md:right-4 rounded-2xl p-4 md:p-6 border transition-all hover:scale-[1.01] cursor-pointer z-10 shadow-2xl flex flex-col justify-center ${
                      event.category === 'Focus' ? 'bg-[hsla(175,80%,50%,0.15)] border-[hsla(175,80%,50%,0.3)]' :
                      event.category === 'Meeting' ? 'bg-amber-500/10 border-amber-500/30' :
                      event.category === 'Health' ? 'bg-emerald-500/10 border-emerald-500/30' :
                      'bg-violet-500/10 border-violet-500/30'
                    }`}
                    style={{ 
                      top: `${(event.start - h) * 96}px`,
                      height: `${event.duration * 96}px`,
                      minHeight: '60px'
                    }}
                  >
                    <div className="flex items-center justify-between mb-2">
                       <span className="text-xs md:text-sm font-black text-white uppercase tracking-tight truncate mr-2">{event.title}</span>
                       <span className="text-[9px] md:text-[10px] font-black uppercase tracking-widest bg-white/5 px-2 py-1 rounded-lg opacity-60 flex-shrink-0">{event.category}</span>
                    </div>
                    <p className="text-[10px] md:text-[11px] text-slate-400 font-bold uppercase tracking-[0.2em]">
                      <i className="fa-regular fa-clock mr-2"></i>
                      {formatTime(event.start)} — {formatTime(event.start + event.duration)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="p-4 md:p-10 max-w-6xl mx-auto space-y-8 page-enter pb-32 md:pb-40">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tighter uppercase italic">
            Schedule
          </h2>
          <div className="flex items-center gap-4 mt-2">
            <button onClick={() => navigateDate(-1)} className="w-8 h-8 rounded-full bg-white/5 border border-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">
              <i className="fa-solid fa-chevron-left text-[10px] text-slate-500"></i>
            </button>
            <span className="text-sm font-bold text-slate-300">
              {view === 'day' 
                ? currentDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
                : `${weekDates[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} — ${weekDates[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
              }
            </span>
            <button onClick={() => navigateDate(1)} className="w-8 h-8 rounded-full bg-white/5 border border-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">
              <i className="fa-solid fa-chevron-right text-[10px] text-slate-500"></i>
            </button>
          </div>
        </div>
        
        <div className="flex gap-2 bg-[hsl(222,47%,11%)] p-1.5 rounded-2xl border border-[hsla(215,25%,20%,0.5)] shadow-inner self-start md:self-auto">
          <button 
            onClick={() => setView('day')}
            className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${view === 'day' ? 'bg-[hsl(175,80%,50%)] text-[hsl(222,47%,6%)] shadow-lg shadow-[hsla(175,80%,50%,0.2)]' : 'text-slate-600 hover:text-slate-300'}`}
          >
            Day
          </button>
          <button 
            onClick={() => setView('week')}
            className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${view === 'week' ? 'bg-[hsl(175,80%,50%)] text-[hsl(222,47%,6%)] shadow-lg shadow-[hsla(175,80%,50%,0.2)]' : 'text-slate-600 hover:text-slate-300'}`}
          >
            Week
          </button>
        </div>
      </div>

      {view === 'day' ? renderDayView() : renderWeekView()}
    </div>
  );
};

export default ScheduleView;
