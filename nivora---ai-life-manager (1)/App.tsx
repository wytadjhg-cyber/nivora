
import React, { useState, useEffect, useCallback } from 'react';
import { UserState, Page, Task, Priority, Expense, ScheduleEvent } from './types';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import TaskManager from './components/TaskManager';
import FinanceTracker from './components/FinanceTracker';
import InsightsCenter from './components/InsightsCenter';
import HealthMetrics from './components/HealthMetrics';
import ScheduleView from './components/ScheduleView';
import DetailedReports from './components/DetailedReports';
import AIChatController from './components/AIChatController';
import { geminiService } from './services/gemini';
import { storageService } from './services/storage';
import { supabase } from './services/supabase';
import { authService } from './services/auth';

const LAST_EMAIL_KEY = 'nivora_last_email';

// --- Components ---

const OnboardingModal = ({ onComplete }: { onComplete: (income: number) => void }) => {
  const [incomeInput, setIncomeInput] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = () => {
    setLoading(true);
    setTimeout(() => {
        onComplete(parseFloat(incomeInput) || 0);
    }, 800);
  };

  return (
        <div className="fixed inset-0 z-[1000] bg-[hsl(222,47%,6%)] flex items-center justify-center p-6 font-sans animate-in fade-in duration-300">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.05),transparent)] pointer-events-none"></div>
        <div className="w-full max-w-md lux-card p-6 md:p-12 border-white/10 shadow-[0_0_80px_rgba(0,0,0,0.5)] flex flex-col items-center animate-in zoom-in-95 duration-500 mx-4">
          <div className="w-16 h-16 bg-cyan-500/5 rounded-full flex items-center justify-center text-cyan-400 text-2xl mb-8 border border-cyan-500/20">
            <i className="fa-solid fa-sack-dollar"></i>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-3 text-center">Financial Baseline</h2>
          <p className="text-slate-400 text-sm font-medium leading-relaxed text-center mb-8">
            To calibrate Nivora's financial algorithms, please input your approximate monthly income.
          </p>
          <div className="w-full space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Monthly Income (USD)</label>
              <div className="relative">
                  <span className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 font-serif italic">$</span>
                  <input type="number" value={incomeInput} onChange={e => setIncomeInput(e.target.value)} placeholder="4,500" className="w-full bg-slate-900/30 border border-white/10 rounded-lg px-5 pl-10 py-4 text-slate-100 focus:outline-none focus:border-cyan-500/40 transition-all font-medium text-lg placeholder:text-slate-700" autoFocus />
              </div>
            </div>
            <button onClick={handleSubmit} disabled={!incomeInput || loading} className="w-full py-4 bg-cyan-900/20 hover:bg-cyan-900/40 border border-cyan-500/30 text-cyan-100 rounded-lg text-[11px] font-bold uppercase tracking-[0.2em] transition-all active:scale-95 flex items-center justify-center gap-3 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed">
              {loading ? <i className="fa-solid fa-spinner animate-spin"></i> : "Confirm & Launch"}
            </button>
            <div className="pt-4 border-t border-white/5 flex justify-center">
                <button onClick={() => onComplete(0)} className="text-slate-500 hover:text-white text-xs font-medium transition-colors border-b border-transparent hover:border-white/20 pb-0.5">I don't have a fixed income</button>
            </div>
          </div>
        </div>
      </div>
  );
};

