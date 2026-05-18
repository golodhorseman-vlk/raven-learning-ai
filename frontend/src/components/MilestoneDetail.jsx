import React, { useState, useEffect } from 'react';
import { getResources, generateFullTest, getTest, submitTest } from '../api';
import { Book, PlaySquare, FileText, CheckCircle, Star, X } from 'lucide-react';

function MilestoneDetail({ pathId, milestone, onClose, onUpdated }) {
  const [activeTab, setActiveTab] = useState('tasks');
  const [resources, setResources] = useState([]);
  const [test, setTest] = useState(null);
  const [answers, setAnswers] = useState({});
  const [testResult, setTestResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const [completedTasks, setCompletedTasks] = useState(() => {
    const saved = localStorage.getItem(`tasks_${milestone.name}`);
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    if (activeTab === 'tasks') {
      loadResources();
    } else if (activeTab === 'test') {
      loadTest();
    }
  }, [activeTab]);

  const handleTaskToggle = (resourceId) => {
    const newCompleted = {
      ...completedTasks,
      [resourceId]: !completedTasks[resourceId]
    };
    setCompletedTasks(newCompleted);
    localStorage.setItem(`tasks_${milestone.name}`, JSON.stringify(newCompleted));
  };

  const loadResources = async () => {
    try {
      const data = await getResources(milestone.name);
      setResources(data);
    } catch (e) {
      console.error(e);
    }
  };

  const loadTest = async () => {
    setLoading(true);
    try {
      let currentTestId = milestone.test_id;
      if (!currentTestId) {
        const res = await generateFullTest(pathId, milestone.name);
        currentTestId = res.test_id;
      }
      const testData = await getTest(currentTestId, 'fulltest');
      setTest(testData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleTestSubmit = async () => {
    if (!test) return;
    const answerList = test.questions.map((_, i) => answers[i] || "");
    
    setLoading(true);
    try {
      const result = await submitTest({
        path_id: pathId,
        milestone_name: milestone.name,
        answers: answerList,
        test_type: 'fulltest'
      });
      setTestResult(result);
    } catch (e) {
      console.error(e);
      alert("Ошибка при проверке теста");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-blue-50">
          <h2 className="text-2xl font-bold text-gray-800">{milestone.name}</h2>
          <button onClick={onClose} className="p-2 bg-white rounded-full text-gray-500 hover:text-gray-800 shadow-sm">
            <X className="w-5 h-5"/>
          </button>
        </div>
        
        <div className="flex border-b border-gray-100">
          <button 
            className={`flex-1 py-4 font-medium text-center ${activeTab === 'tasks' ? 'border-b-4 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            onClick={() => setActiveTab('tasks')}
          >
            Задания
          </button>
          <button 
            className={`flex-1 py-4 font-medium text-center ${activeTab === 'test' ? 'border-b-4 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            onClick={() => setActiveTab('test')}
          >
            Тест этапа
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
          {activeTab === 'tasks' && (
            <div className="space-y-4">
              {resources.length === 0 ? <p className="text-center text-gray-500 py-10">Загрузка заданий...</p> : null}
              {resources.map((r, i) => (
                <div key={i} className={`p-5 rounded-2xl shadow-sm border flex gap-4 items-start transition-all ${completedTasks[r.resource_id] ? 'bg-green-50 border-green-200' : 'bg-white border-gray-100'}`}>
                  <div className="mt-1 flex flex-col items-center gap-2">
                    <button 
                      onClick={() => handleTaskToggle(r.resource_id)}
                      className={`w-6 h-6 rounded-md flex items-center justify-center border-2 transition-all ${completedTasks[r.resource_id] ? 'bg-green-500 border-green-500 text-white' : 'border-gray-300 hover:border-blue-500'}`}
                    >
                      {completedTasks[r.resource_id] && <CheckCircle className="w-4 h-4"/>}
                    </button>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`${completedTasks[r.resource_id] ? 'text-green-600' : 'text-blue-500'}`}>
                        {r.title.toLowerCase().includes('видео') ? <PlaySquare className="w-5 h-5"/> : <FileText className="w-5 h-5"/>}
                      </span>
                      <h4 className={`font-bold text-lg ${completedTasks[r.resource_id] ? 'text-gray-500 line-through' : 'text-gray-800'}`}>{r.title}</h4>
                    </div>
                    <p className={`text-sm mt-1 ${completedTasks[r.resource_id] ? 'text-gray-400' : 'text-gray-600'}`}>{r.description}</p>
                    <div className="flex justify-between items-center mt-4">
                      <span className={`text-xs font-medium px-2 py-1 rounded-md ${completedTasks[r.resource_id] ? 'bg-green-100 text-green-700' : 'bg-blue-50 text-blue-600'}`}>{r.estimated_time}</span>
                      <a href={r.link} target="_blank" rel="noreferrer" className={`text-sm font-medium hover:underline ${completedTasks[r.resource_id] ? 'text-green-600' : 'text-blue-600'}`}>Открыть материал →</a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'test' && (
            <div>
              {loading ? (
                <div className="text-center py-20 text-gray-500">Генерация теста...</div>
              ) : testResult ? (
                <div className="text-center py-12 space-y-6">
                  <h3 className="text-3xl font-bold text-gray-800">Результат: {testResult.score} / {testResult.total}</h3>
                  <div className="flex justify-center gap-2 text-yellow-400">
                    {[1,2,3].map(s => (
                      <Star key={s} className={`w-12 h-12 ${s <= testResult.stars ? 'fill-current' : 'text-gray-300'}`} />
                    ))}
                  </div>
                  <p className={`text-xl font-medium ${testResult.passed ? 'text-green-600' : 'text-red-500'}`}>
                    {testResult.passed ? "Этап успешно пройден!" : "Попробуйте еще раз."}
                  </p>
                  <button 
                    onClick={onUpdated}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-medium"
                  >
                    Вернуться к пути
                  </button>
                </div>
              ) : test ? (
                <div className="space-y-8">
                  {test.questions.map((q, i) => (
                    <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                      <h4 className="font-bold text-lg mb-4 text-gray-800">{i + 1}. {q.text}</h4>
                      <div className="space-y-3">
                        {q.options.map((opt, j) => (
                          <label key={j} className={`flex items-center gap-3 p-4 rounded-xl cursor-pointer border-2 transition-all ${answers[i] === opt ? 'border-blue-500 bg-blue-50' : 'border-gray-100 hover:bg-gray-50'}`}>
                            <input 
                              type="radio" 
                              name={`q-${i}`} 
                              className="w-5 h-5 text-blue-600 focus:ring-blue-500 border-gray-300"
                              checked={answers[i] === opt}
                              onChange={() => setAnswers({...answers, [i]: opt})}
                            />
                            <span className="text-gray-700 font-medium">{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                  
                  <div className="sticky bottom-0 bg-gray-50 pt-4 pb-2 border-t border-gray-200 text-center">
                     <button 
                       onClick={handleTestSubmit}
                       disabled={Object.keys(answers).length < test.questions.length}
                       className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-10 py-4 rounded-xl font-bold text-lg shadow-lg transition-all"
                     >
                       Завершить и проверить
                     </button>
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MilestoneDetail;
