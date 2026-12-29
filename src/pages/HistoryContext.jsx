import { createContext, useContext, useState } from "react";

const HistoryContext = createContext();

export function HistoryProvider({ children }) {
  const [historyStack, setHistoryStack] = useState([]);

  // const pushPath = (path) => {
  //   setHistoryStack((prev) => [...prev, path]);
  // };

  
const pushPath = (path) => {
  setHistoryStack((prev) => {
    if (prev[prev.length - 1] !== path) {
      return [...prev, path];
    }
    return prev;
  });
};

  const popPath = () => {
    setHistoryStack((prev) => prev.slice(0, -1));
  };

  const getPreviousPath = () => {
    return historyStack.length > 1 ? historyStack[historyStack.length - 2] : "/";
  };

  return (
    <HistoryContext.Provider value={{ historyStack, pushPath, popPath, getPreviousPath }}>
      {children}
    </HistoryContext.Provider>
  );
}

export function useHistoryStack() {
  return useContext(HistoryContext);
}



