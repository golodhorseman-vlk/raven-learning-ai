import React, { useState, useEffect } from 'react';
import { generatePretests, submitPretestsAndGenerate } from '../api';
import { Loader2 } from 'lucide-react';

function PretestWizard({ pathId, onDone }) {
  const [pretests, setPretests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [answers, setAnswers] = useState({});

  useEffect(() => {
    generatePretests(pathId).then(data => {
      setPretests(data.pretests);
      const initialAns = {};
      data.pretests.forEach(p => {
        initialAns[p.milestone] = new Array(p.questions.length).fill("");
      });
      setAnswers(initialAns);
      setLoading(false);
    }).catch(e => {
      console.error(e);
      alert("Ошибка при генерации тестов");
      setLoading(false);
    });
  }, [pathId]);

  const handleAnswer = (milestone, qIndex, option) => {
    const newAns = { ...answers };
    newAns[milestone][qIndex] = option;
    setAnswers(newAns);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await submitPretestsAndGenerate({ path_id: pathId, answers });
      onDone();
    } catch (e) {
      console.error(e);
      alert("Ошибка при генерации ресурсов");
      setSubmitting(false);
    }
  };

  if (loading) return <div className="text-center py-10"><Loader2 className="w-10 h-10 animate-spin mx-auto text-blue-500 mb-4"/> ИИ генерирует входные тесты для каждого этапа...</div>;
  if (submitting) return <div className="text-center py-10"><Loader2 className="w-10 h-10 animate-spin mx-auto text-blue-500 mb-4"/> ИИ анализирует результаты и строит путь, подбирает материалы...</div>;

  return (
    <div className="space-y-6 max-h-[70vh] overflow-y-auto px-2 py-4">
      <div className="text-center mb-6">
        <h3 className="text-xl font-bold text-gray-800">Входное тестирование</h3>
        <p className="text-gray-600 mt-2 text-sm">Ответьте на несколько вопросов по каждому этапу. ИИ использует ваши ответы, чтобы подобрать материалы подходящей сложности.</p>
      </div>
      
      {pretests.map((pt, mIdx) => (
        <div key={mIdx} className="bg-gray-50 p-5 rounded-2xl border border-gray-200 shadow-sm">
          <h4 className="font-bold text-lg text-blue-800 mb-4 border-b pb-2">{pt.milestone}</h4>
          <div className="space-y-6">
            {pt.questions.map((q, qIdx) => (
              <div key={qIdx} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                <p className="font-medium text-gray-800 mb-3">{qIdx + 1}. {q.text}</p>
                <div className="space-y-2">
                  {q.options.map((opt, oIdx) => (
                    <label key={oIdx} className={`flex items-center gap-3 cursor-pointer p-3 rounded-lg border-2 transition-all ${answers[pt.milestone][qIdx] === opt ? 'border-blue-500 bg-blue-50 text-blue-700 font-medium' : 'border-gray-100 hover:bg-gray-50'}`}>
                      <input 
                        type="radio" 
                        name={`m${mIdx}-q${qIdx}`}
                        checked={answers[pt.milestone][qIdx] === opt}
                        onChange={() => handleAnswer(pt.milestone, qIdx, opt)}
                        className="w-4 h-4 text-blue-600"
                      />
                      <span className="text-sm">{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
      
      <div className="sticky bottom-0 bg-white py-4 border-t border-gray-100">
        <button 
          onClick={handleSubmit}
          className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-xl transition-all shadow-md text-lg"
        >
          Завершить тесты и создать путь
        </button>
      </div>
    </div>
  );
}

export default PretestWizard;
