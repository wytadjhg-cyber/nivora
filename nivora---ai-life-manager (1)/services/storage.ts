
import { UserState } from '../types';
import { INITIAL_EXPENSES, INITIAL_SCHEDULE, INITIAL_REPORTS } from '../constants';
import { supabase } from './supabase';

export const storageService = {
  
  async loadUserState(userId: string): Promise<UserState | null> {
    if (!userId) return null;

    try {
      const { data, error } = await supabase
        .from('user_data')
        .select('content')
        .eq('id', userId)
        .single();

      if (error || !data) {
        return null;
      }

      return data.content as UserState;
    } catch (error) {
      console.error('[Service] Load Failure:', error);
      return null;
    }
  },

  async saveUserState(userId: string, state: UserState, email?: string): Promise<{ success: boolean; timestamp: number }> {
    if (!userId || !state) return { success: false, timestamp: Date.now() };

    try {
      const payload: any = { 
        id: userId, 
        content: state,
        name: state.name || 'User'
      };
      
      if (email) payload.email = email;

      const { error } = await supabase
        .from('user_data')
        .upsert(payload, { onConflict: 'id' });

      if (error) {
        console.error('[Supabase] Save Error:', error.message);
        return { success: false, timestamp: Date.now() };
      }

      return { success: true, timestamp: Date.now() };
    } catch (error) {
      console.error('[Service] Save Failure:', error);
      return { success: false, timestamp: Date.now() };
    }
  },

  createDefaultState(name: string, income: number): UserState {
    return {
      isPremium: true,
      name: name || 'Explorer',
      lifeScore: 0,
      energyLevel: 100,
      focusTime: 0,
      onboarded: false,
      tasks: [], 
      expenses: INITIAL_EXPENSES,
      scheduleEvents: INITIAL_SCHEDULE,
      healthLogs: [],
      reports: INITIAL_REPORTS,
      insights: [],
      habits: [],
      learningGoals: [
        { id: 'lg1', title: 'Learn Spanish', icon: 'fa-language', progress: 10, color: 'cyan' },
        { id: 'lg2', title: 'Reading Habit', icon: 'fa-book', progress: 5, color: 'indigo' }
      ],
      referralCount: 0,
      monthlyBudget: Math.round(income * 0.5),
      monthlyIncome: income,
      financialInsight: null
    };
  }
};
