
import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";
import { UserState, Task, Priority, Expense } from "../types";

// Always use named parameter and direct process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Fallback content for when API quota is exceeded
const FALLBACK_TIPS = [
  "Momentum is built through small, consistent actions.",
  "Deep work requires eliminating all micro-distractions.",
  "Hydration directly impacts neural processing speed.",
  "Review your goals daily to maintain subconscious focus.",
  "The hardest task often yields the highest ROI.",
  "Rest is a productive activity for cognitive recovery."
];

const handleGeminiError = (error: any, context: string) => {
  const msg = error?.message || '';
  if (msg.includes('quota') || msg.includes('429')) {
    console.warn(`Gemini Quota Exceeded during ${context}. Switching to offline fallback.`);
    return 'QUOTA_EXCEEDED';
  }
  console.error(`Gemini Error (${context}):`, error);
  return 'GENERIC_ERROR';
};

// Tool definitions for the AI to "do things" in the app
export const nivoraTools: FunctionDeclaration[] = [
  {
    name: "log_transaction",
    description: "Logs a financial transaction. Use type='income' for deposits, salary, refunds, or items returned (if adding credit). Use type='expense' for purchases.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING, description: "Description of the transaction" },
        amount: { type: Type.NUMBER, description: "Amount in dollars" },
        category: { type: Type.STRING, enum: ['Food', 'Transportation', 'Shopping', 'Coffee', 'Housing', 'Job', 'Salary', 'Investment', 'Refund', 'Other'] },
        type: { type: Type.STRING, enum: ['income', 'expense'], description: "income = money coming IN. expense = money going OUT." }
      },
      required: ["title", "amount", "category", "type"]
    }
  },
  {
    name: "remove_transaction",
    description: "Removes/Deletes a financial transaction from history. Use this when the user says they returned an item and wants it 'erased' or 'removed' as if it never happened.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING, description: "The title of the transaction to delete." }
      },
      required: ["title"]
    }
  },
  {
    name: "set_budget",
    description: "Sets the user's monthly budget target.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        amount: { type: Type.NUMBER, description: "The new monthly budget amount" }
      },
      required: ["amount"]
    }
  },
  {
    name: "set_income",
    description: "Sets the user's recurring monthly income or salary setting.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        amount: { type: Type.NUMBER, description: "The new monthly income amount" }
      },
      required: ["amount"]
    }
  },
  {
    name: "add_task",
    description: "Adds a new one-off task to the user's todo list. Use this for items like 'walk dog', 'buy milk', or 'fix sink'.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        category: { type: Type.STRING, enum: ['Work', 'Personal', 'Finance', 'Health', 'Learning'] },
        priority: { type: Type.STRING, enum: ['Low', 'Medium', 'High'] }
      },
      required: ["title"]
    }
  },
  {
    name: "remove_task",
    description: "Removes/Deletes a task from the user's list.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING, description: "The title of the task to remove." }
      },
      required: ["title"]
    }
  },
  {
    name: "add_schedule_event",
    description: "Adds a time-blocked event to the schedule. Use this for meetings, work shifts, lunch, dinner, or specific timed appointments.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING, description: "The name of the event" },
        start: { type: Type.NUMBER, description: "The start hour (0-23)" },
        duration: { type: Type.NUMBER, description: "Length of event in hours" },
        category: { type: Type.STRING, enum: ['Focus', 'Meeting', 'Personal', 'Health'] },
        date: { type: Type.STRING, description: "The date in YYYY-MM-DD format. If not specified, use today's date." }
      },
      required: ["title", "start", "duration", "category"]
    }
  },
  {
    name: "remove_schedule_event",
    description: "Removes/Deletes an event from the schedule.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING, description: "The title of the event to remove." },
        date: { type: Type.STRING, description: "The date of the event (YYYY-MM-DD). If unspecified, defaults to today." }
      },
      required: ["title"]
    }
  }
];

