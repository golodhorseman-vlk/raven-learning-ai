import React, { useState } from 'react';
import { extractTags, createPath, updateAdaptPersist } from '../api';
import DSSTModal from './DSSTModal';
import PersistTestModal from './PersistTestModal';
import PretestWizard from './PretestWizard';
import { Loader2 } from 'lucide-react';

function InputForm({ onCreated }) {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [tags, setTags] = useState(null);
  const [pathId, setPathId] = useState(null);
  const [dsstScore, setDsstScore] = useState(0.8);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const extracted = await extractTags(prompt);
      setTags(extracted);
      
      const created = await createPath({
        user_target: extracted.user_target,
        user_skill_before: extracted.user_skill_before,
        user_time: extracted.user_time,
        user_objective: extracted.user_objective
      });
      setPathId(created.path_id);
      setStep(2); // Ask for DSST
    } catch (err) {
      console.error(err);
      alert("Ошибка при создании пути");
    } finally {
      setLoading(false);
    }
  };

  const handleDSSTDone = (scorePercent) => {
    setDsstScore(scorePercent);
    setStep(3);
  };

  const handlePersistDone = async (persistPercent) => {
    setLoading(true);
    try {
      await updateAdaptPersist({
        path_id: pathId,
        dsst_percent: dsstScore,
        persist_percent: persistPercent
      });
      setStep(4); // Move to Pretest Wizard
    } catch (err) {
      console.error(err);
      alert("Ошибка при сохранении результатов");
    } finally {
      setLoading(false);
    }
  };

  if (step === 2) return <DSSTModal pathId={pathId} onDone={handleDSSTDone} />;
  if (step === 3) return <PersistTestModal pathId={pathId} onDone={handlePersistDone} />;
  if (step === 4) return <PretestWizard pathId={pathId} onDone={() => onCreated(pathId)} />;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-xl font-bold text-gray-800">Что вы хотите изучить?</h3>
      <textarea
        className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
        rows="4"
        placeholder="Например: Я хочу изучить Python за 2 месяца, у меня уже есть базовые навыки программирования..."
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        required
      ></textarea>
      <button 
        type="submit" 
        disabled={loading || !prompt.trim()}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-xl transition-all disabled:opacity-50 flex justify-center items-center gap-2"
      >
        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Создать путь"}
      </button>
    </form>
  );
}

export default InputForm;
