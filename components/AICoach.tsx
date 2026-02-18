import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Loader2 } from 'lucide-react';
import { chatWithCoach } from '../services/geminiService';
import { ChatMessage } from '../types';
import { v4 as uuidv4 } from 'uuid';

export const AICoach: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'model',
      text: "Привіт! Я твій атомний коуч. Як твої успіхи сьогодні? Давай обговоримо твої звички або проаналізуємо прогрес.",
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: uuidv4(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    // Prepare history for API
    const history = messages.map(m => ({
      role: m.role,
      parts: [{ text: m.text }]
    }));

    const responseText = await chatWithCoach(history, userMsg.text);

    const botMsg: ChatMessage = {
      id: uuidv4(),
      role: 'model',
      text: responseText || "Вибач, я задумався...",
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, botMsg]);
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-full bg-[#fdfbf7]">
      <div className="p-4 border-b border-stone-200 bg-stone-100/50">
        <h2 className="font-hand text-2xl font-bold text-stone-800">Роздуми та Аналіз</h2>
        <p className="text-xs text-stone-500">Powered by Gemini AI</p>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`
              max-w-[80%] rounded-2xl p-4 shadow-sm text-sm leading-relaxed
              ${msg.role === 'user' 
                ? 'bg-stone-800 text-stone-50 rounded-br-none' 
                : 'bg-white border border-stone-200 text-stone-800 rounded-bl-none'}
            `}>
              <div className="flex items-center gap-2 mb-1 opacity-50 text-xs uppercase font-bold tracking-wider">
                {msg.role === 'user' ? <User size={12} /> : <Bot size={12} />}
                {msg.role === 'user' ? 'Ти' : 'Коуч'}
              </div>
              <div className="whitespace-pre-wrap">{msg.text}</div>
            </div>
          </div>
        ))}
        {isLoading && (
           <div className="flex justify-start">
             <div className="bg-white border border-stone-200 rounded-2xl rounded-bl-none p-4 shadow-sm flex items-center gap-2">
               <Loader2 size={16} className="animate-spin text-stone-400" />
               <span className="text-xs text-stone-400">Пишу відповідь...</span>
             </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-white border-t border-stone-200">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Запитай пораду або розкажи про день..."
            className="flex-1 bg-stone-50 border border-stone-200 rounded-full px-4 py-3 focus:outline-none focus:ring-2 focus:ring-stone-300 transition-shadow text-stone-700 placeholder-stone-400"
          />
          <button 
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="bg-stone-800 text-white p-3 rounded-full hover:bg-stone-900 disabled:opacity-50 transition-colors"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};