export const geminiService = {
  async processCommand(command: string, context: { currentPage: string, userData: any }) {
    try {
      // Switched to flash-preview for better quota management while maintaining good reasoning for these tasks
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `User is on the ${context.currentPage} page. Current context: ${JSON.stringify(context.userData)}. Today's date is ${new Date().toISOString().split('T')[0]}.
          Command: "${command}"`,
        config: {
          systemInstruction: "You are Nivora, a premium AI life manager. \n" +
            "1. FINANCE RULES: If the user explicitly wants to 'delete', 'remove', or 'erase' a transaction (or says they 'returned' an item and want it gone/erased), use the 'remove_transaction' tool. If they just received a refund/money back but want to keep the record, use 'log_transaction' with type='income'.\n" +
            "2. INCOME SETTING: If the user says 'I make X a month' or 'Set income to X', use the set_income tool.\n" +
            "3. SCHEDULE & CONFLICTS: Before adding a schedule event, you MUST check the existing 'scheduleEvents' in the context. If the requested time (start + duration) overlaps with an existing event on the same date, DO NOT call the tool. Instead, reply: 'You already have [Event Name] scheduled at that time. Please choose another time.'\n" +
            "4. DATA MANAGEMENT: You have full authority to ADD or REMOVE items as requested. If the user wants to delete a task or cancel an event, use the remove tools immediately.\n" +
            "CRITICAL: Be professional, concise, and confirm the specific action taken.",
          tools: [{ functionDeclarations: nivoraTools }]
        },
      });

      return {
        text: response.text || "Command processed.",
        functionCalls: response.functionCalls
      };
    } catch (error) {
      const type = handleGeminiError(error, 'processCommand');
      if (type === 'QUOTA_EXCEEDED') {
        return { 
          text: "I've reached my cognitive processing limit for the moment. The neural link typically recharges in 60 seconds. Please try again shortly.", 
          functionCalls: [] 
        };
      }
      return { text: "I encountered a synchronization error. Please try again.", functionCalls: [] };
    }
  },

  async generateContextualTip(context: string, data: any) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Specialized Advisor: ${context}. Data: ${JSON.stringify(data)}. 
          Provide one high-impact, professional tip (max 20 words).`,
      });
      return response.text?.trim() || "Optimal performance levels maintained.";
    } catch (error) {
      handleGeminiError(error, 'generateContextualTip');
      // Return a random fallback tip to keep UI looking premium
      return FALLBACK_TIPS[Math.floor(Math.random() * FALLBACK_TIPS.length)];
    }
  },

  async analyzeFinances(expenses: Expense[], budget: number) {
    try {
      // Filter only recent expenses to save context
      const recentExpenses = expenses.slice(0, 30);
      const totalSpent = recentExpenses.filter(e => !e.positive).reduce((acc, curr) => acc + curr.amount, 0);
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analyze these expenses and budget. Budget: $${budget}. Total Spent Recently: $${totalSpent}. 
        Expenses: ${JSON.stringify(recentExpenses)}.
        
        Identify one specific spending pattern, alert, or saving opportunity. 
        Format: "Spending Pattern Alert: [Analysis]. [Actionable Advice]."
        Keep it under 25 words. Be specific about categories (e.g., 'Coffee', 'Uber').`,
      });
      return response.text?.trim() || "Spending analysis unavailable. Add more transactions to calibrate.";
    } catch (error) {
      handleGeminiError(error, 'analyzeFinances');
      return "Live analysis temporarily unavailable due to connection limits.";
    }
  },

  async refineTaskAction(title: string) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Task Title: "${title}". Generate a professional description and difficulty (1-5). Return JSON.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              description: { type: Type.STRING },
              difficulty: { type: Type.INTEGER }
            }
          }
        }
      });
      return JSON.parse(response.text || "{}");
    } catch (error) {
      handleGeminiError(error, 'refineTaskAction');
      // Safe fallback object
      return { description: "Task synchronized (Offline Mode).", difficulty: 3 };
    }
  },

  async optimizeTasks(tasks: Task[]) {
    try {
      // Optimization is complex, keeping Pro here as it's a manual user action, less frequent
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: `Analyze these tasks and optimize them for maximum productivity. 
          Reorder priorities, refine descriptions, and ensure logic is sound.
          Tasks: ${JSON.stringify(tasks)}`,
        config: {
          systemInstruction: "CRITICAL: You MUST return EVERY SINGLE TASK provided in the input. You are forbidden from deleting, removing, or omitting any task ID. Only modify priority, description, or category if it improves flow. Return the EXACT same number of tasks as provided.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                priority: { type: Type.STRING, enum: ['Low', 'Medium', 'High'] },
                category: { type: Type.STRING },
                completed: { type: Type.BOOLEAN },
                dueDate: { type: Type.STRING },
                dueTime: { type: Type.STRING },
                difficulty: { type: Type.INTEGER },
                isAI: { type: Type.BOOLEAN }
              },
              required: ["id", "title", "priority", "category", "completed", "dueTime", "difficulty"]
            }
          }
        }
      });
      const result = JSON.parse(response.text || "[]");
      // Safety check: if AI failed to return all tasks, we reject the optimization to preserve data
      if (result.length < tasks.length) {
        console.warn("AI optimization tried to delete tasks. Rejecting update.");
        return tasks;
      }
      return result;
    } catch (error) {
      handleGeminiError(error, 'optimizeTasks');
      return tasks; // Return original tasks unmodified on error
    }
  }
};
