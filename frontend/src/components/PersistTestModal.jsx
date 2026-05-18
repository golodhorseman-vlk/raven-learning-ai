import React, { useState } from 'react';

const QUESTIONS = [
  { text: "Когда лекция длится больше двух часов без перерыва, я начинаю испытывать сильное раздражение и желание прерваться.", reverse: true },
  { text: "Монотонный материал, даже если он полезный, вызывает у меня почти непреодолимую скуку уже через 30–40 минут.", reverse: true },
  { text: "Я способен сохранять высокую концентрацию внимания на сложном предмете на протяжении 4–5 часов подряд.", reverse: false },
  { text: "При прохождении длинного онлайн-курса я часто прокрастинирую или отвлекаюсь на другие вкладки из-за усталости.", reverse: true },
  { text: "Чувство скуки во время учёбы — это для меня сигнал, что нужно сменить активность, а не терпеть.", reverse: true },
  { text: "Я считаю, что могу продуктивно учиться 6–8 часов в день без значительного падения мотивации.", reverse: false },
  { text: "Длительные видеолекции (более 1,5 часов) без интерактива действуют на меня угнетающе, и я теряю нить повествования.", reverse: true },
  { text: "Если курс очень важный, я способен преодолевать скуку и усталость усилием воли, даже когда материал кажется сухим.", reverse: false },
  { text: "У меня быстро снижается интерес к обучению, если в заданиях повторяются однотипные действия (например, тесты или конспекты).", reverse: true },
  { text: "Я охотно записался бы на полугодовой интенсивный курс с ежедневными занятиями по 3–4 часа, зная, что он потребует большого терпения.", reverse: false }
];

const OPTIONS = [
  { label: "Против", value: 0 },
  { label: "Немного против", value: 1 },
  { label: "Нейтрально", value: 2 },
  { label: "Немного согласен", value: 3 },
  { label: "Согласен", value: 4 }
];

function PersistTestModal({ pathId, onDone }) {
  const [started, setStarted] = useState(false);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});

  const handleStart = () => setStarted(true);

  const handleSkip = () => {
    onDone(0.6); // Default Удовлетворительно
  };

  const handleAnswer = (val) => {
    const newAnswers = {...answers, [currentQ]: val};
    setAnswers(newAnswers);
    
    if (currentQ < QUESTIONS.length - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      let total = 0;
      QUESTIONS.forEach((q, idx) => {
        const ans = newAnswers[idx];
        if (q.reverse) {
          total += (4 - ans); // Если reverse: Против(0)->4, Согласен(4)->0
        } else {
          total += ans;
        }
      });
      // Максимум 40 очков
      const percent = total / 40.0;
      onDone(percent);
    }
  };

  if (!started) {
    return (
      <div className="text-center py-6 space-y-4">
        <h3 className="text-xl font-bold">Психологический тест</h3>
        <p className="text-gray-600">Тест состоит из 10 вопросов для оценки вашей психологической выносливости и устойчивости к скуке при прохождении длительных курсов.</p>
        <div className="flex justify-center gap-4 pt-4">
          <button onClick={handleStart} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium">Да, пройти тест</button>
          <button onClick={handleSkip} className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2 rounded-lg font-medium">Пропустить</button>
        </div>
      </div>
    );
  }

  const q = QUESTIONS[currentQ];

  return (
    <div className="py-2 space-y-6">
      <div className="flex justify-between items-center text-sm font-bold text-gray-400 px-2">
        <span className="uppercase tracking-wider">Психологический тест</span>
        <span className="bg-gray-100 px-3 py-1 rounded-full text-gray-600">Вопрос {currentQ + 1} из {QUESTIONS.length}</span>
      </div>
      
      <div className="bg-blue-50 p-6 md:p-8 rounded-2xl border-2 border-blue-100 min-h-[160px] flex items-center justify-center text-center shadow-inner">
        <h3 className="text-lg md:text-xl font-medium text-gray-800 leading-relaxed">«{q.text}»</h3>
      </div>

      <div className="space-y-3">
        {OPTIONS.map(opt => (
          <button 
            key={opt.value}
            onClick={() => handleAnswer(opt.value)}
            className="w-full text-left px-6 py-4 rounded-xl border-2 border-gray-100 hover:border-blue-500 hover:bg-blue-50 hover:text-blue-700 font-medium text-gray-700 transition-all shadow-sm"
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default PersistTestModal;
