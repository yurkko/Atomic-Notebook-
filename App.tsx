import React, { useState, useEffect } from 'react';
import { ViewMode, Habit } from './types';
import { Dashboard } from './components/Dashboard';
import { AICoach } from './components/AICoach';
import { Analytics } from './components/Analytics';
import { HabitForm } from './components/HabitForm';
import { LayoutGrid, MessageSquare, PieChart, Plus } from 'lucide-react';
import { format, subDays, parseISO, differenceInCalendarDays } from 'date-fns';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<ViewMode>('dashboard');
  const [showAddModal, setShowAddModal] = useState(false);
  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem('atomic-habits');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('atomic-habits', JSON.stringify(habits));
  }, [habits]);

  const addHabit = (habit: Habit) => {
    setHabits([...habits, habit]);
  };

  const deleteHabit = (id: string) => {
    setHabits(habits.filter(h => h.id !== id));
  };

  const toggleHabit = (id: string, date: string) => {
    setHabits(prevHabits => prevHabits.map(h => {
      if (h.id !== id) return h;

      const isCompleted = h.completedDates.includes(date);
      const newDates = isCompleted
        ? h.completedDates.filter(d => d !== date)
        : [...h.completedDates, date];

      const streak = calculateStreak(newDates);

      return {
        ...h,
        completedDates: newDates,
        streak: streak
      };
    }));
  };

  /**
   * Розраховує поточну активну серію (кількість послідовних днів до сьогодні включно).
   */
  const calculateStreak = (dates: string[]) => {
    if (dates.length === 0) return 0;
    
    // 1. Отримуємо унікальні дати та сортуємо їх від новіших до старіших
    const sortedDates = [...new Set(dates)].sort((a, b) => b.localeCompare(a));
    
    const today = format(new Date(), 'yyyy-MM-dd');
    const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd');

    // 2. Якщо останнє виконання було не сьогодні і не вчора, серія перервана
    if (sortedDates[0] !== today && sortedDates[0] !== yesterday) {
      return 0;
    }

    // 3. Рахуємо послідовні дні назад у часі
    let currentStreak = 1;
    for (let i = 0; i < sortedDates.length - 1; i++) {
      const current = parseISO(sortedDates[i]);
      const next = parseISO(sortedDates[i + 1]);
      
      const diff = differenceInCalendarDays(current, next);
      
      if (diff === 1) {
        currentStreak++;
      } else if (diff === 0) {
        continue; // пропускаємо дублікати, якщо вони є
      } else {
        break; // знайдено розрив у датах
      }
    }
    
    return currentStreak;
  };

  return (
    <div className="flex h-screen w-screen bg-stone-200">
      
      {/* Sidebar - Notebook Binding */}
      <div className="w-20 md:w-64 bg-stone-900 text-stone-400 flex flex-col items-center md:items-start py-8 md:px-6 shadow-2xl z-20">
        <h1 className="hidden md:block text-2xl font-bold text-white font-hand mb-10 tracking-widest">
          ATOMIC<br/>NOTEBOOK
        </h1>
        <div className="md:hidden mb-8 text-white font-bold text-xl">AN</div>

        <nav className="space-y-4 w-full">
          <button 
            onClick={() => setActiveView('dashboard')}
            className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all duration-300 ${activeView === 'dashboard' ? 'bg-stone-800 text-white shadow-lg translate-x-1' : 'hover:text-stone-200 hover:bg-stone-800/50'}`}
          >
            <LayoutGrid size={22} />
            <span className="hidden md:block font-medium">Трекер</span>
          </button>

          <button 
            onClick={() => setActiveView('analytics')}
            className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all duration-300 ${activeView === 'analytics' ? 'bg-stone-800 text-white shadow-lg translate-x-1' : 'hover:text-stone-200 hover:bg-stone-800/50'}`}
          >
            <PieChart size={22} />
            <span className="hidden md:block font-medium">Аналітика</span>
          </button>

          <button 
            onClick={() => setActiveView('coach')}
            className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all duration-300 ${activeView === 'coach' ? 'bg-stone-800 text-white shadow-lg translate-x-1' : 'hover:text-stone-200 hover:bg-stone-800/50'}`}
          >
            <MessageSquare size={22} />
            <span className="hidden md:block font-medium">ШІ Коуч</span>
          </button>
        </nav>

        <div className="mt-auto w-full">
          <button 
            onClick={() => setShowAddModal(true)}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white p-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-900/50 transition-all hover:scale-105 active:scale-95"
          >
            <Plus size={24} />
            <span className="hidden md:block font-bold">Нова звичка</span>
          </button>
        </div>
      </div>

      {/* Main Content Area - Paper Look */}
      <div className="flex-1 relative overflow-hidden flex flex-col">
        {/* Header/Binding Shadow */}
        <div className="absolute left-0 top-0 bottom-0 w-4 bg-gradient-to-r from-black/10 to-transparent pointer-events-none z-10" />

        <div className="flex-1 m-2 md:m-4 bg-[#fdfbf7] rounded-r-2xl shadow-xl overflow-hidden border border-stone-300 flex flex-col relative">
            {/* Lined Paper Background CSS Trick */}
            <div className="absolute inset-0 pointer-events-none opacity-[0.03]" 
                 style={{ 
                   backgroundImage: 'linear-gradient(#000 1px, transparent 1px)', 
                   backgroundSize: '100% 32px' 
                 }} 
            />
            
            <div className="relative z-0 h-full">
                {activeView === 'dashboard' && <Dashboard habits={habits} onToggleHabit={toggleHabit} onDeleteHabit={deleteHabit} />}
                {activeView === 'analytics' && <Analytics habits={habits} />}
                {activeView === 'coach' && <AICoach />}
            </div>
        </div>
      </div>

      {showAddModal && (
        <HabitForm onAdd={addHabit} onClose={() => setShowAddModal(false)} />
      )}
    </div>
  );
};

export default App;
