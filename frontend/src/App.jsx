import React, { useState, useEffect } from 'react';
import { getPaths, deletePath } from './api';
import InputForm from './components/InputForm';
import PathView from './components/PathView';
import { PlusCircle, Trash2, BookOpen } from 'lucide-react';

function App() {
  const [paths, setPaths] = useState([]);
  const [currentPathId, setCurrentPathId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const fetchPaths = async () => {
    try {
      const data = await getPaths();
      setPaths(data);
    } catch (e) {
      console.error("Error fetching paths", e);
    }
  };

  useEffect(() => {
    fetchPaths();
  }, []);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if(window.confirm("Удалить этот путь?")) {
      await deletePath(id);
      fetchPaths();
      if(currentPathId === id) setCurrentPathId(null);
    }
  };

  if (currentPathId) {
    return <PathView pathId={currentPathId} onBack={() => { setCurrentPathId(null); fetchPaths(); }} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-10 relative overflow-hidden">
      <img src="https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=cute%20black%20raven%20mascot%20in%20a%20white%20t-shirt%20with%20a%20golden%20crown%2C%20chibi%20style%2C%20simple%20clean%20background&image_size=square" alt="Raven Mascot" className="absolute top-4 right-8 w-24 h-24 md:w-32 md:h-32 object-contain drop-shadow-lg opacity-90 rounded-full" />
      <img src="https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=cute%20black%20raven%20mascot%20reading%20a%20book%2C%20white%20t-shirt%2C%20golden%20crown%2C%20chibi%20style%2C%20simple%20clean%20background&image_size=square" alt="Raven Reading" className="absolute bottom-10 left-8 w-32 h-32 md:w-48 md:h-48 object-contain drop-shadow-lg opacity-70 hidden lg:block rounded-full" />
      
      <h1 className="text-4xl font-bold text-gray-800 mb-8 flex items-center gap-3 relative z-10">
        <BookOpen className="text-blue-500 w-10 h-10"/> 
        Raven Learning AI
      </h1>

      <div className="w-full max-w-4xl px-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold text-gray-700">Мои пути обучения</h2>
          <button 
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-full font-medium transition-all shadow-md"
          >
            <PlusCircle className="w-5 h-5"/>
            Создать новый путь
          </button>
        </div>

        {showForm && (
          <div className="mb-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative">
            <button onClick={() => setShowForm(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">✕</button>
            <InputForm onCreated={(id) => { setShowForm(false); setCurrentPathId(id); }} />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {paths.length === 0 && !showForm && (
             <div className="col-span-full text-center py-12 text-gray-400 bg-white rounded-2xl border border-dashed border-gray-200">
               Нет созданных путей. Нажмите "Создать новый путь" чтобы начать!
             </div>
          )}
          {paths.map(path => (
            <div 
              key={path.path_id} 
              onClick={() => setCurrentPathId(path.path_id)}
              className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-200 cursor-pointer transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold text-gray-800 line-clamp-2">{path.user_target}</h3>
                  <button onClick={(e) => handleDelete(path.path_id, e)} className="text-red-400 hover:text-red-600 p-1">
                    <Trash2 className="w-5 h-5"/>
                  </button>
                </div>
                <div className="space-y-2 text-sm text-gray-600">
                  <p><span className="font-semibold">Текущий навык:</span> {path.user_skill_before}</p>
                  <p><span className="font-semibold">Время:</span> {path.user_time}</p>
                  <p><span className="font-semibold">Цель:</span> {path.user_objective}</p>
                </div>
              </div>
              
              <div className="mt-6 pt-4 border-t border-gray-50 flex items-center justify-between">
                 <span className="text-sm font-medium px-3 py-1 bg-blue-50 text-blue-600 rounded-full">
                   {path.milestones.filter(m => m.completed).length} / {path.milestones.length} этапов
                 </span>
                 <span className="text-sm font-medium text-gray-400">Перейти →</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;
