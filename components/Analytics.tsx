import React from 'react';
import { Habit } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';
import { CheckCircle2, TrendingUp, Award, BarChart3 } from 'lucide-react';

interface AnalyticsProps {
  habits: Habit[];
}

export const Analytics: React.FC<AnalyticsProps> = ({ habits }) => {
  const activeHabits = habits.filter(h => !h.archived);
  
  // Simple stats
  const totalCompleted = habits.reduce((acc, h) => acc + h.completedDates.length, 0);
  const bestStreak = habits.reduce((acc, h) => Math.max(acc, h.streak), 0);
  const activeCount = activeHabits.length;

  // Data for chart
  const data = activeHabits.map(h => ({
    name: h.title.length > 12 ? h.title.substring(0, 10) + '..' : h.title,
    fullName: h.title,
    completions: h.completedDates.length,
    streak: h.streak,
    // Color logic: green for good streaks, orange for starting ones
    color: h.streak >= 3 ? '#10b981' : (h.completedDates.length > 0 ? '#3b82f6' : '#d1d5db')
  })).sort((a, b) => b.streak - a.streak); // Sort by consistency

  if (habits.length === 0) {
    return (
      <div className="p-8 h-full flex flex-col items-center justify-center text-stone-400">
        <BarChart3 size={64} className="mb-4 opacity-20" />
        <h2 className="text-2xl font-hand font-bold text-stone-600 mb-2">Статистика поки порожня</h2>
        <p className="text-center max-w-xs">Додайте та відмітьте хоча б одну звичку, щоб побачити аналіз вашого прогресу.</p>
      </div>
    );
  }

  return (
    <div className="p-6 h-full overflow-y-auto custom-scrollbar">
      <h2 className="text-2xl font-hand font-bold text-stone-800 mb-6">Ваш Прогрес</h2>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-stone-200 flex items-center gap-4 transition-transform hover:scale-[1.02]">
          <div className="p-3 bg-green-100 text-green-700 rounded-full">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <p className="text-xs text-stone-500 uppercase font-bold tracking-wider">Виконано</p>
            <p className="text-2xl font-bold text-stone-800">{totalCompleted}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-stone-200 flex items-center gap-4 transition-transform hover:scale-[1.02]">
          <div className="p-3 bg-orange-100 text-orange-700 rounded-full">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-xs text-stone-500 uppercase font-bold tracking-wider">Найкраща серія</p>
            <p className="text-2xl font-bold text-stone-800">{bestStreak} дн.</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-stone-200 flex items-center gap-4 transition-transform hover:scale-[1.02]">
          <div className="p-3 bg-blue-100 text-blue-700 rounded-full">
            <Award size={24} />
          </div>
          <div>
            <p className="text-xs text-stone-500 uppercase font-bold tracking-wider">Активні</p>
            <p className="text-2xl font-bold text-stone-800">{activeCount}</p>
          </div>
        </div>
      </div>

      {/* Main Chart Container */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-stone-200 mb-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-stone-700 font-sans">Послідовність звичок (Поточна серія)</h3>
          <span className="text-xs text-stone-400 font-medium">Днів поспіль</span>
        </div>
        
        {/* Fixed height container for ResponsiveContainer */}
        <div className="w-full h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart 
              data={data} 
              layout="vertical" 
              margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f3f4f6" />
              <XAxis type="number" hide />
              <YAxis 
                type="category" 
                dataKey="name" 
                width={80}
                tick={{ fontSize: 12, fill: '#57534e', fontWeight: 500 }} 
                axisLine={false}
                tickLine={false}
              />
              <Tooltip 
                cursor={{ fill: '#f9fafb' }}
                contentStyle={{ 
                  borderRadius: '12px', 
                  border: '1px solid #e5e7eb', 
                  boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                  fontFamily: 'Inter, sans-serif'
                }}
                formatter={(value: any) => [`${value} днів`, 'Серія']}
                labelFormatter={(label) => {
                  const full = data.find(d => d.name === label);
                  return full ? full.fullName : label;
                }}
              />
              <Bar 
                dataKey="streak" 
                barSize={24} 
                radius={[0, 12, 12, 0]}
                animationDuration={1000}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      
      {/* Educational Footer */}
      <div className="p-5 bg-blue-50 rounded-xl border border-blue-100 flex gap-4 items-start">
        <div className="bg-blue-600 text-white p-2 rounded-lg mt-1 shrink-0">
          <Award size={20} />
        </div>
        <div>
          <h4 className="font-bold text-blue-900 mb-1">Порада від Джеймса Кліра:</h4>
          <p className="text-blue-800 text-sm leading-relaxed italic">
            "Ви не піднімаєтеся до рівня своїх цілей. Ви опускаєтеся до рівня своїх систем." 
            Ваша статистика показує надійність вашої системи, а не просто ваші бажання. 
            Кожна відмітка сьогодні — це інвестиція у ваше майбутнє "Я".
          </p>
        </div>
      </div>
    </div>
  );
};
