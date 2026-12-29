
import { motion } from "framer-motion";
export default function QuestionsCard({ question, options, onSelect }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="question-card"
    >
      <motion.h2
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.4 }}
        className="question-title"
      >
        {question}
      </motion.h2>

      {options.map((opt, idx) => (
        <motion.button
          key={idx}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onSelect(opt)}
          className="question-option-button"
        >
          {opt}
        </motion.button>
      ))}
    </motion.div>
  );
}
