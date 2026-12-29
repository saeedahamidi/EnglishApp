

// src/services/dailyVocabularyAPI.js
const DICTIONARY_API_URL = 'https://api.dictionaryapi.dev/api/v2/entries/en';
const TRANSLATION_API_URL = 'https://api.mymemory.translated.net/get';

export const fetchDailyVocabulary = async (count = 5) => {
  try {
    console.log('🔄 Fetching daily vocabulary from free APIs...');
    
    // لیست لغات برای انتخاب تصادفی
    const commonWords = await fetchCommonEnglishWords();
    const selectedWords = commonWords.slice(0, count);
    
    const dailyWords = [];
    
    for (const word of selectedWords) {
      try {
        const wordData = await fetchWordFromAPI(word);
        if (wordData) {
          dailyWords.push(wordData);
        }
      } catch (error) {
        console.error(`Error processing word ${word}:`, error);
      }
    }
    
    console.log(`✅ Successfully fetched ${dailyWords.length} words`);
    return dailyWords;
    
  } catch (error) {
    console.error('❌ Error in fetchDailyVocabulary:', error);
    throw new Error('Failed to fetch vocabulary from free APIs');
  }
};

// دریافت لیست لغات رایج از API رایگان
const fetchCommonEnglishWords = async () => {
  try {
    // استفاده از API رایگان برای دریافت لغات رایج
    const response = await fetch('https://random-word-api.herokuapp.com/word?number=20');
    if (response.ok) {
      const words = await response.json();
      return words;
    }
  } catch (error) {
    console.error('Error fetching common words:', error);
  }
  
  // Fallback: لیست ثابت از لغات رایج
  return [
    'learn', 'study', 'practice', 'understand', 'speak',
    'listen', 'read', 'write', 'grammar', 'vocabulary',
    'pronunciation', 'fluent', 'conversation', 'lesson',
    'teacher', 'student', 'language', 'english', 'communication'
  ];
};

// دریافت اطلاعات لغت از Free Dictionary API
const fetchWordFromAPI = async (word) => {
  try {
    const response = await fetch(`${DICTIONARY_API_URL}/${word.toLowerCase()}`);
    
    if (!response.ok) {
      throw new Error(`Word ${word} not found in dictionary`);
    }
    
    const data = await response.json();
    const wordData = data[0];
    
    if (!wordData) {
      throw new Error('No word data received');
    }

    const firstMeaning = wordData.meanings[0];
    const firstDefinition = firstMeaning?.definitions[0];
    
    // دریافت ترجمه فارسی
    const farsiTranslation = await translateToFarsi(wordData.word);
    
    return {
      id: Date.now() + Math.random(),
      english: wordData.word,
      farsi: farsiTranslation,
      definition: firstDefinition?.definition || 'Definition not available',
      type: firstMeaning?.partOfSpeech || 'unknown',
      example: firstDefinition?.example || generateExampleSentence(wordData.word, firstMeaning?.partOfSpeech),
      phonetic: wordData.phonetic || `/${wordData.word}/`
    };
    
  } catch (error) {
    console.error(`API Error for word ${word}:`, error);
    throw error;
  }
};

// ترجمه به فارسی با API رایگان
const translateToFarsi = async (text) => {
  try {
    const response = await fetch(`${TRANSLATION_API_URL}?q=${encodeURIComponent(text)}&langpair=en|fa`);
    
    if (!response.ok) {
      return getFallbackTranslation(text);
    }
    
    const data = await response.json();
    return data.responseData?.translatedText || getFallbackTranslation(text);
    
  } catch (error) {
    console.error('Translation API error:', error);
    return getFallbackTranslation(text);
  }
};

// ترجمه پیش‌فرض برای لغات رایج
const getFallbackTranslation = (word) => {
  const translations = {
    'learn': 'یاد گرفتن',
    'study': 'مطالعه کردن',
    'practice': 'تمرین کردن',
    'understand': 'فهمیدن',
    'speak': 'صحبت کردن',
    'listen': 'گوش دادن',
    'read': 'خواندن',
    'write': 'نوشتن',
    'grammar': 'دستور زبان',
    'vocabulary': 'واژگان',
    'pronunciation': 'تلفظ',
    'fluent': 'روان',
    'conversation': 'مکالمه',
    'lesson': 'درس',
    'teacher': 'معلم',
    'student': 'دانش آموز',
    'language': 'زبان',
    'english': 'انگلیسی',
    'communication': 'ارتباط'
  };
  
  return translations[word.toLowerCase()] || word;
};

// تولید جمله مثال
const generateExampleSentence = (word, type) => {
  const examples = {
    adjective: `This is a very ${word} solution for learning English.`,
    verb: `You need to ${word} regularly to improve your skills.`,
    noun: `Good ${word} is essential for English mastery.`,
    adverb: `She speaks English ${word} and confidently.`,
    default: `Learning ${word} will help you become better at English.`
  };
  
  return examples[type] || examples.default;
};

// توابع utility برای مدیریت localStorage
export const shouldFetchNewWords = () => {
  const lastDate = localStorage.getItem('lastVocabularyDate');
  const today = new Date().toISOString().split('T')[0];
  return lastDate !== today;
};

export const saveVocabularyToStorage = (words) => {
  try {
    localStorage.setItem('dailyVocabulary', JSON.stringify(words));
    localStorage.setItem('lastVocabularyDate', new Date().toISOString().split('T')[0]);
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
};

export const getVocabularyFromStorage = () => {
  try {
    const stored = localStorage.getItem('dailyVocabulary');
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return null;
  }
};