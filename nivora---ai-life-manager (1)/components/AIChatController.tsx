
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { geminiService } from '../services/gemini';
import { Page, Priority } from '../types';

interface AIChatControllerProps {
  currentPage: Page;
  userData: any;
  onLogTransaction: (title: string, amount: number, category: string, positive: boolean) => void;
  onRemoveTransaction: (title: string) => void;
  onSetBudget: (amount: number) => void;
  onSetIncome: (amount: number) => void;
  onAddTask: (title: string, category: string, priority: Priority) => void;
  onRemoveTask: (title: string) => void;
  onAddScheduleEvent: (title: string, start: number, duration: number, category: any, date?: string) => void;
  onRemoveScheduleEvent: (title: string, date?: string) => void;
  externalTrigger?: { isOpen: boolean, message: string } | null;
}

const AIChatController: React.FC<AIChatControllerProps> = ({ 
  currentPage, userData, onLogTransaction, onRemoveTransaction, onSetBudget, onSetIncome, onAddTask, onRemoveTask, onAddScheduleEvent, onRemoveScheduleEvent, externalTrigger
}) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', text: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [suggestedPrompts, setSuggestedPrompts] = useState<{action: string, cmd: string}[]>([]);
  const [isRefreshingPrompts, setIsRefreshingPrompts] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  // Handle external trigger (from other components like FinanceTracker)
  useEffect(() => {
    if (externalTrigger && externalTrigger.isOpen) {
      setIsOpen(true);
      if (externalTrigger.message) {
        setInput(externalTrigger.message);
      }
    }
  }, [externalTrigger]);

  // Generate dynamic prompts
  const generatePrompts = useCallback(() => {
    const basePrompts = [
      { action: "Schedule", cmd: "Block 2 hours for deep work" },
      { action: "Schedule", cmd: "Plan my timeline for today" },
      { action: "Task", cmd: "Add a task to call mom" },
      { action: "Task", cmd: "Draft email to client" },
      { action: "Task", cmd: "Remind me to buy groceries" },
      { action: "Finance", cmd: "Log $15 lunch expense" },
      { action: "Finance", cmd: "Review my recent spending" },
      { action: "Vision", cmd: "Give me a motivation boost" },
      { action: "Health", cmd: "Log 30 mins of exercise" },
      { action: "Health", cmd: "Track water intake" },
      { action: "Reflect", cmd: "What did I achieve yesterday?" },
      { action: "Plan", cmd: "Prepare for tomorrow" }
    ];

    // Contextual Prompts based on User Data
    const contextualPrompts = [];

    // Task Context
    if (userData.tasks.length > 0) {
      const activeTasks = userData.tasks.filter((t: any) => !t.completed);
      if (activeTasks.length > 0) {
         const randomTask = activeTasks[Math.floor(Math.random() * activeTasks.length)];
         contextualPrompts.push({ action: "Focus", cmd: `Help me start "${randomTask.title}"` });
         contextualPrompts.push({ action: "Breakdown", cmd: `Steps to complete "${randomTask.title}"?` });
      }
      contextualPrompts.push({ action: "Optimize", cmd: "Prioritize my active tasks" });
    } else {
      contextualPrompts.push({ action: "Brainstorm", cmd: "Help me list my goals for the week" });
    }

    // Finance Context
    if (userData.expenses.length > 0) {
      contextualPrompts.push({ action: "Audit", cmd: "Analyze my recent spending habits" });
      contextualPrompts.push({ action: "Finance", cmd: "What is my biggest expense category?" });
    }
    
    if (userData.monthlyBudget > 0) {
       contextualPrompts.push({ action: "Status", cmd: "How much budget do I have left?" });
    } else {
       contextualPrompts.push({ action: "Setup", cmd: "Set my monthly budget to $3000" });
    }

    // Schedule Context
    const today = new Date().toISOString().split('T')[0];
    const todayEvents = userData.scheduleEvents.filter((e: any) => e.date === today);
    if (todayEvents.length > 0) {
       contextualPrompts.push({ action: "Briefing", cmd: "Summarize my schedule today" });
    } else {
       contextualPrompts.push({ action: "Plan", cmd: "My schedule is empty. Help me plan." });
    }

    // Combine and Shuffle
    const allOptions = [...basePrompts, ...contextualPrompts];
    
    // Improved Shuffle (Fisher-Yates)
    for (let i = allOptions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allOptions[i], allOptions[j]] = [allOptions[j], allOptions[i]];
    }
    
    // Return top 4 unique
    return allOptions.slice(0, 4);
  }, [userData]);

  // Initial load
  useEffect(() => {
    if (isOpen) {
      setSuggestedPrompts(generatePrompts());
    }
  }, [isOpen, generatePrompts]);

  const handleRefreshPrompts = () => {
    setIsRefreshingPrompts(true);
    // Small delay for visual effect
    setTimeout(() => {
      setSuggestedPrompts(generatePrompts());
      setIsRefreshingPrompts(false);
    }, 400);
  };

  const handleSend = async (overrideMsg?: string) => {
    const msgText = (overrideMsg || input).trim();
    if (!msgText || isLoading) return;

    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: msgText }]);
    setIsLoading(true);

    const response = await geminiService.processCommand(msgText, { currentPage, userData });
    
    if (response.functionCalls) {
      for (const fc of response.functionCalls) {
        const args = fc.args as any;
        switch (fc.name) {
          case 'log_transaction':
            onLogTransaction(args.title, args.amount, args.category, args.type === 'income');
            break;
          case 'remove_transaction':
            onRemoveTransaction(args.title);
            break;
          case 'set_budget':
            onSetBudget(args.amount);
            break;
          case 'set_income':
            onSetIncome(args.amount);
            break;
          case 'add_task':
            onAddTask(args.title, args.category || 'General', (args.priority as Priority) || Priority.Medium);
            break;
          case 'remove_task':
            onRemoveTask(args.title);
            break;
          case 'add_schedule_event':
            onAddScheduleEvent(args.title, args.start, args.duration, args.category, args.date);
            break;
          case 'remove_schedule_event':
            onRemoveScheduleEvent(args.title, args.date);
            break;
        }
      }
    }

    setMessages(prev => [...prev, { role: 'ai', text: response.text }]);
    setIsLoading(false);
  };

  const handleSuggestionClick = (cmd: string) => {
    handleSend(cmd);
  };

  return (
    <div className={`fixed bottom-0 left-0 lg:left-72 right-0 z-[100] transition-all duration-500 ease-[cubic-bezier(0.16, 1, 0.3, 1)] ${isOpen ? 'h-[80vh] md:h-[600px]' : 'h-20 md:h-24'}`}>
      <div className={`h-full w-full bg-[hsl(222,47%,6%)] border-t border-[hsla(215,25%,20%,0.5)] flex flex-col transition-shadow ${isOpen ? 'shadow-2xl chat-glow' : ''}`}>
        
        {/* Dock Bar / Toggle */}
        <div className="h-20 md:h-24 flex items-center px-4 md:px-10 gap-4 md:gap-8">
          <div 
            onClick={() => setIsOpen(!isOpen)}
            className={`w-12 h-12 md:w-14 md:h-14 rounded-xl flex items-center justify-center cursor-pointer transition-all duration-500 ${isOpen ? 'bg-[hsl(175,80%,50%)] text-[hsl(222,47%,6%)] rotate-180' : 'bg-[hsl(222,47%,11%)] text-[hsl(175,80%,50%)] hover:bg-[hsla(255,255,255,0.05)]'}`}
          >
            <i className={`fa-solid ${isOpen ? 'fa-chevron-down' : 'fa-terminal'} text-lg md:text-xl`}></i>
          </div>

          {!isOpen ? (
            <div className="flex-1 flex items-center justify-between overflow-hidden">
              <div onClick={() => setIsOpen(true)} className="flex-1 max-w-2xl bg-white/[0.03] border border-white/[0.06] rounded-xl px-4 md:px-6 py-3 cursor-pointer group truncate mr-4">
                <span className="text-xs md:text-sm font-medium text-[hsl(215,20%,55%)] group-hover:text-white transition-colors truncate block">What would you like to accomplish today?</span>
              </div>
              <div className="hidden md:flex gap-4 ml-auto">
                 <QuickAction hint="Task" icon="fa-plus" />
                 <QuickAction hint="Audit" icon="fa-chart-network" />
              </div>
            </div>
          ) : (
            <div className="flex-1">
              <h4 className="text-lg font-bold text-white tracking-tight">Nivora Assistant</h4>
              <p className="text-xs font-medium text-[hsl(215,20%,55%)] mt-0.5">Ready to assist, {userData.name}</p>
            </div>
          )}
        </div>

        {/* Neural Hub Area */}
        {isOpen && (
          <div className="flex-1 flex flex-col md:flex-row overflow-hidden border-t border-white/[0.04]">
            {/* Thread History */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 md:p-12 space-y-6 md:space-y-10 custom-scrollbar bg-black/20">
              {messages.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center opacity-40 text-center max-w-xl mx-auto space-y-6">
                  <div className="w-16 h-16 rounded-2xl bg-[hsl(222,47%,11%)] flex items-center justify-center border border-white/5">
                    <i className="fa-solid fa-sparkles text-2xl text-[hsl(175,80%,50%)]"></i>
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-lg font-bold text-white uppercase tracking-tighter">System Online</h3>
                    <p className="text-xs font-medium leading-relaxed tracking-wide">Sync tasks, schedule events, or finances. Nivora optimizes every entry.</p>
                  </div>
                </div>
              )}
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2`}>
                  <div className={`max-w-[85%] md:max-w-[70%] px-6 md:px-8 py-4 rounded-xl text-sm font-medium leading-relaxed shadow-sm ${
                    m.role === 'user' 
                      ? 'bg-[hsla(175,80%,50%,0.1)] border border-[hsla(175,80%,50%)]/20 text-[hsl(175,80%,50%)] italic' 
                      : 'bg-white/[0.03] border border-white/[0.06] text-slate-300'
                  }`}>
                    {m.text}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                   <div className="bg-white/[0.02] border border-white/[0.04] px-6 py-3 rounded-xl flex gap-3 items-center">
                      <div className="flex gap-1.5">
                        <div className="w-1.5 h-1.5 bg-[hsl(175,80%,50%)]/50 rounded-full animate-pulse"></div>
                        <div className="w-1.5 h-1.5 bg-[hsl(175,80%,50%)]/50 rounded-full animate-pulse [animation-delay:0.2s]"></div>
                        <div className="w-1.5 h-1.5 bg-[hsl(175,80%,50%)]/50 rounded-full animate-pulse [animation-delay:0.4s]"></div>
                      </div>
                      <span className="text-[10px] font-bold text-[hsl(215,20%,55%)] uppercase tracking-widest">Bridging Data...</span>
                   </div>
                </div>
              )}
            </div>

            {/* Sidebar Controls (Hidden on small mobile if tight, or stacked) */}
            <div className="hidden md:flex w-80 border-l border-white/[0.04] p-8 flex-col gap-6 bg-black/40">
              <div className="flex justify-between items-center">
                <h5 className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Suggested</h5>
                <button 
                  onClick={handleRefreshPrompts} 
                  className="w-6 h-6 flex items-center justify-center rounded-lg hover:bg-white/10 text-slate-500 hover:text-white transition-all"
                  title="Refresh suggestions"
                >
                  <i className={`fa-solid fa-rotate-right text-[10px] ${isRefreshingPrompts ? 'animate-spin' : ''}`}></i>
                </button>
              </div>
              
              <div className="space-y-3">
                {suggestedPrompts.map((p, i) => (
                  <Suggestion 
                    key={i} 
                    action={p.action} 
                    cmd={p.cmd} 
                    onClick={() => handleSuggestionClick(p.cmd)} 
                  />
                ))}
              </div>
              
              <div className="mt-auto p-5 bg-white/[0.02] border border-white/[0.04] rounded-xl text-center">
                <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-3">Model Connectivity</p>
                <div className="flex items-center justify-center gap-2">
                   <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                   <span className="text-xs font-bold text-slate-400">Gemini 3 Flash</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Command Input (Open State Only) */}
        {isOpen && (
          <div className="p-4 md:p-8 bg-black/60 border-t border-white/[0.04]">
            <div className="flex gap-4 max-w-5xl mx-auto">
              <input 
                autoFocus
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
                placeholder="Synchronize command..."
                className="flex-1 bg-white/[0.03] border border-white/[0.08] rounded-xl px-6 md:px-8 py-4 md:py-5 text-sm font-medium focus:outline-none focus:border-[hsl(175,80%,50%)]/30 transition-all placeholder:text-slate-800"
              />
              <button 
                onClick={() => handleSend()}
                disabled={!input.trim() || isLoading}
                className="px-6 md:px-10 bg-[hsl(175,80%,50%)] text-[hsl(222,47%,6%)] rounded-xl font-black text-[10px] md:text-[11px] uppercase tracking-widest shadow-lg shadow-[hsla(175,80%,50%,0.2)] hover:bg-[hsl(175,80%,60%)] disabled:opacity-20 transition-all active:scale-95"
              >
                Sync
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const QuickAction = ({ hint, icon }: { hint: string, icon: string }) => (
  <div className="flex flex-col items-center gap-1.5 group cursor-pointer">
    <div className="w-10 h-10 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-slate-500 group-hover:text-[hsl(175,80%,50%)] group-hover:border-[hsla(175,80%,50%,0.2)] transition-all">
      <i className={`fa-solid ${icon} text-xs`}></i>
    </div>
    <span className="text-[8px] font-black text-slate-700 uppercase tracking-widest group-hover:text-slate-500">{hint}</span>
  </div>
);

const Suggestion: React.FC<{ action: string, cmd: string, onClick: () => void }> = ({ action, cmd, onClick }) => (
  <div 
    onClick={onClick}
    className="p-4 bg-white/[0.02] border border-white/[0.04] rounded-xl hover:border-[hsla(175,80%,50%)]/20 hover:bg-white/[0.05] transition-all cursor-pointer group active:scale-95"
  >
    <p className="text-[10px] font-black text-[hsl(175,80%,50%)] uppercase tracking-widest mb-1 opacity-60 group-hover:opacity-100">{action}</p>
    <p className="text-xs text-slate-400 group-hover:text-slate-200 truncate">"{cmd}"</p>
  </div>
);

export default AIChatController;
