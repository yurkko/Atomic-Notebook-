export interface Habit {
  id: string;
  title: string;
  cue: string; // "Коли я..." (Implementation Intention)
  craving?: string; // "Я хочу..."
  response?: string; // The habit itself
  reward?: string; // "Щоб отримати..."
  frequency: 'daily' | 'weekly';
  completedDates: string[]; // ISO date strings YYYY-MM-DD
  streak: number;
  category: 'health' | 'work' | 'mindfulness' | 'learning' | 'other';
  color: string;
  archived: boolean;
}

export type ViewMode = 'dashboard' | 'journal' | 'analytics' | 'coach';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}
