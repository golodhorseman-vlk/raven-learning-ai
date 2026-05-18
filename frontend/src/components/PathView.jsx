import React, { useState, useEffect } from 'react';
import { getPath } from '../api';
import FlipClock from './FlipClock';
import MilestoneDetail from './MilestoneDetail';
import { ArrowLeft, CheckCircle2, Lock } from 'lucide-react';

function PathView({ pathId, onBack }) {
  const [pathData, setPathData] = useState(null);
  const [selectedMilestone, setSelectedMilestone] = useState(null);

  const loadPath = async () => {
    try {
      const data = await getPath(pathId);
      setPathData(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadPath();
  }, [pathId]);

  if (!pathData) return <div className="text-center py-20 text-gray-500">Загрузка...</div>;

  const allCompleted = pathData.milestones.length > 0 && pathData.milestones.every(m => m.completed);

  return (
    <div className="min-h-screen bg-blue-50 py-8 relative overflow-hidden">
      <img src="https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=cute%20black%20raven%20mascot%20in%20a%20white%20t-shirt%20with%20a%20golden%20crown%2C%20pointing%20forward%2C%20chibi%20style%2C%20simple%20clean%20background&image_size=square" alt="Raven Mascot" className="absolute top-10 left-10 w-24 h-24 opacity-40 rounded-full" />
      
      <div className="max-w-4xl mx-auto px-4 relative z-10">
        <button onClick={onBack} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 font-medium">
          <ArrowLeft className="w-5 h-5"/> Назад к путям
        </button>

        <div className="flex flex-col items-center mb-12">
          <h1 className="text-3xl font-bold text-gray-800 mb-2 text-center">{pathData.user_target}</h1>
          <p className="text-gray-600 mb-6 text-center">Цель: {pathData.user_objective}</p>
          <FlipClock initialTimeStr={pathData.user_time} />
        </div>

        {allCompleted && (
          <div className="bg-green-100 text-green-800 p-6 rounded-2xl mb-8 text-center shadow-sm border border-green-200">
            <h2 className="text-2xl font-bold mb-2">🎉 Поздравляем!</h2>
            <p>Вы успешно завершили путь обучения!</p>
          </div>
        )}

        <div className="flex flex-col items-center space-y-0 relative py-10">
          <div className="absolute left-1/2 top-0 bottom-0 w-3 bg-blue-200 -translate-x-1/2 z-0 rounded-full"></div>
          
          {pathData.milestones.map((m, index) => {
            const isUnlocked = index === 0 || pathData.milestones[index - 1].completed;
            const isCompleted = m.completed;
            
            return (
              <div key={m.name} className="relative z-10 w-full flex justify-center py-8">
                <button 
                  onClick={() => isUnlocked && setSelectedMilestone(m)}
                  className={`flex items-center justify-center w-24 h-24 rounded-full border-4 shadow-xl transition-transform ${isCompleted ? 'bg-green-500 border-green-600 text-white' : isUnlocked ? 'bg-blue-500 border-blue-600 text-white hover:scale-110' : 'bg-gray-300 border-gray-400 text-gray-500 cursor-not-allowed'}`}
                >
                  {isCompleted ? <CheckCircle2 className="w-12 h-12"/> : isUnlocked ? <span className="font-bold text-3xl">{index + 1}</span> : <Lock className="w-8 h-8"/>}
                </button>
                <div className="absolute ml-56 top-1/2 -translate-y-1/2 w-64 hidden md:block">
                  <div className={`p-4 rounded-2xl shadow-md font-bold text-md ${isUnlocked ? 'bg-white text-gray-800 border-2 border-blue-100' : 'bg-gray-100 text-gray-400 border-2 border-transparent'}`}>
                    {m.name}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {selectedMilestone && (
        <MilestoneDetail 
          pathId={pathId}
          milestone={selectedMilestone} 
          onClose={() => setSelectedMilestone(null)}
          onUpdated={() => {
            loadPath();
            setSelectedMilestone(null);
          }}
        />
      )}
    </div>
  );
}

export default PathView;
