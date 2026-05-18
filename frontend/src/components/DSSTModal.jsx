import React, { useState, useEffect, useCallback } from 'react';

const SYMBOLS = ['★', '☂', '☀', '☁', '❄', '☃', '☄', '☾', '♘'];

function DSSTModal({ pathId, onDone }) {
  const [started, setStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [currentSymbolIndex, setCurrentSymbolIndex] = useState(0);
  const [finished, setFinished] = useState(false);

  const getNextSymbol = useCallback(() => Math.floor(Math.random() * 9), []);

  const handleStart = () => {
    setStarted(true);
    setCurrentSymbolIndex(getNextSymbol());
  };

  const handleSkip = () => {
    onDone(0.6); // Default to Хорошо
  };

  useEffect(() => {
    if (started && timeLeft > 0 && !finished) {
      const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000);
      return () => clearTimeout(timer);
    } else if (started && timeLeft === 0 && !finished) {
      setFinished(true);
    }
  }, [started, timeLeft, finished]);

  const handleInput = useCallback((num) => {
    if (!started || finished) return;
    if (num === currentSymbolIndex + 1) {
      setScore(s => s + 1);
    }
    setCurrentSymbolIndex(getNextSymbol());
  }, [started, finished, currentSymbolIndex, getNextSymbol]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const num = parseInt(e.key);
      if (num >= 1 && num <= 9) {
        handleInput(num);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleInput]);

  const handleFinish = () => {
    // 40 правильных ответов за 60 секунд считаем за 100% (Отлично)
    const percent = Math.min(score / 40.0, 1.0); 
    onDone(percent);
  };

  if (!started) {
    return (
      <div className="text-center py-6 space-y-4">
        <h3 className="text-xl font-bold">Тест на адаптивность (DSST)</h3>
        <p className="text-gray-600">Вам будет предложено сопоставлять символы и цифры. На выполнение дается ровно 1 минута. Это поможет нам точнее оценить вашу скорость восприятия новой информации.</p>
        <div className="flex justify-center gap-4 pt-4">
          <button onClick={handleStart} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium">Да, пройти тест</button>
          <button onClick={handleSkip} className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2 rounded-lg font-medium">Пропустить</button>
        </div>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="text-center py-8 space-y-6">
        <h3 className="text-3xl font-bold text-gray-800">Время вышло!</h3>
        <p className="text-xl text-gray-600">Ваш результат: <span className="font-bold text-blue-600">{score}</span> правильных ответов.</p>
        <button onClick={handleFinish} className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-bold shadow-md transition-all">Продолжить</button>
      </div>
    );
  }

  return (
    <div className="text-center py-2 space-y-6">
      <div className="flex justify-between items-center px-4">
        <h3 className="text-xl font-bold text-gray-800">DSST</h3>
        <div className="text-2xl font-mono bg-red-50 px-4 py-2 rounded-lg text-red-600 font-bold border border-red-100 shadow-sm">
          00:{timeLeft.toString().padStart(2, '0')}
        </div>
      </div>
      
      <div className="grid grid-cols-9 gap-1 md:gap-2 bg-gray-50 p-3 md:p-4 rounded-xl border border-gray-200">
        {SYMBOLS.map((sym, i) => (
          <div key={i} className="flex flex-col items-center p-1 md:p-2 bg-white rounded shadow-sm border border-gray-200">
            <span className="text-xl md:text-2xl mb-1">{sym}</span>
            <span className="font-bold text-gray-600">{i + 1}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-col items-center justify-center space-y-2">
        <p className="text-gray-500 text-sm md:text-base">Какой цифре соответствует этот символ?</p>
        <div className="text-6xl md:text-8xl p-8 bg-blue-50 text-blue-600 rounded-2xl shadow-inner border-2 border-blue-100 min-w-[120px] md:min-w-[160px]">
          {SYMBOLS[currentSymbolIndex]}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 md:gap-3 max-w-xs mx-auto mt-6">
        {[1,2,3,4,5,6,7,8,9].map(num => (
          <button 
            key={num} 
            onClick={() => handleInput(num)}
            className="bg-white border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 hover:text-blue-600 text-xl font-bold py-3 md:py-4 rounded-xl transition-all shadow-sm"
          >
            {num}
          </button>
        ))}
      </div>
      <p className="text-xs md:text-sm text-gray-400">Подсказка: вы можете нажимать цифры на клавиатуре</p>
    </div>
  );
}

export default DSSTModal;
