import React from 'react';
import { Habit } from '../types';
import { Check, Flame, MoreVertical, Zap } from 'lucide-react';

interface HabitCardProps {
  habit: Habit;
  onToggle: (id: string, date: string) => void;
  onDelete: (id: string) => void;
  selectedDate: string; // YYYY-MM-DD
}

export const HabitCard: React.FC<HabitCardProps> = ({ habit, onToggle, onDelete, selectedDate }) => {
  const isCompleted = habit.completedDates.includes(selectedDate);

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'health': return 'bg-green-100 border-green-200 text-green-800';
      case 'work': return 'bg-blue-100 border-blue-200 text-blue-800';
      case 'mindfulness': return 'bg-purple-100 border-purple-200 text-purple-800';
      default: return 'bg-yellow-50 border-yellow-200 text-yellow-800';
    }
  };

  return (
    <div className={`relative group p-4 rounded-lg border-2 shadow-sm transition-all duration-200 hover:shadow-md ${isCompleted ? 'opacity-70 bg-stone-50' : 'bg-white'} ${isCompleted ? 'border-stone-200' : 'border-stone-100'}`}>
      
      {/* Decorative "Tape" or "Sticker" look */}
      <div className={`absolute -top-3 left-4 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border ${getCategoryColor(habit.category)} shadow-sm z-10`}>
         {habit.category[0].toUpperCase()}
      </div>

      <div className="flex justify-between items-start mt-2">
        <div className="flex-1 pr-8">
          <h3 className={`font-hand text-2xl font-bold leading-tight ${isCompleted ? 'line-through text-stone-400' : 'text-stone-800'}`}>
            {habit.title}
          </h3>
          <p className="text-sm text-stone-500 font-sans mt-1 flex items-center gap-1">
            <Zap size={14} className="text-amber-500" />
            <span className="italic">{habit.cue || "Немає сигналу"}</span>
          </p>
        </div>

        <button
          onClick={() => onToggle(habit.id, selectedDate)}
          className={`
            w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all duration-300
            ${isCompleted 
              ? 'bg-green-500 border-green-600 text-white scale-110 shadow-inner' 
              : 'bg-white border-stone-300 text-stone-200 hover:border-green-400 hover:text-green-400'}
          `}
        >
          <Check size={24} strokeWidth={3} />
        </button>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs font-sans text-stone-400 border-t border-dashed border-stone-200 pt-2">
        <div className="flex items-center gap-1 text-orange-500 font-medium">
          <Flame size={14} fill={habit.streak > 0 ? "currentColor" : "none"} />
          <span>{habit.streak} днів поспіль</span>
        </div>
        <button 
            onClick={(e) => { e.stopPropagation(); onDelete(habit.id); }}
            className="text-stone-300 hover:text-red-500 transition-colors"
        >
            Видалити
        </button>
      </div>
    </div>
  );
};
