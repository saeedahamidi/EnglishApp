



// src/components/VocabularyManager.jsx
import React, { useState, useEffect } from 'react';
import { 
  fetchDailyVocabulary, 
  shouldFetchNewWords, 
  saveVocabularyToStorage, 
  getVocabularyFromStorage 
} from '../services/dailyVocabularyAPI';

const VocabularyManager = ({ onVocabularyUpdate }) => {
  const [dailyWords, setDailyWords] = useState([]);
  const [selectedWord, setSelectedWord] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // دریافت خودکار لغات روزانه از API رایگان
  const generateDailyWords = async () => {
    setLoading(true);
    setError('');
    
    try {
      console.log('🔄 Generating new daily words from free API...');
      const words = await fetchDailyVocabulary(5);
      
      setDailyWords(words);
      saveVocabularyToStorage(words);
      
      if (onVocabularyUpdate) {
        onVocabularyUpdate(words);
      }
      
    } catch (err) {
      console.error('Error generating daily words:', err);
      setError('Failed to fetch new words from free API. Please check your internet connection.');
      
      // استفاده از لغات کش شده در صورت خطا
      const cachedWords = getVocabularyFromStorage();
      if (cachedWords) {
        setDailyWords(cachedWords);
        setError('Using cached words. No internet connection.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initializeVocabulary = async () => {
      try {
        // بررسی آیا نیاز به دریافت لغات جدید است
        if (shouldFetchNewWords()) {
          await generateDailyWords();
        } else {
          // استفاده از لغات کش شده
          const cachedWords = getVocabularyFromStorage();
          if (cachedWords) {
            setDailyWords(cachedWords);
            if (onVocabularyUpdate) {
              onVocabularyUpdate(cachedWords);
            }
          } else {
            // اگر لغات کش شده وجود ندارد، لغات جدید بگیر
            await generateDailyWords();
          }
          setLoading(false);
        }
      } catch (err) {
        console.error('Error initializing vocabulary:', err);
        setError('Failed to initialize vocabulary');
        setLoading(false);
      }
    };

    initializeVocabulary();
  }, []);

  const speakWord = (text, lang = 'en-US') => {
    if ('speechSynthesis' in window) {
      setIsPlaying(true);
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = 0.8;
      utterance.pitch = 1;
      
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);
      
      speechSynthesis.speak(utterance);
    } else {
      setError('Text-to-speech not supported in your browser');
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
      setIsPlaying(false);
    }
  };

  const getTypeColor = (type) => {
    const colors = {
      noun: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      verb: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      adjective: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
      adverb: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      'phrasal verb': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
      idiom: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200'
    };
    return colors[type] || 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
  };

  const getTypeIcon = (type) => {
    const icons = {
      noun: '📚',
      verb: '⚡',
      adjective: '🎨',
      adverb: '🔄',
      'phrasal verb': '🔗',
      idiom: '💬'
    };
    return icons[type] || '📝';
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <span className="ml-4 text-gray-600 dark:text-gray-400">
            Loading new words...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
          <span className="mr-3 text-3xl">📚</span>
          Daily Vocabulary
        </h3>
        <button
          onClick={generateDailyWords}
          disabled={loading}
          className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 transition-all duration-200 shadow-lg font-semibold flex items-center space-x-2"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Loading...</span>
            </>
          ) : (
            <>
              <span>🔄</span>
              <span>New Words</span>
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 rounded-lg mb-6">
          <div className="flex items-center">
            <span className="text-lg mr-2">⚠️</span>
            <p>{error}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {dailyWords.map((word, index) => (
          <div
            key={word.id}
            className={`border-2 rounded-xl p-4 cursor-pointer transition-all duration-200 hover:shadow-lg ${
              selectedWord?.id === word.id
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                : 'border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-600'
            }`}
            onClick={() => setSelectedWord(word)}
          >
            <div className="flex justify-between items-start mb-2">
              <h4 className="font-bold text-lg text-gray-900 dark:text-white">
                {word.english}
              </h4>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                #{index + 1}
              </span>
            </div>
            
            <div className="flex items-center justify-between mb-3">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTypeColor(word.type)}`}>
                <span className="mr-1">{getTypeIcon(word.type)}</span>
                {word.type}
              </span>
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  speakWord(word.english);
                }}
                disabled={isPlaying}
                className="p-1.5 bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400 rounded-full hover:bg-green-200 dark:hover:bg-green-800 transition-colors"
              >
                {isPlaying ? '🔊' : '🔈'}
              </button>
            </div>

            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              <strong>Persian:</strong> {word.farsi}
            </p>
            
            <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">
              {word.phonetic}
            </p>
          </div>
        ))}
      </div>

      {/* جزئیات لغت انتخاب شده */}
      {selectedWord && (
        <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-700">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h4 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                {selectedWord.english}
              </h4>
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-1">
                {selectedWord.farsi}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 font-mono">
                {selectedWord.phonetic}
              </p>
            </div>
            
            <div className="flex space-x-2">
              <button
                onClick={() => speakWord(selectedWord.english)}
                disabled={isPlaying}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors flex items-center space-x-2"
              >
                <span>🔊</span>
                <span>Word</span>
              </button>
              <button
                onClick={() => speakWord(selectedWord.example)}
                disabled={isPlaying}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center space-x-2"
              >
                <span>📖</span>
                <span>Example</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h5 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center">
                <span className="mr-2">📖</span>
                Definition
              </h5>
              <p className="text-gray-600 dark:text-gray-400">
                {selectedWord.definition}
              </p>
            </div>
            
            <div>
              <h5 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center">
                <span className="mr-2">💡</span>
                Example Sentence
              </h5>
              <p className="text-gray-600 dark:text-gray-400 italic">
                "{selectedWord.example}"
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getTypeColor(selectedWord.type)}`}>
              <span className="mr-2">{getTypeIcon(selectedWord.type)}</span>
              {selectedWord.type.toUpperCase()}
            </span>
            
            {isPlaying && (
              <button
                onClick={stopSpeaking}
                className="px-3 py-1 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-2"
              >
                <span>⏹️</span>
                <span>Stop</span>
              </button>
            )}
          </div>
        </div>
      )}

      <div className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
        <p className="mt-1">🔊 Click speaker icons to hear pronunciation • 🔄 Words update daily</p>
        {/* <p className="mt-1">🌐 Powered by Free Dictionary API & MyMemory Translation</p> */}
      </div>
    </div>
  );
};

export default VocabularyManager;