const AuthGate: React.FC<{ onAuthSuccess: (userId: string) => void }> = ({ onAuthSuccess }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [formData, setFormData] = useState({ fullName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  
  useEffect(() => {
    const lastEmail = localStorage.getItem(LAST_EMAIL_KEY);
    if (lastEmail) setFormData(prev => ({ ...prev, email: lastEmail }));
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const emailInput = formData.email.trim().toLowerCase();
      const passInput = formData.password.trim();
      let nameInput = formData.fullName.trim();

      if (!emailInput || !passInput) throw new Error("Credentials incomplete.");

      if (isSignUp) {
        if (!nameInput) throw new Error("Identification Name required.");
        
        const result = await authService.signUp(nameInput, emailInput, passInput);
        
        if (result.success) {
            setSuccess("Account created successfully. Please sign in.");
            setIsSignUp(false);
        } else {
            setError(result.error || "Sign up failed");
        }
        setLoading(false);
        
      } else {
        const result = await authService.login(emailInput, passInput);
        
        if (result.success && result.user) {
             localStorage.setItem(LAST_EMAIL_KEY, emailInput);
             onAuthSuccess(result.user.id);
        } else {
            setError(result.error || "Login failed");
            setLoading(false);
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Authentication failed.");
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] bg-[hsl(222,47%,6%)] flex items-center justify-center p-6 font-sans">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.05),transparent)] pointer-events-none"></div>
      <div className="w-full max-w-md lux-card p-6 md:p-12 border-white/10 shadow-[0_0_80px_rgba(0,0,0,0.5)] flex flex-col items-center animate-in zoom-in-95 duration-500 mx-4">
        <div className="w-16 h-16 bg-cyan-500/5 rounded-full flex items-center justify-center text-cyan-400 text-2xl mb-8 border border-cyan-500/20 shadow-[0_0_30px_rgba(34,211,238,0.1)]">
          <i className="fa-solid fa-fingerprint"></i>
        </div>
        <h2 className="text-4xl font-bold text-white tracking-tight mb-2">Nivora</h2>
        <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em] mb-10 text-center">
          {isSignUp ? 'Initialize Neural Identity' : 'Authenticate Session'}
        </p>
        <form onSubmit={handleAuthSubmit} className="w-full space-y-5">
          {isSignUp && (
            <div className="space-y-2 animate-in slide-in-from-top-2 fade-in">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Full Name</label>
              <input type="text" value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} placeholder="Alex Loomis" className="w-full bg-slate-900/30 border border-white/10 rounded-lg px-5 py-3.5 text-slate-100 focus:outline-none focus:border-cyan-500/40 transition-all font-medium text-sm placeholder:text-slate-700" />
            </div>
          )}
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Email Access Point</label>
            <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="identity@nivora.ai" className="w-full bg-slate-900/30 border border-white/10 rounded-lg px-5 py-3.5 text-slate-100 focus:outline-none focus:border-cyan-500/40 transition-all font-medium text-sm placeholder:text-slate-700" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Security Key</label>
            <input type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} placeholder="••••••••" className="w-full bg-slate-900/30 border border-white/10 rounded-lg px-5 py-3.5 text-slate-100 focus:outline-none focus:border-cyan-500/40 transition-all font-medium text-sm placeholder:text-slate-700" />
          </div>
          {error && <div className="p-3 bg-rose-950/20 border border-rose-500/20 rounded-lg text-rose-400 text-xs font-medium text-center animate-in fade-in"><i className="fa-solid fa-triangle-exclamation mr-2"></i>{error}</div>}
          {success && <div className="p-3 bg-emerald-950/20 border border-emerald-500/20 rounded-lg text-emerald-400 text-xs font-medium text-center animate-in fade-in flex items-center justify-center gap-2"><i className="fa-solid fa-circle-check"></i>{success}</div>}
          <button type="submit" disabled={loading} className="w-full py-4 mt-4 bg-cyan-900/20 hover:bg-cyan-900/40 border border-cyan-500/30 text-cyan-100 rounded-lg text-[11px] font-bold uppercase tracking-[0.2em] transition-all active:scale-95 flex items-center justify-center gap-3 shadow-lg disabled:opacity-30 disabled:cursor-not-allowed">
            {loading ? <i className="fa-solid fa-spinner animate-spin"></i> : <i className={`fa-solid ${isSignUp ? 'fa-arrow-right' : 'fa-right-to-bracket'}`}></i>}
            {isSignUp ? 'Continue' : 'Sign In'}
          </button>
        </form>
        <div className="mt-8 pt-6 border-t border-white/5 w-full flex justify-center">
          <button type="button" onClick={() => setIsSignUp(!isSignUp)} className="text-xs font-medium text-slate-500 hover:text-cyan-400 transition-colors tracking-wide">
            {isSignUp ? 'Already have an account? Sign In' : 'Need an account? Create Account'}
          </button>
        </div>
      </div>
    </div>
  );
};

const AddTaskModal = ({ onClose, onSubmit, isLoading }: { onClose: () => void, onSubmit: (t: string, c: string, p: Priority) => void, isLoading: boolean }) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Personal');
  const [priority, setPriority] = useState<Priority>(Priority.Medium);

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-[#020617]/80 backdrop-blur-md animate-in fade-in duration-300 font-sans">
      <div className="lux-card w-full max-w-lg p-8 border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-2xl font-bold text-white tracking-tight">Add New Task</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
            <i className="fa-solid fa-times text-xl"></i>
          </button>
        </div>
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Objective Title</label>
            <input autoFocus value={title} onChange={e => setTitle(e.target.value)} placeholder="What needs to be done?" className="w-full bg-slate-900/50 border border-white/5 rounded-lg px-5 py-4 text-slate-100 focus:outline-none focus:border-cyan-500/40 transition-all font-medium" />
          </div>
          <button disabled={!title || isLoading} onClick={() => onSubmit(title, category, priority)} className="w-full py-4 mt-4 bg-cyan-900/20 hover:bg-cyan-900/40 border border-cyan-500/30 text-cyan-100 rounded-lg text-[11px] font-bold uppercase tracking-[0.3em] transition-all active:scale-95 flex items-center justify-center gap-3 shadow-lg">
            {isLoading ? <i className="fa-solid fa-spinner animate-spin"></i> : <i className="fa-solid fa-brain-circuit"></i>} Add Task
          </button>
        </div>
      </div>
    </div>
  );
};

