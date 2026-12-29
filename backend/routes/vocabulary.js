//backend/routes/vocabulary.js
const express = require('express');
const router = express.Router();

// دیتابیس لغات
const vocabularyDatabase = [
  {
    id: 1,
    english: "learn",
    farsi: "یاد گرفتن",
    definition: "to gain knowledge or skill by studying, practicing, etc.",
    type: "verb",
    example: "I want to learn English quickly.",
    phonetic: "/lɜːrn/"
  },
  {
    id: 2,
    english: "practice",
    farsi: "تمرین کردن",
    definition: "to do something regularly to improve your skill",
    type: "verb", 
    example: "You should practice speaking every day.",
    phonetic: "/ˈpræktɪs/"
  },
  {
    id: 3,
    english: "fluent",
    farsi: "روان",
    definition: "able to speak a language easily and well",
    type: "adjective",
    example: "She is fluent in three languages.",
    phonetic: "/ˈfluːənt/"
  },
  {
    id: 4,
    english: "vocabulary",
    farsi: "واژگان",
    definition: "all the words that a person knows or uses",
    type: "noun",
    example: "Reading books helps expand your vocabulary.",
    phonetic: "/vəˈkæbjəleri/"
  },
  {
    id: 5,
    english: "pronunciation",
    farsi: "تلفظ",
    definition: "the way in which a word is pronounced",
    type: "noun",
    example: "Your pronunciation is very clear.",
    phonetic: "/prəˌnʌnsiˈeɪʃn/"
  },
  {
    id: 6,
    english: "grammar",
    farsi: "دستور زبان",
    definition: "the rules of a language",
    type: "noun",
    example: "English grammar can be challenging.",
    phonetic: "/ˈɡræmər/"
  },
  {
    id: 7,
    english: "conversation",
    farsi: "مکالمه",
    definition: "an informal talk between people",
    type: "noun",
    example: "We had a long conversation about travel.",
    phonetic: "/ˌkɑːnvərˈseɪʃn/"
  },
  {
    id: 8,
    english: "comprehension",
    farsi: "درک مطلب",
    definition: "the ability to understand something",
    type: "noun",
    example: "Reading improves your comprehension skills.",
    phonetic: "/ˌkɑːmprɪˈhenʃn/"
  },
  {
    id: 9,
    english: "accent",
    farsi: "لهجه",
    definition: "a way of pronouncing words",
    type: "noun",
    example: "She has a British accent.",
    phonetic: "/ˈæksent/"
  },
  {
    id: 10,
    english: "bilingual",
    farsi: "دو زبانه",
    definition: "able to speak two languages",
    type: "adjective",
    example: "He is bilingual in English and Spanish.",
    phonetic: "/ˌbaɪˈlɪŋɡwəl/"
  },
  {
    id: 11,
    english: "idiom",
    farsi: "اصطلاح",
    definition: "a group of words with a meaning different from the individual words",
    type: "noun",
    example: "'Break a leg' is an English idiom meaning good luck.",
    phonetic: "/ˈɪdiəm/"
  },
  {
    id: 12,
    english: "fluency",
    farsi: "روانی",
    definition: "the ability to speak a language smoothly and easily",
    type: "noun",
    example: "He speaks with great fluency.",
    phonetic: "/ˈfluːənsi/"
  },
  {
    id: 13,
    english: "slang",
    farsi: "اصطلاح عامیانه",
    definition: "informal words and expressions",
    type: "noun",
    example: "Learning slang helps you understand casual conversations.",
    phonetic: "/slæŋ/"
  },
  {
    id: 14,
    english: "dialect",
    farsi: "گویش",
    definition: "a form of a language spoken in a particular area",
    type: "noun",
    example: "They speak a different dialect in that region.",
    phonetic: "/ˈdaɪəlekt/"
  },
  {
    id: 15,
    english: "communicate",
    farsi: "ارتباط برقرار کردن",
    definition: "to share information with others",
    type: "verb",
    example: "It's important to communicate clearly.",
    phonetic: "/kəˈmjuːnɪkeɪt/"
  }
];

// دریافت لغات روزانه
router.get('/daily', (req, res) => {
  const count = parseInt(req.query.count) || 5;
  
  // مخلوط کردن آرایه و انتخاب تعداد مورد نیاز
  const shuffled = [...vocabularyDatabase].sort(() => 0.5 - Math.random());
  const dailyWords = shuffled.slice(0, count);
  
  res.json({
    success: true,
    words: dailyWords,
    date: new Date().toISOString().split('T')[0],
    total: dailyWords.length
  });
});

// جستجوی لغات
router.get('/search/:word', (req, res) => {
  const word = req.params.word.toLowerCase();
  const foundWords = vocabularyDatabase.filter(w => 
    w.english.toLowerCase().includes(word) || 
    w.farsi.includes(word)
  );
  
  if (foundWords.length > 0) {
    res.json({ 
      success: true, 
      results: foundWords,
      total: foundWords.length
    });
  } else {
    res.status(404).json({ 
      success: false, 
      message: 'Word not found' 
    });
  }
});

// دریافت همه لغات
router.get('/all', (req, res) => {
  res.json({
    success: true,
    words: vocabularyDatabase,
    total: vocabularyDatabase.length
  });
});

module.exports = router;

