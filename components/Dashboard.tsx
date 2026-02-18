import React, { useState } from 'react';
import { Habit } from '../types';
import { HabitCard } from './HabitCard';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { format, addDays, subDays, isSameDay, startOfWeek } from 'date-fns';
import { uk } from 'date-fns/locale';

interface DashboardProps {
  habits: Habit[];
  onToggleHabit: (id: string, date: string) => void;
  onDeleteHabit: (id: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ habits, onToggleHabit, onDeleteHabit }) => {
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Generate week days
  const startDate = startOfWeek(selectedDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }).map((_, i) => addDays(startDate, i));

  const formattedDateKey = format(selectedDate, 'yyyy-MM-dd');

  const habitsList = habits.filter(h => !h.archived);

  return (
    <div className="h-full flex flex-col">
      {/* Date Header */}
      <div className="px-6 pt-6 pb-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-hand font-bold text-stone-800 capitalize">
            {format(selectedDate, 'EEEE, d MMMM', { locale: uk })}
          </h2>
          <div className="flex gap-2">
            <button onClick={() => setSelectedDate(subDays(selectedDate, 7))} className="p-2 hover:bg-stone-200 rounded-full text-stone-600 transition-colors"><ChevronLeft size={20} /></button>
            <button onClick={() => setSelectedDate(new Date())} className="px-3 py-1 text-sm bg-white border border-stone-300 rounded-full hover:bg-stone-50 text-stone-700 font-medium transition-colors">Сьогодні</button>
            <button onClick={() => setSelectedDate(addDays(selectedDate, 7))} className="p-2 hover:bg-stone-200 rounded-full text-stone-600 transition-colors"><ChevronRight size={20} /></button>
          </div>
        </div>

        {/* Calendar Strip */}
        <div className="flex justify-between items-center bg-white p-3 rounded-xl shadow-sm border border-stone-200">
          {weekDays.map((day) => {
            const isSelected = isSameDay(day, selectedDate);
            const isToday = isSameDay(day, new Date());
            const dayKey = format(day, 'yyyy-MM-dd');
            
            // Calculate completion dot
            const habitsCompletedOnDay = habits.filter(h => h.completedDates.includes(dayKey)).length;
            const totalHabits = habits.length;
            const completionRate = totalHabits > 0 ? habitsCompletedOnDay / totalHabits : 0;
            
            return (
              <button
                key={day.toISOString()}
                onClick={() => setSelectedDate(day)}
                className={`
                  flex flex-col items-center justify-center w-12 h-16 rounded-lg transition-all
                  ${isSelected ? 'bg-stone-800 text-white shadow-lg scale-105' : 'hover:bg-stone-100 text-stone-500'}
                  ${isToday && !isSelected ? 'border-2 border-stone-300' : ''}
                `}
              >
                <span className="text-xs font-medium capitalize">{format(day, 'EEE', { locale: uk })}</span>
                <span className="text-lg font-bold font-sans">{format(day, 'd')}</span>
                {/* Status Dot */}
                <div className={`w-1.5 h-1.5 rounded-full mt-1 ${isSelected ? 'bg-stone-400' : (completionRate === 1 ? 'bg-green-400' : completionRate > 0 ? 'bg-orange-300' : 'bg-transparent')}`} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Habits List */}
      <div className="flex-1 overflow-y-auto px-6 pb-20 custom-scrollbar">
        {habitsList.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-stone-400 border-2 border-dashed border-stone-300 rounded-xl bg-stone-50/50">
            <Calendar size={48} className="mb-4 opacity-50" />
            <p className="font-hand text-xl">На сьогодні планів немає.</p>
            <p className="text-sm">Додай нову звичку, щоб почати!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {habitsList.map(habit => (
              <HabitCard 
                key={habit.id} 
                habit={habit} 
                selectedDate={formattedDateKey}
                onToggle={onToggleHabit}
                onDelete={onDeleteHabit}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