const AuthenticatedApp: React.FC<{ userId: string, onLogout: () => void }> = ({ userId, onLogout }) => {
  const [currentPage, setCurrentPage] = useState<Page>(Page.Dashboard);
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  const [chatTrigger, setChatTrigger] = useState<{ isOpen: boolean, message: string } | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [user, setUser] = useState<UserState | null>(null);

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      try {
        const profile = await authService.restoreSession();
        let appData = await storageService.loadUserState(userId);

        if (mounted) {
          if (appData) {
            // STRICT NAME SYNC: Prefer profile name (from Auth) over stale UserData name
            const dbName = profile?.name;
            const stateName = appData.name;
            
            // If DB name exists and isn't generic default, use it. Otherwise use state name.
            const finalName = (dbName && dbName !== 'Explorer') ? dbName : stateName;

            const syncedState = { ...appData, name: finalName };
            setUser(syncedState);
            
            // If we corrected the name, update the database in background
            if (dbName && stateName !== dbName) {
                storageService.saveUserState(userId, syncedState);
            }
          } else {
             // First time load: Use profile name immediately
             console.log("Initializing new user data...");
             const nameToUse = profile?.name || 'User';
             const fallbackState = storageService.createDefaultState(nameToUse, 0);
             setUser(fallbackState);
             
             // Save immediately
             const { data: { user: authUser } } = await supabase.auth.getUser();
             storageService.saveUserState(userId, fallbackState, authUser?.email);
          }
        }
      } catch (e) {
        console.error("Critical Load Error", e);
      }
    };

    loadData();
    return () => { mounted = false; };
  }, [userId]);

  useEffect(() => {
    if (!user) return; 

    const saveData = async () => {
      setSaveStatus('saving');
      try {
        const result = await storageService.saveUserState(userId, user);
        setSaveStatus(result.success ? 'saved' : 'error');
      } catch (e) {
        console.error("Save Error", e);
        setSaveStatus('error');
      }
    };

    const timer = setTimeout(saveData, 2000);
    return () => clearTimeout(timer);
  }, [user, userId]);

  const handleCompleteOnboarding = (income: number) => {
      setUser(prev => {
          if (!prev) return null;
          const budget = Math.round(income * 0.8);
          const newState = { 
              ...prev, 
              monthlyIncome: income, 
              monthlyBudget: budget, 
              onboarded: true 
          };
          storageService.saveUserState(userId, newState);
          return newState;
      });
  };

  const calculateLifeScore = useCallback((data: UserState) => {
    const taskCompletion = data.tasks.length ? (data.tasks.filter(t => t.completed).length / data.tasks.length) * 100 : 0;
    return Math.round(taskCompletion);
  }, []);

  const handleToggleTask = (taskId: string) => {
    setUser(prev => {
      if (!prev) return null;
      const newTasks = prev.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t);
      const newState = { ...prev, tasks: newTasks };
      return { ...newState, lifeScore: calculateLifeScore(newState) };
    });
  };

  const handleSetBudget = (amount: number) => {
    setUser(prev => prev ? ({ ...prev, monthlyBudget: amount }) : null);
  };

  const handleSetIncome = (amount: number) => {
    setUser(prev => prev ? ({ ...prev, monthlyIncome: amount }) : null);
  };

  const handleUpdateFinancialInsight = (insight: string) => {
    setUser(prev => prev ? ({ ...prev, financialInsight: insight }) : null);
  };

  const handleLogTransaction = (title: string, amount: number, category: string, positive: boolean) => {
    const newExpense: Expense = {
      id: Math.random().toString(36).substr(2, 9),
      title, amount, category, date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), positive
    };
    setUser(prev => prev ? ({ ...prev, expenses: [newExpense, ...prev.expenses] }) : null);
  };

  const handleRemoveTransaction = (title: string) => {
    setUser(prev => {
      if (!prev) return null;
      // Strict match first
      let newExpenses = prev.expenses.filter(e => e.title.toLowerCase() !== title.toLowerCase());
      // Fallback to fuzzy match if no strict match found
      if (newExpenses.length === prev.expenses.length) {
         newExpenses = prev.expenses.filter(e => !e.title.toLowerCase().includes(title.toLowerCase()));
      }
      return { ...prev, expenses: newExpenses };
    });
  };

  const handleAddTask = async (title: string, category: string, priority: Priority) => {
    setLoading(true);
    try {
      const refined = await geminiService.refineTaskAction(title);
      const newTask: Task = {
        id: Math.random().toString(36).substr(2, 9),
        title: title, description: refined.description, priority: priority || Priority.Medium, category: category || 'General',
        completed: false, dueTime: 'Today', difficulty: refined.difficulty || 3, isAI: true
      };
      setUser(prev => {
        if (!prev) return null;
        const newState = { ...prev, tasks: [newTask, ...prev.tasks], onboarded: true };
        return { ...newState, lifeScore: calculateLifeScore(newState) };
      });
    } finally {
      setLoading(false);
      setShowAddTaskModal(false);
    }
  };

  const handleRemoveTask = (title: string) => {
    setUser(prev => {
      if (!prev) return null;
      // Strict match first, then fuzzy
      let newTasks = prev.tasks.filter(t => t.title.toLowerCase() !== title.toLowerCase());
      if (newTasks.length === prev.tasks.length) {
         // Try fuzzy
         newTasks = prev.tasks.filter(t => !t.title.toLowerCase().includes(title.toLowerCase()));
      }
      const newState = { ...prev, tasks: newTasks };
      return { ...newState, lifeScore: calculateLifeScore(newState) };
    });
  };

  const handleAddScheduleEvent = (title: string, start: number, duration: number, category: any, date?: string) => {
    const newEvent: ScheduleEvent = {
      id: Math.random().toString(36).substr(2, 9),
      title, start, duration, category, date: date || new Date().toISOString().split('T')[0]
    };
    setUser(prev => prev ? ({ ...prev, scheduleEvents: [...prev.scheduleEvents, newEvent] }) : null);
  };

  const handleRemoveScheduleEvent = (title: string, date?: string) => {
    setUser(prev => {
      if (!prev) return null;
      const targetDate = date || new Date().toISOString().split('T')[0];
      const newEvents = prev.scheduleEvents.filter(e => {
        // Keep if date doesn't match OR title doesn't match
        // Only remove if BOTH match (fuzzy title)
        const sameDate = e.date === targetDate;
        const sameTitle = e.title.toLowerCase().includes(title.toLowerCase());
        return !(sameDate && sameTitle);
      });
      return { ...prev, scheduleEvents: newEvents };
    });
  };

  const handleOptimizeTasks = async () => {
    if (!user || user.tasks.length === 0) return;
    setLoading(true);
    try {
      const optimized = await geminiService.optimizeTasks(user.tasks);
      if (optimized && optimized.length > 0) {
        setUser(prev => prev ? ({ ...prev, tasks: optimized }) : null);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleTriggerChat = (message: string) => {
    setChatTrigger({ isOpen: true, message });
  };

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center bg-[hsl(222,47%,6%)] text-cyan-500">
         <div className="flex flex-col items-center gap-4">
             <i className="fa-solid fa-circle-notch animate-spin text-3xl"></i>
             <p className="text-xs font-black uppercase tracking-widest text-slate-500">Establishing Neural Link...</p>
         </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[hsl(222,47%,6%)] text-slate-200 selection:bg-cyan-500/30 overflow-hidden h-screen relative font-sans animate-in fade-in duration-500">
      
      {!user.onboarded && (
        <OnboardingModal onComplete={handleCompleteOnboarding} />
      )}

      <Sidebar 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage} 
        isPremium={user.isPremium} 
        onLogout={onLogout} 
        userName={user.name} 
        saveStatus={saveStatus}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />
      
      <main className="flex-1 overflow-y-auto relative custom-scrollbar bg-[radial-gradient(ellipse_at_top_right,rgba(34,211,238,0.03),transparent)] pb-32">
        {loading && (
          <div className="absolute top-0 left-0 right-0 h-1 bg-cyan-500/10 overflow-hidden z-[100]">
            <div className="h-full bg-cyan-400 w-1/4 animate-[progress_1.5s_infinite_ease-in-out]"></div>
          </div>
        )}

        <div className="lg:hidden flex items-center justify-between p-6 border-b border-white/5 bg-[#050505]/90 backdrop-blur-md sticky top-0 z-[40]">
           <button onClick={() => setMobileMenuOpen(true)} className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 text-slate-300">
              <i className="fa-solid fa-bars text-lg"></i>
           </button>
           <h1 className="text-lg font-bold text-white tracking-tight uppercase">Nivora</h1>
           <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-white border border-white/10">
              {user.name.substring(0, 2).toUpperCase()}
           </div>
        </div>
        
        <div className="max-w-[1600px] mx-auto">
          {(() => {
            const commonProps = { user, onNavigate: setCurrentPage };
            switch (currentPage) {
              case Page.Dashboard: return <Dashboard {...commonProps} onToggleTask={handleToggleTask} onOpenAddTask={() => setShowAddTaskModal(true)} />;
              case Page.Tasks: return <TaskManager {...commonProps} onToggleTask={handleToggleTask} onOptimize={handleOptimizeTasks} onOpenAddTask={() => setShowAddTaskModal(true)} />;
              case Page.Finances: return <FinanceTracker {...commonProps} onSetBudget={handleSetBudget} onSetIncome={handleSetIncome} onLogTransaction={handleLogTransaction} onUpdateInsight={handleUpdateFinancialInsight} onTriggerChat={handleTriggerChat} />;
              case Page.AIInsights: return <InsightsCenter user={user} />;
              case Page.Health: return <HealthMetrics {...commonProps} />;
              case Page.Schedule: return <ScheduleView {...commonProps} />;
              case Page.Reports: return <DetailedReports user={user} />;
              default: return <Dashboard {...commonProps} onToggleTask={handleToggleTask} onOpenAddTask={() => setShowAddTaskModal(true)} />;
            }
          })()}
        </div>

        <AIChatController 
          currentPage={currentPage}
          userData={user}
          onLogTransaction={handleLogTransaction}
          onRemoveTransaction={handleRemoveTransaction}
          onSetBudget={handleSetBudget}
          onSetIncome={handleSetIncome}
          onAddTask={handleAddTask}
          onRemoveTask={handleRemoveTask}
          onAddScheduleEvent={handleAddScheduleEvent}
          onRemoveScheduleEvent={handleRemoveScheduleEvent}
          externalTrigger={chatTrigger}
        />

        {showAddTaskModal && (
          <AddTaskModal 
            onClose={() => setShowAddTaskModal(false)} 
            onSubmit={handleAddTask}
            isLoading={loading}
          />
        )}
      </main>
    </div>
  );
};

const App: React.FC = () => {
  const [session, setSession] = useState<{userId: string | null}>(() => ({ userId: null }));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession({ userId: session?.user.id || null });
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession({ userId: session?.user.id || null });
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession({ userId: null });
  };

  if (loading) {
    return (
       <div className="flex h-screen items-center justify-center bg-[hsl(222,47%,6%)] text-cyan-500">
          <i className="fa-solid fa-circle-notch animate-spin text-2xl"></i>
       </div>
    );
  }

  if (!session.userId) {
    return <AuthGate onAuthSuccess={(id) => setSession({ userId: id })} />;
  }

  return <AuthenticatedApp key={session.userId} userId={session.userId} onLogout={handleLogout} />;
};

export default App;
