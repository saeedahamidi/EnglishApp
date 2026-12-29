

import { useNavigate } from "react-router-dom";
import { useProgress } from "./ProgressContext";
import { useHistoryStack } from "./HistoryContext";

export default function BackIcon() {
  const navigate = useNavigate();
  const { setProgress } = useProgress();
  const { getPreviousPath, historyStack } = useHistoryStack();

  const handleBack = () => {
    if (historyStack.length > 1) {
      setProgress(prev => Math.max(prev - 5, 0));
      navigate(getPreviousPath(), { state: { back: true } });
    }
  };

  return (
    <div className="absolute top-6 left-6 z-10">
      <span
        onClick={handleBack}
        className="text-yellow-300 text-3xl cursor-pointer hover:text-yellow-400 transition duration-300"
        aria-label="Go Back"
      >
        ←
      </span>
    </div>
  );
}