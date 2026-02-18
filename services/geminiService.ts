import { GoogleGenAI } from "@google/genai";

const getAIClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API_KEY not found in environment variables");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateHabitSuggestions = async (goal: string): Promise<string> => {
  const ai = getAIClient();
  if (!ai) return "Вибачте, API ключ відсутній.";

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Користувач хоче досягти цілі: "${goal}". 
      Діючи як експерт з "Атомних Звичок" (Джеймс Клір), запропонуй 3 конкретні звички.
      Використовуй формат "Намір реалізації": "Я буду [ДІЯ] о [ЧАС] в [МІСЦЕ]".
      Також запропонуй "Звичку-пастку" (Stacking): "Після [ПОТОЧНА ЗВИЧКА], я буду [НОВА ЗВИЧКА]".
      Відповідь дай українською мовою, коротко і структуровано.`,
    });
    return response.text || "Не вдалося отримати пропозиції.";
  } catch (error) {
    console.error("Error generating suggestions:", error);
    return "Виникла помилка при зверненні до ШІ.";
  }
};

export const chatWithCoach = async (history: { role: string; parts: { text: string }[] }[], newMessage: string) => {
  const ai = getAIClient();
  if (!ai) return "API Error";

  try {
    const chat = ai.chats.create({
      model: "gemini-3-flash-preview",
      config: {
        systemInstruction: `Ти - віртуальний коуч зі звичок, що базується на філософії книги "Атомні Звички".
        Твоя мета - допомагати користувачу будувати кращі звички, аналізувати невдачі та святкувати перемоги.
        Будь лаконічним, емпатичним та практичним. Спілкуйся українською мовою.
        
        Ключові принципи для порад:
        1. Зроби це очевидним (Make it obvious).
        2. Зроби це привабливим (Make it attractive).
        3. Зроби це легким (Make it easy).
        4. Зроби це задовольняючим (Make it satisfying).
        `,
      },
      history: history,
    });

    const response = await chat.sendMessage({ message: newMessage });
    return response.text;
  } catch (error) {
    console.error("Chat error:", error);
    return "Вибачте, я зараз не можу відповісти. Спробуйте пізніше.";
  }
};
