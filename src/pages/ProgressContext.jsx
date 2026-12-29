
import { createContext, useState, useContext } from "react";

const ProgressContext = createContext();

export function ProgressProvider({ children }) {
  const [progress, setProgress] = useState(5);

  return (
    <ProgressContext.Provider value={{ progress, setProgress }}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  return useContext(ProgressContext);
}

export function ProgressBar({ progress }) {
  return (
    <div className="w-full bg-gray-800 rounded-full h-4 overflow-hidden shadow-inner">
      <div
        className="h-full bg-gradient-to-r from-yellow-400 to-yellow-300 transition-all duration-300 ease-in-out"
        style={{ width: `${progress}%` }}
      />
    </div>)}