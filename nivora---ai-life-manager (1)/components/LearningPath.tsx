import React from 'react';
import { UserState } from '../types';

interface LearningProps {
  user: UserState;
}

const LearningPath: React.FC<LearningProps> = ({ user }) => {
  const skills = user.learningGoals;

  return (
    <div className="p-10 max-w-6xl mx-auto space-y-10 page-enter">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-slate-100 tracking-tight">Growth Lab</h2>
          <p className="text-[hsl(215,20%,55%)] text-sm mt-1">Acquire new dimensions of knowledge and capability.</p>
        </div>
        <button className="bg-[hsl(175,80%,50%)] hover:bg-[hsl(175,80%,60%)] px-6 py-2.5 rounded-xl text-xs font-bold text-[hsl(222,47%,6%)] shadow-lg shadow-[hsla(175,80%,50%,0.2)] transition-all">
          New Learning Habit
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <h3 className="text-lg font-bold text-slate-200">Active Mastery</h3>
          {skills.map((skill, i) => (
            <div key={skill.id} className="bg-[#0b101c] rounded-3xl p-6 border border-slate-800/40 hover:border-slate-700 transition-all group shadow-xl">
              <div className="flex items-center gap-4 mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl bg-${skill.color === 'indigo' ? 'indigo' : 'cyan'}-500/10 text-${skill.color === 'indigo' ? 'indigo' : 'cyan'}-400`}>
                  <i className={`fa-solid ${skill.icon}`}></i>
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-slate-100">{skill.title}</h4>
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Level {Math.floor(skill.progress/20) + 1} Mastery</p>
                </div>
                <button className="text-slate-600 hover:text-slate-200 transition-colors">
                  <i className="fa-solid fa-chevron-right"></i>
                </button>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  <span>Progress to next level</span>
                  <span>{skill.progress}%</span>
                </div>
                <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                  <div 
                    className={`h-full bg-${skill.color === 'indigo' ? 'indigo' : 'cyan'}-500 transition-all duration-1000 shadow-[0_0_8px_rgba(34,211,238,0.4)]`} 
                    style={{ width: `${skill.progress}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-[#0b101c] rounded-3xl p-10 border border-slate-800/40 shadow-xl flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.05),transparent)]"></div>
          <div className="w-20 h-20 bg-[hsl(175,80%,50%)]/10 rounded-full flex items-center justify-center mb-6 shadow-xl relative z-10">
            <i className="fa-solid fa-brain-circuit text-3xl text-[hsl(175,80%,50%)]"></i>
          </div>
          <h3 className="text-xl font-bold text-slate-100 mb-2 relative z-10">AI Curriculum Generator</h3>
          <p className="text-sm text-slate-500 max-w-xs mb-8 relative z-10 font-medium">
            Define your growth objective, and Nivora will synthesize a 30-day accelerated learning path.
          </p>
          <div className="w-full relative z-10">
            <input 
              type="text" 
              placeholder="Ex: 'Master Neural Network Architecture'"
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-5 py-4 text-sm focus:outline-none focus:border-[hsl(175,80%,50%)]/50 transition-all pr-12 text-slate-200"
            />
            <button className="absolute right-4 top-1/2 -translate-y-1/2 text-[hsl(175,80%,50%)] hover:text-white transition-colors">
              <i className="fa-solid fa-paper-plane"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LearningPath;