import React, { useState, useEffect } from 'react';

// A simple parser to estimate total seconds from a Russian time string
const parseTimeToSeconds = (timeStr) => {
  const str = timeStr.toLowerCase();
  let totalSeconds = 0;
  
  const extractNum = (regex) => {
    const match = str.match(regex);
    return match ? parseInt(match[1]) : 0;
  };

  const months = extractNum(/(\d+)\s*(месяц|мес)/);
  const weeks = extractNum(/(\d+)\s*(недел|нед)/);
  const days = extractNum(/(\d+)\s*(день|дн|дней)/);
  const hours = extractNum(/(\d+)\s*(час)/);
  const minutes = extractNum(/(\d+)\s*(минут|мин)/);

  // If no explicit numbers found, make a wild guess based on text
  if (!months && !weeks && !days && !hours && !minutes) {
    if (str.includes('месяц')) return 30 * 24 * 60 * 60;
    if (str.includes('недел')) return 7 * 24 * 60 * 60;
    if (str.includes('день') || str.includes('дн')) return 24 * 60 * 60;
    if (str.includes('час')) return 60 * 60;
    return 30 * 24 * 60 * 60; // Default to 30 days
  }

  totalSeconds += months * 30 * 24 * 60 * 60;
  totalSeconds += weeks * 7 * 24 * 60 * 60;
  totalSeconds += days * 24 * 60 * 60;
  totalSeconds += hours * 60 * 60;
  totalSeconds += minutes * 60;

  return totalSeconds;
};

const formatTime = (totalSeconds) => {
  const months = Math.floor(totalSeconds / (30 * 24 * 60 * 60));
  let rem = totalSeconds % (30 * 24 * 60 * 60);
  
  const days = Math.floor(rem / (24 * 60 * 60));
  rem = rem % (24 * 60 * 60);
  
  const hours = Math.floor(rem / (60 * 60));
  rem = rem % (60 * 60);
  
  const minutes = Math.floor(rem / 60);
  const seconds = rem % 60;
  
  return { months, days, hours, minutes, seconds };
};

const FlipUnit = ({ value, label }) => (
  <div className="flex flex-col items-center mx-1 md:mx-2">
    <div className="bg-gray-800 text-white px-2 md:px-4 py-2 md:py-3 rounded-lg md:rounded-xl shadow-inner border-b-2 border-gray-900 min-w-[3rem] md:min-w-[4rem] text-center">
      {value.toString().padStart(2, '0')}
    </div>
    <span className="text-[10px] md:text-xs text-gray-500 mt-1 md:mt-2 uppercase tracking-wider font-semibold">{label}</span>
  </div>
);

function FlipClock({ initialTimeStr }) {
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    // Try to load saved end time from local storage so it ticks continuously
    const storageKey = `clock_${initialTimeStr}`;
    const savedEndTime = localStorage.getItem(storageKey);
    
    let endTime;
    if (savedEndTime) {
      endTime = parseInt(savedEndTime, 10);
    } else {
      const durationSeconds = parseTimeToSeconds(initialTimeStr);
      endTime = Date.now() + durationSeconds * 1000;
      localStorage.setItem(storageKey, endTime.toString());
    }

    const calcTimeLeft = () => {
      const now = Date.now();
      const diff = Math.max(0, Math.floor((endTime - now) / 1000));
      setTimeLeft(diff);
    };

    calcTimeLeft();
    const interval = setInterval(calcTimeLeft, 1000);
    
    return () => clearInterval(interval);
  }, [initialTimeStr]);

  const { months, days, hours, minutes, seconds } = formatTime(timeLeft);

  return (
    <div className="flex flex-col items-center">
      <div className="text-sm text-gray-500 mb-2 font-medium">Оставшееся время ({initialTimeStr})</div>
      <div className="flex justify-center items-start font-mono text-2xl md:text-4xl font-bold text-gray-800 bg-white px-4 md:px-8 py-4 md:py-6 rounded-2xl shadow-lg border border-gray-100">
        <FlipUnit value={months} label="мес" />
        <span className="text-gray-300 mt-2 md:mt-3">:</span>
        <FlipUnit value={days} label="дн" />
        <span className="text-gray-300 mt-2 md:mt-3">:</span>
        <FlipUnit value={hours} label="час" />
        <span className="text-gray-300 mt-2 md:mt-3">:</span>
        <FlipUnit value={minutes} label="мин" />
        <span className="text-gray-300 mt-2 md:mt-3">:</span>
        <FlipUnit value={seconds} label="сек" />
      </div>
    </div>
  );
}

export default FlipClock;
