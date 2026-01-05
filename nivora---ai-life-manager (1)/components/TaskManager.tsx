
import React, { useState, useMemo } from 'react';
import { UserState, Priority, Task } from '../types';

interface TaskManagerProps {
  user: UserState;
  onToggleTask: (taskId: string) => void;
  onOptimize?: () => Promise<void>;
  onOpenAddTask: () => void;
}

const TaskManager: React.FC<TaskManagerProps> = ({ user, onToggleTask, onOptimize, onOpenAddTask }) => {
  const [filter, setFilter] = useState<'today' | 'week' | 'overdue' | 'completed'>('today');
  const [isOptimizing, setIsOptimizing] = useState(false);

  const filteredTasks = useMemo(() => {
    switch(filter) {
      case 'completed': return user.tasks.filter(t => t.completed);
      default: return user.tasks.filter(t => !t.completed);
    }
  }, [user.tasks, filter]);

  const counts = useMemo(() => ({
    today: user.tasks.filter(t => !t.completed).length,
    week: user.tasks.length,
    overdue: 0,
    completed: user.tasks.filter(t => t.completed).length
  }), [user.tasks]);

  const handleOptimizeClick = async () => {
    if (!onOptimize) return;
    setIsOptimizing(true);
    await onOptimize();
    setIsOptimizing(false);
  };

  const renderDifficulty = (level: number) => {
    return (
      <div className="flex gap-0.5" title={`Difficulty: ${level}/5`}>
        {[1, 2, 3, 4, 5].map(i => (
          <div 
            key={i} 
            className={`w-1 h-2 rounded-full ${i <= level ? 'bg-cyan-500' : 'bg-slate-800'}`} 
          />
        ))}
      </div>
    );
  };

  return (
    <div className="p-4 md:p-10 max-w-7xl mx-auto space-y-8 md:space-y-12 page-enter pb-32">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-4xl md:text-5xl font-black text-white tracking-tighter text-gradient">Tasks</h1>
          <p className="text-[hsl(215,20%,55%)] text-sm mt-3 font-semibold tracking-tight">Organize and prioritize your daily list.</p>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap gap-3 md:gap-4">
        <FilterChip active={filter === 'today'} onClick={() => setFilter('today')} label="Today" count={counts.today} icon="fa-calendar-day" />
        <FilterChip active={filter === 'week'} onClick={() => setFilter('week')} label="This Week" count={counts.week} icon="fa-calendar-lines" />
        <FilterChip active={filter === 'overdue'} onClick={() => setFilter('overdue')} label="Overdue" count={counts.overdue} icon="fa-circle-exclamation" />
        <FilterChip active={filter === 'completed'} onClick={() => setFilter('completed')} label="Completed" count={counts.completed} icon="fa-circle-check" />
      </div>

      {/* AI Optimization Banner */}
      <div className="lux-card p-6 md:p-8 flex flex-col md:flex-row justify-between items-center gap-6 group relative overflow-hidden bg-[hsla(175,80%,50%,0.02)] border-[hsla(175,80%,50%,0.1)]">
        <div className="flex items-center gap-6 relative z-10 w-full md:w-auto">
          <div className="w-12 h-12 rounded-2xl bg-[hsla(175,80%,50%,0.1)] flex items-center justify-center text-[hsl(175,80%,50%)] text-xl border border-[hsla(175,80%,50%,0.2)] flex-shrink-0">
            <i className={`fa-solid fa-sparkles ${isOptimizing ? 'animate-spin' : ''}`}></i>
          </div>
          <div>
            <h4 className="text-lg font-bold text-white tracking-tight">Smart Task Sorting</h4>
            <p className="text-sm text-[hsl(215,20%,55%)] mt-1 font-medium">Automatically organize your tasks by priority and difficulty.</p>
          </div>
        </div>
        <button 
          onClick={handleOptimizeClick}
          className={`w-full md:w-auto relative z-10 bg-white/5 hover:bg-[hsl(175,80%,50%)] hover:text-[hsl(222,47%,6%)] border border-[hsla(175,80%,50%,0.2)] px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-[hsl(175,80%,50%)] transition-all flex items-center justify-center gap-3 active:scale-95`}
        >
          <i className={`fa-solid ${isOptimizing ? 'fa-spinner animate-spin' : 'fa-brain-circuit'}`}></i> 
          {isOptimizing ? 'Optimizing' : 'Optimize Flow'}
        </button>
      </div>

      {/* Task List Section */}
      <div className={`space-y-8 transition-all duration-500 ${isOptimizing ? 'opacity-30 blur-xl pointer-events-none' : 'opacity-100'}`}>
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-bold text-white tracking-tight">{filter === 'completed' ? 'Completed History' : 'Active Tasks'}</h3>
          <span className="text-[10px] font-bold text-[hsl(215,20%,55%)] uppercase tracking-widest">{filteredTasks.length} ITEMS</span>
        </div>

        <div className="space-y-3">
          {filteredTasks.map(task => (
            <div 
              key={task.id} 
              onClick={() => onToggleTask(task.id)}
              className="lux-card p-5 md:p-6 flex items-start gap-4 md:gap-6 group cursor-pointer transition-all"
            >
              <div className={`mt-1 w-6 h-6 rounded-md border-2 flex-shrink-0 flex items-center justify-center transition-all ${
                task.completed ? 'bg-[hsl(175,80%,50%)] border-[hsl(175,80%,50%)] text-[hsl(222,47%,6%)]' : 'bg-transparent border-[hsla(215,25%,20%,0.5)] group-hover:border-[hsl(175,80%,50%)]'
              }`}>
                {task.completed && <i className="fa-solid fa-check text-[10px] font-black"></i>}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 mb-1">
                  <h4 className={`text-base font-bold tracking-tight truncate ${task.completed ? 'text-[hsl(215,20%,55%)] line-through' : 'text-white'}`}>
                    {task.title}
                  </h4>
                  {task.isAI && (
                    <div className="self-start md:self-auto px-2 py-0.5 rounded bg-[hsla(38,92%,50%,0.1)] border border-[hsla(38,92%,50%,0.2)] text-[hsl(38,92%,50%)] text-[9px] font-black uppercase tracking-widest flex items-center gap-1">
                      <i className="fa-solid fa-sparkles text-[8px]"></i> AI Created
                    </div>
                  )}
                </div>
                {task.description && (
                  <p className="text-sm text-[hsl(215,20%,55%)] mt-1 leading-relaxed font-medium">
                    {task.description}
                  </p>
                )}
                
                <div className="flex flex-wrap items-center gap-4 md:gap-6 mt-4">
                  <div className="flex items-center gap-3">
                    <span className="text-[9px] font-bold text-[hsl(215,20%,55%)] uppercase tracking-widest bg-white/[0.03] px-2.5 py-1 rounded-lg">{task.category}</span>
                    <div className={`flex items-center gap-2 text-[9px] font-bold uppercase tracking-widest ${
                      task.priority === Priority.High ? 'text-rose-500' : task.priority === Priority.Medium ? 'text-amber-500' : 'text-[hsl(175,80%,50%)]'
                    }`}>
                      <i className="fa-solid fa-flag text-[8px]"></i> {task.priority} Priority
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-bold text-[hsl(215,20%,55%)] uppercase tracking-widest">Load:</span>
                    {renderDifficulty(task.difficulty)}
                  </div>

                  <div className="text-[9px] font-bold text-[hsl(215,20%,55%)] uppercase tracking-widest flex items-center gap-1.5 ml-auto">
                    <i className="fa-regular fa-clock"></i> {task.dueTime}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {filteredTasks.length === 0 && (
            <div className="py-32 text-center opacity-30 italic text-sm">No tasks found in current filter</div>
          )}
        </div>
      </div>
    </div>
  );
};

const FilterChip = ({ active, label, count, icon, onClick }: any) => (
  <button 
    onClick={onClick}
    className={`flex-grow md:flex-grow-0 flex items-center justify-center gap-3 md:gap-4 px-4 md:px-6 py-3 rounded-xl border transition-all active:scale-95 group ${
      active 
        ? 'bg-[hsla(175,80%,50%,0.1)] border-[hsl(175,80%,50%)] text-[hsl(175,80%,50%)] shadow-lg shadow-[hsla(175,80%,50%,0.1)]' 
        : 'bg-white/5 border-white/5 text-[hsl(215,20%,55%)] hover:text-white hover:border-white/10'
    }`}
  >
    <i className={`fa-solid ${icon} text-base opacity-70`}></i>
    <span className="text-[10px] md:text-[11px] font-bold uppercase tracking-widest">{label}</span>
    <span className={`text-[9px] md:text-[10px] font-bold ${active ? 'text-[hsl(175,80%,50%)]' : 'text-slate-700'}`}>
      {count}
    </span>
  </button>
);

export default TaskManager;
