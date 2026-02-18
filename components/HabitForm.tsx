import React, { useState } from 'react';
import { generateHabitSuggestions } from '../services/geminiService';
import { Habit } from '../types';
import { Sparkles, Loader2, Plus, X } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface HabitFormProps {
  onAdd: (habit: Habit) => void;
  onClose: () => void;
}

export const HabitForm: React.FC<HabitFormProps> = ({ onAdd, onClose }) => {
  const [goal, setGoal] = useState('');
  const [title, setTitle] = useState('');
  const [cue, setCue] = useState('');
  const [category, setCategory] = useState<Habit['category']>('health');
  const [isGenerating, setIsGenerating] = useState(false);
  const [suggestions, setSuggestions] = useState<string>('');

  const handleGenerate = async () => {
    if (!goal) return;
    setIsGenerating(true);
    const result = await generateHabitSuggestions(goal);
    setSuggestions(result);
    setIsGenerating(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    const newHabit: Habit = {
      id: uuidv4(),
      title,
      cue,
      frequency: 'daily',
      completedDates: [],
      streak: 0,
      category,
      color: '#3b82f6',
      archived: false,
    };

    onAdd(newHabit);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-[#fdfbf7] w-full max-w-lg rounded-xl shadow-2xl border-4 border-stone-100 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header looking like a notebook header */}
        <div className="bg-stone-100 p-4 border-b border-stone-200 flex justify-between items-center">
          <h2 className="text-xl font-bold font-hand text-stone-700">Нова Атомна Звичка</h2>
          <button onClick={onClose} className="p-1 hover:bg-stone-200 rounded-full text-stone-500">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto custom-scrollbar">
          
          {/* AI Helper Section */}
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 mb-6">
            <label className="block text-sm font-medium text-blue-800 mb-2">
              <Sparkles size={16} className="inline mr-1" />
              Маєте ціль, але не знаєте з чого почати?
            </label>
            <div className="flex gap-2">
              <input 
                type="text" 
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="Наприклад: Хочу більше читати..."
                className="flex-1 px-3 py-2 rounded border border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm"
              />
              <button 
                onClick={handleGenerate}
                disabled={isGenerating || !goal}
                className="bg-blue-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center"
              >
                {isGenerating ? <Loader2 size={16} className="animate-spin" /> : "Ідеї"}
              </button>
            </div>
            {suggestions && (
              <div className="mt-3 text-sm text-stone-700 bg-white p-3 rounded border border-blue-100 whitespace-pre-wrap leading-relaxed">
                {suggestions}
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-stone-600 mb-1">Я буду (Звичка)</label>
              <input 
                type="text" 
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Читати 1 сторінку"
                className="w-full text-lg border-b-2 border-stone-300 bg-transparent py-2 focus:border-stone-800 focus:outline-none placeholder-stone-300 font-hand"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-stone-600 mb-1">Коли / Після чого (Сигнал)</label>
              <input 
                type="text" 
                value={cue}
                onChange={(e) => setCue(e.target.value)}
                placeholder="Після того, як вип'ю ранкову каву"
                className="w-full border-b-2 border-stone-300 bg-transparent py-2 focus:border-stone-800 focus:outline-none placeholder-stone-300 font-hand text-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-stone-600 mb-1">Категорія</label>
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Habit['category'])}
                  className="w-full p-2 bg-stone-50 border border-stone-200 rounded text-stone-700 focus:outline-none focus:ring-1 focus:ring-stone-400"
                >
                  <option value="health">Здоров'я</option>
                  <option value="work">Робота</option>
                  <option value="learning">Навчання</option>
                  <option value="mindfulness">Усвідомленість</option>
                  <option value="other">Інше</option>
                </select>
              </div>
            </div>

            <button 
              type="submit"
              className="w-full mt-6 bg-stone-800 text-stone-50 py-3 rounded-lg font-bold hover:bg-stone-900 transition-transform active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <Plus size={20} />
              Створити звичку
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
