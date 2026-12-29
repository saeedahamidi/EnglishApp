
// src/pages/CreateCoursePage.jsx
import { useNavigate } from 'react-router-dom';
import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { WritingProvider } from '../context/WritingContext';
import CourseWritingPanel from '../components/CourseWritingPanel';

const BASE_URL = "https://englishapp-bf4s.onrender.com";

export default function CreateCoursePage() {
  const navigate = useNavigate(); 
   
  const { user, token } = useAuth();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    shortDescription: '',
    price: '',
    category: 'English',
    level: 'beginner',
    duration: '40 hours',
    whatYouWillLearn: [
      'Master English grammar from basic to advanced',
      'Improve writing skills for academic and professional purposes',
      'Enhance listening comprehension of native speakers',
      'Develop fluent speaking and conversation skills'
    ],
    requirements: [
      'Basic understanding of English alphabet',
      'No prior experience required', 
      'Willingness to practice daily'
    ],
    targetAudience: [
      'Beginner English learners',
      'Students preparing for English exams',
      'Professionals needing English for work'
    ]
  });

  useEffect(() => {
    if (user.role !== 'creator') {
      alert('Only creators can create courses');
      navigate('/home');
    }
  }, [user, navigate]);

  const [youtubeUrls, setYoutubeUrls] = useState(['']);
  const [youtubePlaylists, setYoutubePlaylists] = useState(['']);
  const [playlistVideos, setPlaylistVideos] = useState({});
  const [files, setFiles] = useState({
    coverImage: null,
    videos: [],
    audios: [],
    pdfs: [],
    slides: [],
    images: []
  });
  const [sections, setSections] = useState([
    {
      title: 'Course Introduction',
      description: 'Welcome and course overview',
      sectionType: 'introduction',
      order: 0,
      videos: [],
      audios: [],
      pdfs: [],
      slides: [],
      vocabularies: [],
      speakingTopics: [],
      writingExercises: [],
      grammarLessons: [],
      readingLessons: [],
      listeningLessons: []
    }
  ]);
  const [youtubeVideos, setYoutubeVideos] = useState([]);
  const [vocabulary, setVocabulary] = useState([]);
  const [speakingTopics, setSpeakingTopics] = useState([
    {
      id: 1,
      title: "Introduce Yourself",
      question: "Please introduce yourself and talk about your background.",
      duration: 120,
      level: "beginner",
      prompt: "Talk about your name, where you're from, your education, and your interests.",
      vocabulary: ["introduce", "background", "education", "experience", "hobbies"],
      tips: [
        "Speak clearly and at a moderate pace",
        "Use complete sentences",
        "Include personal details to make it interesting"
      ]
    }
  ]);



  const [writingExercises, setWritingExercises] = useState([
  {
    id: 1,
    // بخش اجباری
    title: 'Sample Writing Exercise',
    prompt: 'Write about your daily routine and how you manage your time effectively.',
    wordLimit: 200,
    
    // بخش آموزشی
    learningObjective: 'By the end of this lesson, you will be able to write a well-structured paragraph about daily routines using appropriate time sequencers and present simple tense.',
    warmUpQuestion: 'What time do you usually wake up? What is the first thing you do in the morning?',
    textType: 'Descriptive Essay',
    level: 'B1',
    duration: 30,
    
    // بخش مدل و مثال
    modelText: 'My Daily Routine\n\nI wake up at 7 AM every day. First, I brush my teeth and take a shower. Then I have breakfast with my family. After breakfast, I go to school by bus. I study English and mathematics at school. In the afternoon, I have lunch with my friends. After school, I do my homework and then watch TV for one hour. In the evening, I help my mother with dinner. Finally, I go to bed at 10 PM.',
    modelAnalysis: 'This model text uses time sequencers (First, Then, After, Finally) and present simple tense. Each sentence flows naturally to the next, creating a clear chronological order.',
    teacherModelAnswer: 'My name is Sarah and I am a student. Every day, I wake up at 6:30 AM. First, I stretch my body and drink a glass of water. Then I take a quick shower and get dressed. I always eat a healthy breakfast - usually oatmeal with fruits and a cup of green tea. After breakfast, I review my notes before leaving for school at 8 AM. I take the bus which takes about 20 minutes. At school, I attend my classes and take careful notes. During lunch break, I eat with my friends and we practice English together. After school ends at 3 PM, I go to the library to study. In the evening, I help my younger brother with his homework. Before bed, I read a book for 30 minutes. I go to sleep at 10:30 PM to get enough rest.',
    
    // واژگان کاربردی
    usefulVocabulary: [
      { phrase: 'First of all', category: 'Sequencing', meaning: 'برای شروع' },
      { phrase: 'Then', category: 'Sequencing', meaning: 'سپس' },
      { phrase: 'After that', category: 'Sequencing', meaning: 'بعد از آن' },
      { phrase: 'Finally', category: 'Sequencing', meaning: 'در نهایت' },
      { phrase: 'I usually', category: 'Frequency', meaning: 'معمولاً' },
      { phrase: 'I always', category: 'Frequency', meaning: 'همیشه' }
    ],
    
    // ساختار
    structureTemplate: `Introduction Paragraph:
    - Topic sentence introducing your daily routine
    - Brief overview of your day
    
    Body Paragraph 1 (Morning):
    - What time you wake up
    - Morning activities (brush teeth, shower, breakfast)
    - How you go to school/work
    
    Body Paragraph 2 (Afternoon/Evening):
    - School/work activities
    - Lunch time
    - Afternoon routines
    
    Conclusion Paragraph:
    - Summary of your day
    - Final thoughts or feelings about your routine`,
    
    // تمرین کنترل شده
    controlledPractice: `Complete these sentences using the vocabulary above:
    
    1. ___________, I wake up at 7 AM.
    2. I brush my teeth. ___________, I take a shower.
    3. ___________, I go to school.
    4. I ___________ eat breakfast at home.
    5. ___________, I go to bed at 10 PM.`,
    
    // چک لیست
    selfChecklist: [
      '✓ Did I use capital letters at the start of each sentence?',
      '✓ Did I use time sequencers (First, Then, After that, Finally)?',
      '✓ Did I write at least 150 words?',
      '✓ Did I use present simple tense correctly?',
      '✓ Did I check my spelling?',
      '✓ Did I answer all parts of the prompt?'
    ],
    
    // اشتباهات رایج
    commonMistakes: [
      { wrong: 'He go to school', correct: 'He goes to school' },
      { wrong: 'I am wake up at 7', correct: 'I wake up at 7' },
      { wrong: 'She dont like', correct: 'She doesn\'t like' },
      { wrong: 'I go to bed in 10 PM', correct: 'I go to bed at 10 PM' }
    ],
    
    // تکلیف خانه
    homeworkTask: 'Write a paragraph about your weekend routine. Use at least 5 time sequencers and 3 new vocabulary words from this lesson. Minimum 150 words.',
    
    // منابع
    resources: [
      { title: 'Present Simple Tense Guide', url: 'https://www.englishclub.com/grammar/present-simple.htm' },
      { title: 'Time Sequencers in English', url: 'https://www.englishgrammar.org/time-sequencers/' }
    ],
    
    // hints
    hints: [
      'Start with a topic sentence that introduces your daily routine',
      'Use time sequencers like "First", "Then", "After that", "Finally"',
      'Write in present simple tense (I wake up, I eat, I go)',
      'Include specific times (at 7 AM, at 12 PM)',
      'End with a concluding sentence'
    ],
    
    difficulty: 'medium',
    focus: 'daily routines and time sequencers',
    listeningContent: '',
    audioUrl: '',
    vocabulary: [],
    keyPoints: ['present simple tense', 'time sequencers', 'daily activities vocabulary']
  }
]);

  const [grammarLessons, setGrammarLessons] = useState([
    {
      id: 1,
      title: "Present Simple Tense",
      slug: "present-simple-tense",
      description: "Learn how to use present simple tense for daily routines and facts",
      level: "A1",
      order: 0,
      estimatedDuration: 20,
      isActive: true,
      sections: [
        {
          id: "1",
          type: "explanation",
          order: 0,
          content: "## Present Simple Tense\n\nWe use the present simple tense to talk about:\n- Daily routines and habits\n- Permanent situations\n- Facts and general truths\n- Scheduled events"
        },
        {
          id: "2",
          type: "formula",
          order: 1,
          content: {
            positive: "Subject + Verb (base form) + ...",
            negative: "Subject + do/does + not + Verb (base form) + ...",
            question: "Do/Does + Subject + Verb (base form) + ...?"
          }
        },
        {
          id: "3",
          type: "examples",
          order: 2,
          content: {
            items: [
              {
                sentence: "I work in an office.",
                translation: "من در یک دفتر کار می‌کنم."
              },
              {
                sentence: "She doesn't like coffee.",
                translation: "او قهوه دوست ندارد."
              },
              {
                sentence: "Do you speak English?",
                translation: "آیا شما انگلیسی صحبت می‌کنید؟"
              }
            ]
          }
        },
        {
          id: "4",
          type: "exercise",
          order: 3,
          content: {
            type: "fill_blank",
            question: "Complete the sentence: She [] to school every day.",
            correctAnswer: "goes",
            options: ["go", "goes", "going", "went"],
            explanation: "با فاعل سوم شخص مفرد (she) از goes استفاده می‌کنیم."
          }
        }
      ]
    }
  ]);
  const [readingLessons, setReadingLessons] = useState([
    {
      id: 1,
      title: "Daily Routine",
      slug: "daily-routine",
      content: "Every morning, I wake up at 7 o'clock. First, I brush my teeth and take a shower. Then I get dressed and have breakfast. I usually eat cereal with milk and drink a cup of coffee. After breakfast, I go to work or school.\n\nIn the afternoon, I have lunch with my colleagues or friends. Sometimes we go to a restaurant near our office. After work, I like to go to the gym or for a walk in the park. Exercise helps me feel relaxed and healthy.\n\nIn the evening, I cook dinner at home. I enjoy trying new recipes from different countries. After dinner, I watch TV, read a book, or study English. I go to bed around 11 o'clock to get enough rest for the next day.",
      translation: "هر صبح، من ساعت 7 بیدار می‌شوم. اول دندان‌هایم را مسواک می‌زنم و دوش می‌گیرم. سپس لباس می‌پوشم و صبحانه می‌خورم. معمولاً غلات با شیر می‌خورم و یک فنجان قهوه می‌نوشم. بعد از صبحانه، به سر کار یا مدرسه می‌روم.\n\nدر بعدازظهر، با همکاران یا دوستانم ناهار می‌خورم. بعضی وقت‌ها به رستورانی نزدیک دفترمان می‌رویم. بعد از کار، دوست دارم به باشگاه ورزشی بروم یا در پارک پیاده‌روی کنم. ورزش به من کمک می‌کند احساس آرامش و سلامتی کنم.\n\nدر عصر، شام را در خانه درست می‌کنم. از امتحان کردن دستورهای غذایی جدید از کشورهای مختلف لذت می‌برم. بعد از شام، تلویزیون تماشا می‌کنم، کتاب می‌خوانم یا انگلیسی مطالعه می‌کنم. حدود ساعت 11 به رختخواب می‌روم تا برای روز بعد استراحت کافی داشته باشم.",
      level: "A2",
      category: "Daily Life",
      estimatedReadTime: 5,
      wordCount: 185,
      tags: ["daily routine", "present simple", "habits"],
      audioUrl: "",
      vocabulary: [
        {
          word: "wake up",
          meaning: "بیدار شدن",
          pronunciation: "/weɪk ʌp/",
          example: "I wake up early every day."
        },
        {
          word: "brush teeth",
          meaning: "مسواک زدن",
          pronunciation: "/brʌʃ tiːθ/",
          example: "You should brush your teeth twice a day."
        }
      ],
      questions: [
        {
          id: "1",
          type: "multiple-choice",
          question: "What time does the person wake up?",
          options: ["6 o'clock", "7 o'clock", "8 o'clock", "9 o'clock"],
          correctAnswer: 1,
          explanation: "The text says 'I wake up at 7 o'clock' in the first sentence.",
          points: 1
        },
        {
          id: "2",
          type: "true-false",
          question: "The person usually eats eggs for breakfast.",
          options: ["True", "False"],
          correctAnswer: 1,
          explanation: "The text says 'I usually eat cereal with milk' for breakfast, not eggs.",
          points: 1
        }
      ]
    }
  ]);

  const [listeningLessons, setListeningLessons] = useState([
    {
      id: 1,
      title: "Daily Routine Listening",
      description: "Listen to a conversation about daily routines and answer questions",
      level: "intermediate",
      duration: 180,
      transcript: "I wake up at 7 AM every day. First, I brush my teeth and take a shower. Then I have breakfast with my family. After breakfast, I go to school by bus. I study English and mathematics at school.",
      audioUrl: "",
      audioFile: null,
      audioFileName: "",
      vocabulary: [
        { word: "wake up", meaning: "بیدار شدن", pronunciation: "/weɪk ʌp/", example: "I wake up early every day." },
        { word: "brush teeth", meaning: "مسواک زدن", pronunciation: "/brʌʃ tiːθ/", example: "You should brush your teeth twice a day." }
      ],
      questions: [
        {
          id: "1",
          text: "What time does the person wake up?",
          type: "multiple-choice",
          options: ["6 o'clock", "7 o'clock", "8 o'clock", "9 o'clock"],
          correctAnswer: "7 o'clock"
        },
        {
          id: "2",
          text: "The person usually eats eggs for breakfast.",
          type: "true-false",
          options: ["True", "False"],
          correctAnswer: "False"
        }
      ]
    }
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('basic');
  const [serverStatus, setServerStatus] = useState('unknown');
  const [processingPlaylist, setProcessingPlaylist] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  
  const fileInputRef = useRef(null);

  // Test server connection
  const testServerConnection = async () => {
    try {
      setServerStatus('testing');
      console.log('🟡 Testing server connection...');
      
      const response = await fetch(`${BASE_URL}/api/courses/test-cors`);
      const data = await response.json();
      
      console.log('✅ Server test response:', data);
      setServerStatus('connected');
      return true;
    } catch (error) {
      console.error('❌ Server test failed:', error);
      setServerStatus('disconnected');
      return false;
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleArrayChange = (field, index, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item)
    }));
  };

  const addArrayField = (field) => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], '']
    }));
  };

  const removeArrayField = (field, index) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  // Section Management
  const handleSectionFiles = (sectionIndex, fileType, fileList) => {
    const newFiles = Array.from(fileList);
    
    console.log(`📁 Adding ${newFiles.length} files to section ${sectionIndex}, type: ${fileType}`, newFiles);

    setSections(prev => prev.map((section, index) => 
      index === sectionIndex 
        ? { 
            ...section, 
            [fileType]: [...(section[fileType] || []), ...newFiles],
            speakingTopics: section.speakingTopics || [],
            writingExercises: section.writingExercises || [],
            grammarLessons: section.grammarLessons || [],
            readingLessons: section.readingLessons || [],
            listeningLessons: section.listeningLessons || []
          } 
        : section
    ));
  };

  const addSection = () => {
    setSections(prev => [
      ...prev,
      {
        title: '',
        description: '',
        sectionType: 'grammar',
        order: prev.length,
        videos: [],
        audios: [],
        pdfs: [],
        slides: [],
        vocabularies: [],
        speakingTopics: [],
        writingExercises: [],
        grammarLessons: [],
        readingLessons: [],
        listeningLessons: []
      }
    ]);
  };

  const removeSection = (index) => {
    setSections(prev => prev.filter((_, i) => i !== index));
  };

  const updateSection = (sectionIndex, field, value) => {
    setSections(prev => prev.map((section, index) => 
      index === sectionIndex ? { ...section, [field]: value } : section
    ));
  };

  const removeSectionFile = (sectionIndex, fileType, fileIndex) => {
    setSections(prev => prev.map((section, index) => 
      index === sectionIndex 
        ? { 
            ...section, 
            [fileType]: section[fileType].filter((_, i) => i !== fileIndex)
          } 
        : section
    ));
  };

  // YouTube URLs Management
  const handleYoutubeUrlChange = (index, value) => {
    const newUrls = [...youtubeUrls];
    newUrls[index] = value;
    setYoutubeUrls(newUrls);
  };

  const addYoutubeUrl = () => {
    setYoutubeUrls([...youtubeUrls, '']);
  };

  const removeYoutubeUrl = (index) => {
    setYoutubeUrls(youtubeUrls.filter((_, i) => i !== index));
  };

  // YouTube Playlist Management
  const handlePlaylistUrlChange = (index, value) => {
    const newPlaylists = [...youtubePlaylists];
    newPlaylists[index] = value;
    setYoutubePlaylists(newPlaylists);
  };

  const addPlaylistUrl = () => {
    setYoutubePlaylists([...youtubePlaylists, '']);
  };

  const removePlaylistUrl = (index) => {
    setYoutubePlaylists(youtubePlaylists.filter((_, i) => i !== index));
    setPlaylistVideos(prev => {
      const newPlaylistVideos = { ...prev };
      delete newPlaylistVideos[index];
      return newPlaylistVideos;
    });
  };

  // Process YouTube Playlist
  const processPlaylist = async (playlistUrl, index) => {
    if (!playlistUrl.trim()) return;
    
    setProcessingPlaylist(true);
    try {
      console.log('🟡 Processing playlist:', playlistUrl);
      
      const response = await fetch(`${BASE_URL}/api/youtube/process-playlist`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ playlistUrl: playlistUrl.trim() })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.success) {
        setPlaylistVideos(prev => ({
          ...prev,
          [index]: data.videos
        }));
        setSuccessMessage(`✅ Processed playlist with ${data.videos.length} videos`);
        console.log(`✅ Processed playlist with ${data.videos.length} videos`);
      } else {
        throw new Error(data.message || 'Failed to process playlist');
      }
    } catch (error) {
      console.error('❌ Playlist processing error:', error);
      setError(`Failed to process playlist: ${error.message}`);
    } finally {
      setProcessingPlaylist(false);
    }
  };

  // Vocabulary Manager Integration
  const handleVocabularyUpdate = (newVocabulary) => {
    setVocabulary(newVocabulary);
    setSuccessMessage(`✅ ${newVocabulary.length} vocabulary words added to course`);
  };

  // ============ LISTENING LESSONS MANAGEMENT ============
  
  // Add new listening lesson
  const addListeningLesson = () => {
  const newLesson = {
    id: listeningLessons.length + 1,
    title: '',
    description: '',
    level: 'intermediate',
    duration: 180,
    transcript: '',
    audioUrl: '',
    audioFile: null,  // ← مهم: برای ذخیره فایل
    audioFileName: '',  // ← مهم: برای نمایش نام فایل
    vocabulary: [],
    questions: []
  };
  setListeningLessons([...listeningLessons, newLesson]);
};


  // Remove listening lesson
  const removeListeningLesson = (index) => {
    setListeningLessons(listeningLessons.filter((_, i) => i !== index));
  };

  // Update listening lesson

  const updateListeningLesson = (index, field, value) => {
  const updatedLessons = listeningLessons.map((lesson, i) => 
    i === index ? { ...lesson, [field]: value } : lesson
  );
  setListeningLessons(updatedLessons);
};


  // Add vocabulary to listening lesson
  const addVocabularyToListeningLesson = (lessonIndex) => {
    const updatedLessons = listeningLessons.map((lesson, i) => 
      i === lessonIndex 
        ? { 
            ...lesson, 
            vocabulary: [...lesson.vocabulary, { word: '', meaning: '', pronunciation: '', example: '' }]
          }
        : lesson
    );
    setListeningLessons(updatedLessons);
  };

  // Update vocabulary in listening lesson
  const updateVocabularyInListeningLesson = (lessonIndex, vocabIndex, field, value) => {
    const updatedLessons = listeningLessons.map((lesson, i) => {
      if (i === lessonIndex) {
        const updatedVocabulary = lesson.vocabulary.map((vocab, j) => 
          j === vocabIndex ? { ...vocab, [field]: value } : vocab
        );
        return { ...lesson, vocabulary: updatedVocabulary };
      }
      return lesson;
    });
    setListeningLessons(updatedLessons);
  };

  // Remove vocabulary from listening lesson
  const removeVocabularyFromListeningLesson = (lessonIndex, vocabIndex) => {
    const updatedLessons = listeningLessons.map((lesson, i) => 
      i === lessonIndex 
        ? {
            ...lesson,
            vocabulary: lesson.vocabulary.filter((_, j) => j !== vocabIndex)
          }
        : lesson
    );
    setListeningLessons(updatedLessons);
  };

  // Add question to listening lesson
  const addQuestionToListeningLesson = (lessonIndex, questionType) => {
    const newQuestion = {
      id: Date.now().toString(),
      text: '',
      type: questionType,
      options: questionType === 'multiple-choice' ? ['', '', '', ''] : ['True', 'False'],
      correctAnswer: ''
    };

    const updatedLessons = listeningLessons.map((lesson, i) => 
      i === lessonIndex 
        ? { ...lesson, questions: [...lesson.questions, newQuestion] }
        : lesson
    );
    setListeningLessons(updatedLessons);
  };

  // Update question in listening lesson
  const updateQuestionInListeningLesson = (lessonIndex, questionIndex, field, value) => {
    const updatedLessons = listeningLessons.map((lesson, i) => {
      if (i === lessonIndex) {
        const updatedQuestions = lesson.questions.map((q, j) => 
          j === questionIndex ? { ...q, [field]: value } : q
        );
        return { ...lesson, questions: updatedQuestions };
      }
      return lesson;
    });
    setListeningLessons(updatedLessons);
  };

  // Remove question from listening lesson
  const removeQuestionFromListeningLesson = (lessonIndex, questionIndex) => {
    const updatedLessons = listeningLessons.map((lesson, i) => 
      i === lessonIndex 
        ? {
            ...lesson,
            questions: lesson.questions.filter((_, j) => j !== questionIndex)
          }
        : lesson
    );
    setListeningLessons(updatedLessons);
  };

  // Handle audio file upload for listening lesson

const handleListeningAudioUpload = (lessonIndex, file) => {
  if (!file) {
    console.error('No file provided');
    return;
  }
  
  if (file.type.startsWith('audio/')) {
    console.log(`📁 Uploading audio for lesson ${lessonIndex}:`, file.name, file.size, file.type);
    
    // ایجاد URL موقت برای preview
    const tempUrl = URL.createObjectURL(file);
    
    const updatedLessons = [...listeningLessons];
    updatedLessons[lessonIndex] = {
      ...updatedLessons[lessonIndex],
      audioFile: file,
      audioFileName: file.name,
      audioUrl: tempUrl  // URL موقت برای preview
    };
    setListeningLessons(updatedLessons);
    
    console.log(`✅ Audio file stored for lesson ${lessonIndex}:`, file.name);
  } else {
    console.error('❌ Invalid file type. Please upload an audio file.');
    alert('Please upload a valid audio file (MP3, WAV, etc.)');
  }
};
  

  const removeFile = (fileType, index) => {
    setFiles(prev => ({
      ...prev,
      [fileType]: prev[fileType].filter((_, i) => i !== index)
    }));
  };

  const handleCoverImageUpload = (file) => {
    if (file.size > 50 * 1024 * 1024) {
      setError(`❌ Cover image too large: ${file.name}. Maximum file size is 50MB.`);
      return;
    }
    
    setFiles(prev => ({
      ...prev,
      coverImage: file
    }));
    setError('');
  };

  // YouTube Manager Integration
  const handleYouTubeVideosAdded = (videos) => {
    setYoutubeVideos(videos);
    setSuccessMessage(`✅ ${videos.length} YouTube videos added to course`);
  };

  // Speaking Topics Management
  const addSpeakingTopic = () => {
    const newTopic = {
      id: speakingTopics.length + 1,
      title: '',
      question: '',
      duration: 120,
      level: 'beginner',
      prompt: '',
      vocabulary: [],
      tips: []
    };
    setSpeakingTopics([...speakingTopics, newTopic]);
  };

  const updateSpeakingTopic = (index, field, value) => {
    const updatedTopics = speakingTopics.map((topic, i) => 
      i === index ? { ...topic, [field]: value } : topic
    );
    setSpeakingTopics(updatedTopics);
  };

  const removeSpeakingTopic = (index) => {
    setSpeakingTopics(speakingTopics.filter((_, i) => i !== index));
  };

  const addVocabularyToTopic = (topicIndex) => {
    const updatedTopics = speakingTopics.map((topic, i) => 
      i === topicIndex 
        ? { ...topic, vocabulary: [...topic.vocabulary, ''] }
        : topic
    );
    setSpeakingTopics(updatedTopics);
  };

  const updateVocabularyInTopic = (topicIndex, vocabIndex, value) => {
    const updatedTopics = speakingTopics.map((topic, i) => 
      i === topicIndex 
        ? { 
            ...topic, 
            vocabulary: topic.vocabulary.map((vocab, j) => 
              j === vocabIndex ? value : vocab
            )
          }
        : topic
    );
    setSpeakingTopics(updatedTopics);
  };

  const removeVocabularyFromTopic = (topicIndex, vocabIndex) => {
    const updatedTopics = speakingTopics.map((topic, i) => 
      i === topicIndex 
        ? { 
            ...topic, 
            vocabulary: topic.vocabulary.filter((_, j) => j !== vocabIndex)
          }
        : topic
    );
    setSpeakingTopics(updatedTopics);
  };

  const addTipToTopic = (topicIndex) => {
    const updatedTopics = speakingTopics.map((topic, i) => 
      i === topicIndex 
        ? { ...topic, tips: [...topic.tips, ''] }
        : topic
    );
    setSpeakingTopics(updatedTopics);
  };

  const updateTipInTopic = (topicIndex, tipIndex, value) => {
    const updatedTopics = speakingTopics.map((topic, i) => 
      i === topicIndex 
        ? { 
            ...topic, 
            tips: topic.tips.map((tip, j) => 
              j === tipIndex ? value : tip
            )
          }
        : topic
    );
    setSpeakingTopics(updatedTopics);
  };

  const removeTipFromTopic = (topicIndex, tipIndex) => {
    const updatedTopics = speakingTopics.map((topic, i) => 
      i === topicIndex 
        ? { 
            ...topic, 
            tips: topic.tips.filter((_, j) => j !== tipIndex)
          }
        : topic
    );
    setSpeakingTopics(updatedTopics);
  };



  // Writing Exercises Management
const addWritingExercise = () => {
  const newExercise = {
    id: writingExercises.length + 1,
    // بخش اجباری
    title: '',
    prompt: '',
    wordLimit: 200,
    
    // بخش آموزشی
    learningObjective: '',
    warmUpQuestion: '',
    textType: 'Essay',
    level: 'B1',
    duration: 30,
    
    // بخش مدل و مثال
    modelText: '',
    modelAnalysis: '',
    teacherModelAnswer: '',
    usefulVocabulary: [],
    structureTemplate: '',
    controlledPractice: '',
    selfChecklist: [],
    commonMistakes: [],
    homeworkTask: '',
    resources: [],
    hints: [],
    difficulty: 'medium',
    duration: 30,
    focus: '',
    listeningContent: '',
    audioUrl: '',
    vocabulary: [],
    keyPoints: []
  };
  setWritingExercises([...writingExercises, newExercise]);
};
  // Writing Exercises Management
  // const addWritingExercise = () => {
  //   const newExercise = {
  //     id: writingExercises.length + 1,
  //     title: '',
  //     prompt: '',
  //     wordLimit: 200,
  //     hints: [],
  //     difficulty: 'medium',
  //     duration: 30,
  //     focus: '',
  //     listeningContent: '',
  //     audioUrl: '',
  //     vocabulary: [],
  //     keyPoints: []
  //   };
  //   setWritingExercises([...writingExercises, newExercise]);
  // };



  const updateWritingExercise = (index, field, value) => {
  const updatedExercises = writingExercises.map((exercise, i) => 
    i === index ? { ...exercise, [field]: value } : exercise
  );
  setWritingExercises(updatedExercises);

};



// Useful Vocabulary functions
const addVocabularyToWritingExercise = (exerciseIndex) => {
  const updatedExercises = writingExercises.map((exercise, i) => 
    i === exerciseIndex 
      ? { 
          ...exercise, 
          usefulVocabulary: [...exercise.usefulVocabulary, { phrase: '', category: '', meaning: '' }]
        }
      : exercise
  );
  setWritingExercises(updatedExercises);
};

const updateVocabularyInWritingExercise = (exerciseIndex, vocabIndex, field, value) => {
  const updatedExercises = writingExercises.map((exercise, i) => {
    if (i === exerciseIndex) {
      const updatedVocabulary = exercise.usefulVocabulary.map((vocab, j) => 
        j === vocabIndex ? { ...vocab, [field]: value } : vocab
      );
      return { ...exercise, usefulVocabulary: updatedVocabulary };
    }
    return exercise;
  });
  setWritingExercises(updatedExercises);
};

const removeVocabularyFromWritingExercise = (exerciseIndex, vocabIndex) => {
  const updatedExercises = writingExercises.map((exercise, i) => 
    i === exerciseIndex 
      ? {
          ...exercise,
          usefulVocabulary: exercise.usefulVocabulary.filter((_, j) => j !== vocabIndex)
        }
      : exercise
  );
  setWritingExercises(updatedExercises);
};

// Self Checklist functions
const addChecklistToWritingExercise = (exerciseIndex) => {
  const updatedExercises = writingExercises.map((exercise, i) => 
    i === exerciseIndex 
      ? { ...exercise, selfChecklist: [...exercise.selfChecklist, ''] }
      : exercise
  );
  setWritingExercises(updatedExercises);
};

const updateChecklistInWritingExercise = (exerciseIndex, checklistIndex, value) => {
  const updatedExercises = writingExercises.map((exercise, i) => {
    if (i === exerciseIndex) {
      const updatedChecklist = exercise.selfChecklist.map((item, j) => 
        j === checklistIndex ? value : item
      );
      return { ...exercise, selfChecklist: updatedChecklist };
    }
    return exercise;
  });
  setWritingExercises(updatedExercises);
};

const removeChecklistFromWritingExercise = (exerciseIndex, checklistIndex) => {
  const updatedExercises = writingExercises.map((exercise, i) => 
    i === exerciseIndex 
      ? {
          ...exercise,
          selfChecklist: exercise.selfChecklist.filter((_, j) => j !== checklistIndex)
        }
      : exercise
  );
  setWritingExercises(updatedExercises);
};

// Common Mistakes functions
const addMistakeToWritingExercise = (exerciseIndex) => {
  const updatedExercises = writingExercises.map((exercise, i) => 
    i === exerciseIndex 
      ? { ...exercise, commonMistakes: [...exercise.commonMistakes, { wrong: '', correct: '' }] }
      : exercise
  );
  setWritingExercises(updatedExercises);
};

const updateMistakeInWritingExercise = (exerciseIndex, mistakeIndex, field, value) => {
  const updatedExercises = writingExercises.map((exercise, i) => {
    if (i === exerciseIndex) {
      const updatedMistakes = exercise.commonMistakes.map((mistake, j) => 
        j === mistakeIndex ? { ...mistake, [field]: value } : mistake
      );
      return { ...exercise, commonMistakes: updatedMistakes };
    }
    return exercise;
  });
  setWritingExercises(updatedExercises);
};

const removeMistakeFromWritingExercise = (exerciseIndex, mistakeIndex) => {
  const updatedExercises = writingExercises.map((exercise, i) => 
    i === exerciseIndex 
      ? {
          ...exercise,
          commonMistakes: exercise.commonMistakes.filter((_, j) => j !== mistakeIndex)
        }
      : exercise
  );
  setWritingExercises(updatedExercises);
};

// Resources functions
const addResourceToWritingExercise = (exerciseIndex) => {
  const updatedExercises = writingExercises.map((exercise, i) => 
    i === exerciseIndex 
      ? { ...exercise, resources: [...exercise.resources, { title: '', url: '' }] }
      : exercise
  );
  setWritingExercises(updatedExercises);
};

const updateResourceInWritingExercise = (exerciseIndex, resourceIndex, field, value) => {
  const updatedExercises = writingExercises.map((exercise, i) => {
    if (i === exerciseIndex) {
      const updatedResources = exercise.resources.map((resource, j) => 
        j === resourceIndex ? { ...resource, [field]: value } : resource
      );
      return { ...exercise, resources: updatedResources };
    }
    return exercise;
  });
  setWritingExercises(updatedExercises);
};

const removeResourceFromWritingExercise = (exerciseIndex, resourceIndex) => {
  const updatedExercises = writingExercises.map((exercise, i) => 
    i === exerciseIndex 
      ? {
          ...exercise,
          resources: exercise.resources.filter((_, j) => j !== resourceIndex)
        }
      : exercise
  );
  setWritingExercises(updatedExercises);
};

  const removeWritingExercise = (index) => {
    setWritingExercises(writingExercises.filter((_, i) => i !== index));
  };

  const addHintToExercise = (exerciseIndex) => {
    const updatedExercises = writingExercises.map((exercise, i) => 
      i === exerciseIndex 
        ? { ...exercise, hints: [...exercise.hints, ''] }
        : exercise
    );
    setWritingExercises(updatedExercises);
  };

  const updateHintInExercise = (exerciseIndex, hintIndex, value) => {
    const updatedExercises = writingExercises.map((exercise, i) => 
      i === exerciseIndex 
        ? { 
            ...exercise, 
            hints: exercise.hints.map((hint, j) => 
              j === hintIndex ? value : hint
            )
          }
        : exercise
    );
    setWritingExercises(updatedExercises);
  };

  const removeHintFromExercise = (exerciseIndex, hintIndex) => {
    const updatedExercises = writingExercises.map((exercise, i) => 
      i === exerciseIndex 
        ? { 
            ...exercise, 
            hints: exercise.hints.filter((_, j) => j !== hintIndex)
          }
        : exercise
    );
    setWritingExercises(updatedExercises);
  };

  // Grammar Lessons Management
  const addGrammarLesson = () => {
    const newLesson = {
      id: grammarLessons.length + 1,
      title: '',
      slug: '',
      description: '',
      level: 'A1',
      order: grammarLessons.length,
      estimatedDuration: 15,
      isActive: true,
      sections: []
    };
    setGrammarLessons([...grammarLessons, newLesson]);
  };

  const updateGrammarLesson = (index, field, value) => {
    const updatedLessons = grammarLessons.map((lesson, i) => 
      i === index ? { ...lesson, [field]: value } : lesson
    );
    setGrammarLessons(updatedLessons);
  };

  const removeGrammarLesson = (index) => {
    setGrammarLessons(grammarLessons.filter((_, i) => i !== index));
  };

  const addSectionToGrammarLesson = (lessonIndex, sectionType) => {
    const updatedLessons = grammarLessons.map((lesson, i) => {
      if (i === lessonIndex) {
        const sectionId = Date.now() + Math.random();
        const newSection = {
          id: sectionId.toString(),
          type: sectionType,
          order: lesson.sections.length,
          content: getDefaultGrammarSectionContent(sectionType)
        };
        return {
          ...lesson,
          sections: [...lesson.sections, newSection]
        };
      }
      return lesson;
    });
    setGrammarLessons(updatedLessons);
  };

  const removeSectionFromGrammarLesson = (lessonIndex, sectionIndex) => {
    const updatedLessons = grammarLessons.map((lesson, i) => 
      i === lessonIndex 
        ? {
            ...lesson,
            sections: lesson.sections.filter((_, j) => j !== sectionIndex)
          }
        : lesson
    );
    setGrammarLessons(updatedLessons);
  };

  const updateGrammarSectionContent = (lessonIndex, sectionIndex, content) => {
    const updatedLessons = grammarLessons.map((lesson, i) => {
      if (i === lessonIndex) {
        const updatedSections = lesson.sections.map((section, j) => 
          j === sectionIndex ? { ...section, content } : section
        );
        return { ...lesson, sections: updatedSections };
      }
      return lesson;
    });
    setGrammarLessons(updatedLessons);
  };

  const getDefaultGrammarSectionContent = (sectionType) => {
    switch (sectionType) {
      case 'explanation':
        return "## توضیحات جدید\nمتن توضیحات را اینجا وارد کنید...";
      case 'formula':
        return {
          positive: 'Subject + Verb + ...',
          negative: 'Subject + do/does + not + Verb + ...',
          question: 'Do/Does + Subject + Verb + ...?'
        };
      case 'examples':
        return {
          items: [
            { sentence: '', translation: '' }
          ]
        };
      case 'exercise':
        return {
          type: 'fill_blank',
          question: '',
          correctAnswer: '',
          options: ['', '', '', ''],
          explanation: ''
        };
      case 'matching':
        return {
          question: '',
          leftColumn: ['', ''],
          rightColumn: ['', '']
        };
      case 'reordering':
        return {
          question: '',
          words: ['', '', '']
        };
      default:
        return '';
    }
  };

  // Reading Lessons Management
  const addReadingLesson = () => {
    const newLesson = {
      id: readingLessons.length + 1,
      title: '',
      slug: '',
      content: '',
      translation: '',
      level: 'A2',
      category: '',
      estimatedReadTime: 10,
      wordCount: 0,
      tags: [],
      audioUrl: '',
      vocabulary: [],
      questions: [],
      order: readingLessons.length
    };
    setReadingLessons([...readingLessons, newLesson]);
  };

  const updateReadingLesson = (index, field, value) => {
    const updatedLessons = readingLessons.map((lesson, i) => 
      i === index ? { ...lesson, [field]: value } : lesson
    );
    setReadingLessons(updatedLessons);
  };

  const removeReadingLesson = (index) => {
    setReadingLessons(readingLessons.filter((_, i) => i !== index));
  };

  const addVocabularyToReadingLesson = (lessonIndex) => {
    const updatedLessons = readingLessons.map((lesson, i) => 
      i === lessonIndex 
        ? { 
            ...lesson, 
            vocabulary: [...lesson.vocabulary, { word: '', meaning: '', pronunciation: '', example: '' }]
          }
        : lesson
    );
    setReadingLessons(updatedLessons);
  };

  const updateVocabularyInReadingLesson = (lessonIndex, vocabIndex, field, value) => {
    const updatedLessons = readingLessons.map((lesson, i) => {
      if (i === lessonIndex) {
        const updatedVocabulary = lesson.vocabulary.map((vocab, j) => 
          j === vocabIndex ? { ...vocab, [field]: value } : vocab
        );
        return { ...lesson, vocabulary: updatedVocabulary };
      }
      return lesson;
    });
    setReadingLessons(updatedLessons);
  };

  const removeVocabularyFromReadingLesson = (lessonIndex, vocabIndex) => {
    const updatedLessons = readingLessons.map((lesson, i) => 
      i === lessonIndex 
        ? {
            ...lesson,
            vocabulary: lesson.vocabulary.filter((_, j) => j !== vocabIndex)
          }
        : lesson
    );
    setReadingLessons(updatedLessons);
  };

  const addQuestionToReadingLesson = (lessonIndex, questionType) => {
    const newQuestion = {
      id: Date.now().toString(),
      type: questionType,
      question: '',
      options: questionType === 'multiple-choice' ? ['', '', '', ''] : ['True', 'False'],
      correctAnswer: questionType === 'multiple-choice' ? 0 : 0,
      explanation: '',
      points: 1
    };

    const updatedLessons = readingLessons.map((lesson, i) => 
      i === lessonIndex 
        ? { ...lesson, questions: [...lesson.questions, newQuestion] }
        : lesson
    );
    setReadingLessons(updatedLessons);
  };

  const updateQuestionInReadingLesson = (lessonIndex, questionIndex, field, value) => {
    const updatedLessons = readingLessons.map((lesson, i) => {
      if (i === lessonIndex) {
        const updatedQuestions = lesson.questions.map((q, j) => 
          j === questionIndex ? { ...q, [field]: value } : q
        );
        return { ...lesson, questions: updatedQuestions };
      }
      return lesson;
    });
    setReadingLessons(updatedLessons);
  };

  const removeQuestionFromReadingLesson = (lessonIndex, questionIndex) => {
    const updatedLessons = readingLessons.map((lesson, i) => 
      i === lessonIndex 
        ? {
            ...lesson,
            questions: lesson.questions.filter((_, j) => j !== questionIndex)
          }
        : lesson
    );
    setReadingLessons(updatedLessons);
  };

  // Prepare sections for submit
  const prepareSectionsForSubmit = (sections, speakingTopics, writingExercises, grammarLessons, readingLessons, listeningLessons) => {
    console.log("🔄 Preparing sections with ALL content types");
    console.log("📖 Reading lessons to include:", readingLessons);
    console.log("🎧 Listening lessons to include:", listeningLessons);

    const sectionsWithContent = sections.map((section, sectionIndex) => {
      // فیلتر کردن فایل‌های معتبر
      let validVideos = section.videos && Array.isArray(section.videos) 
        ? section.videos.filter(file => file && file.name && file instanceof File)
        : [];

      let validAudios = section.audios && Array.isArray(section.audios)
        ? section.audios.filter(file => file && file.name && file instanceof File)
        : [];

      let validPdfs = section.pdfs && Array.isArray(section.pdfs)
        ? section.pdfs.filter(file => file && file.name && file instanceof File)
        : [];

      let validSlides = section.slides && Array.isArray(section.slides)
        ? section.slides.filter(file => file && file.name && file instanceof File)
        : [];

      // ========== تبدیل فایل‌های ویدیو به فرمت مورد نیاز مدل ==========
      validVideos = validVideos.map((file, idx) => ({
        title: file.name || `Video ${idx + 1}`,
        videoUrl: '',
        fileSize: file.size ? `${(file.size / (1024 * 1024)).toFixed(2)} MB` : 'Unknown',
        order: idx,
        duration: '',
        isPreview: false
      }));

      // ========== تبدیل فایل‌های صوتی به فرمت مورد نیاز مدل ==========
      validAudios = validAudios.map((file, idx) => ({
        title: file.name || `Audio ${idx + 1}`,
        audioUrl: '',
        fileSize: file.size ? `${(file.size / (1024 * 1024)).toFixed(2)} MB` : 'Unknown',
        order: idx,
        duration: ''
      }));

      // ========== تبدیل فایل‌های PDF به فرمت مورد نیاز مدل ==========
      validPdfs = validPdfs.map((file, idx) => ({
        title: file.name || `PDF ${idx + 1}`,
        pdfUrl: '',
        fileSize: file.size ? `${(file.size / (1024 * 1024)).toFixed(2)} MB` : 'Unknown',
        order: idx,
        pageCount: 0
      }));

      // ========== تبدیل فایل‌های اسلاید به فرمت مورد نیاز مدل ==========
      validSlides = validSlides.map((file, idx) => ({
        title: file.name || `Slide ${idx + 1}`,
        slideUrl: '',
        fileSize: file.size ? `${(file.size / (1024 * 1024)).toFixed(2)} MB` : 'Unknown',
        order: idx,
        slideCount: 0
      }));

      // ========== ادامه کد قبلی برای Speaking Topics ==========
      let sectionSpeakingTopics = [];
      if (sectionIndex === 0 && speakingTopics && speakingTopics.length > 0) {
        sectionSpeakingTopics = speakingTopics.filter(topic => topic && topic.title && topic.title.trim() !== '')
          .map((topic, topicIndex) => ({
            title: topic.title || `Speaking Topic ${topicIndex + 1}`,
            question: topic.question || 'No question provided',
            duration: topic.duration || 120,
            prompt: topic.prompt || '',
            vocabulary: Array.isArray(topic.vocabulary) ? topic.vocabulary : [],
            tips: Array.isArray(topic.tips) ? topic.tips : [],
            level: topic.level || 'beginner',
            order: topicIndex
          }));
      }
      
      if (section.speakingTopics && Array.isArray(section.speakingTopics) && section.speakingTopics.length > 0) {
        const sectionSpecificTopics = section.speakingTopics.filter(topic => topic && topic.title && topic.title.trim() !== '')
          .map((topic, topicIndex) => ({
            title: topic.title || `Speaking Topic ${topicIndex + 1}`,
            question: topic.question || 'No question provided',
            duration: topic.duration || 120,
            prompt: topic.prompt || '',
            vocabulary: Array.isArray(topic.vocabulary) ? topic.vocabulary : [],
            tips: Array.isArray(topic.tips) ? topic.tips : [],
            level: topic.level || 'beginner',
            order: sectionSpeakingTopics.length + topicIndex
          }));
        sectionSpeakingTopics = [...sectionSpeakingTopics, ...sectionSpecificTopics];
      }

// ========== WRITING EXERCISES - نسخه کامل و صحیح ==========
let sectionWritingExercises = [];

// بررسی writingExercises از state
console.log('📝 [prepareSectionsForSubmit] writingExercises from state:', writingExercises);
console.log('📝 [prepareSectionsForSubmit] writingExercises length:', writingExercises?.length);

// اضافه کردن writingExercises از state اصلی
if (writingExercises && writingExercises.length > 0) {
  console.log('📝 Processing writing exercises for submission:', writingExercises.length);
  
  sectionWritingExercises = writingExercises
    .filter(exercise => exercise && exercise.title && exercise.title.trim() !== '')
    .map((exercise, exerciseIndex) => {
      console.log(`📝 Exercise ${exerciseIndex} - Title: "${exercise.title}"`);
      
      // ایجاد شیء با تمام فیلدها (هم اصلی و هم جدید)
      const mappedExercise = {
        // ========== فیلدهای اصلی (required) ==========
        title: exercise.title || `Writing Exercise ${exerciseIndex + 1}`,
        prompt: exercise.prompt || 'No prompt provided',
        wordLimit: exercise.wordLimit || 200,
        hints: Array.isArray(exercise.hints) ? exercise.hints : [],
        difficulty: exercise.difficulty || 'medium',
        duration: exercise.duration || 30,
        focus: exercise.focus || '',
        listeningContent: exercise.listeningContent || '',
        audioUrl: exercise.audioUrl || '',
        vocabulary: Array.isArray(exercise.vocabulary) ? exercise.vocabulary : [],
        keyPoints: Array.isArray(exercise.keyPoints) ? exercise.keyPoints : [],
        order: exerciseIndex,
        sectionTitle: exercise.sectionTitle || '',
        sectionIndex: sectionIndex,
        isActive: true,
        
        // ========== فیلدهای آموزشی جدید (مهم) ==========
        // بخش 1: Basic Information
        learningObjective: exercise.learningObjective || '',
        warmUpQuestion: exercise.warmUpQuestion || '',
        textType: exercise.textType || 'Essay',
        level: exercise.level || 'B1',
        
        // بخش 2: Model Text & Analysis
        modelText: exercise.modelText || '',
        modelAnalysis: exercise.modelAnalysis || '',
        teacherModelAnswer: exercise.teacherModelAnswer || '',
        
        // بخش 3: Useful Vocabulary (آرایه‌ای از اشیاء)
        usefulVocabulary: Array.isArray(exercise.usefulVocabulary) ? exercise.usefulVocabulary : [],
        
        // بخش 4: Structure Template
        structureTemplate: exercise.structureTemplate || '',
        
        // بخش 5: Controlled Practice
        controlledPractice: exercise.controlledPractice || '',
        
        // بخش 6: Self-Check Checklist (آرایه‌ای از رشته‌ها یا اشیاء)
        selfChecklist: Array.isArray(exercise.selfChecklist) ? exercise.selfChecklist : [],
        
        // بخش 7: Common Mistakes (آرایه‌ای از اشیاء با wrong و correct)
        commonMistakes: Array.isArray(exercise.commonMistakes) ? exercise.commonMistakes : [],
        
        // بخش 8: Homework Task
        homeworkTask: exercise.homeworkTask || '',
        
        // بخش 9: Additional Resources (آرایه‌ای از اشیاء با title و url)
        resources: Array.isArray(exercise.resources) ? exercise.resources : []
      };
      
      // لاگ برای دیباگ
      console.log(`📝 Exercise ${exerciseIndex} after mapping:`, {
        title: mappedExercise.title,
        learningObjective: mappedExercise.learningObjective ? '✅ has value' : '❌ empty',
        learningObjectiveLength: mappedExercise.learningObjective?.length,
        warmUpQuestion: mappedExercise.warmUpQuestion ? '✅ has value' : '❌ empty',
        modelText: mappedExercise.modelText ? `✅ has value (${mappedExercise.modelText.length} chars)` : '❌ empty',
        teacherModelAnswer: mappedExercise.teacherModelAnswer ? `✅ has value (${mappedExercise.teacherModelAnswer.length} chars)` : '❌ empty',
        usefulVocabularyCount: mappedExercise.usefulVocabulary?.length,
        structureTemplate: mappedExercise.structureTemplate ? '✅ has value' : '❌ empty',
        controlledPractice: mappedExercise.controlledPractice ? '✅ has value' : '❌ empty',
        selfChecklistCount: mappedExercise.selfChecklist?.length,
        commonMistakesCount: mappedExercise.commonMistakes?.length,
        homeworkTask: mappedExercise.homeworkTask ? '✅ has value' : '❌ empty',
        resourcesCount: mappedExercise.resources?.length
      });
      
      return mappedExercise;
    });
  
  console.log(`✅ Prepared ${sectionWritingExercises.length} writing exercises with FULL data`);
} else {
  console.log('⚠️ No writing exercises found in state');
}

// همچنین بررسی writingExercises داخل خود section
if (section.writingExercises && Array.isArray(section.writingExercises) && section.writingExercises.length > 0) {
  console.log('📝 Also processing section.writingExercises:', section.writingExercises.length);
  const sectionSpecificExercises = section.writingExercises
    .filter(exercise => exercise && exercise.title && exercise.title.trim() !== '')
    .map((exercise, exerciseIndex) => ({
      title: exercise.title || `Writing Exercise ${exerciseIndex + 1}`,
      prompt: exercise.prompt || 'No prompt provided',
      wordLimit: exercise.wordLimit || 200,
      hints: Array.isArray(exercise.hints) ? exercise.hints : [],
      difficulty: exercise.difficulty || 'medium',
      duration: exercise.duration || 30,
      focus: exercise.focus || '',
      order: sectionWritingExercises.length + exerciseIndex,
      sectionTitle: exercise.sectionTitle || section.title,
      sectionIndex: sectionIndex,
      isActive: true,
      learningObjective: exercise.learningObjective || '',
      warmUpQuestion: exercise.warmUpQuestion || '',
      textType: exercise.textType || 'Essay',
      level: exercise.level || 'B1',
      modelText: exercise.modelText || '',
      modelAnalysis: exercise.modelAnalysis || '',
      teacherModelAnswer: exercise.teacherModelAnswer || '',
      usefulVocabulary: Array.isArray(exercise.usefulVocabulary) ? exercise.usefulVocabulary : [],
      structureTemplate: exercise.structureTemplate || '',
      controlledPractice: exercise.controlledPractice || '',
      selfChecklist: Array.isArray(exercise.selfChecklist) ? exercise.selfChecklist : [],
      commonMistakes: Array.isArray(exercise.commonMistakes) ? exercise.commonMistakes : [],
      homeworkTask: exercise.homeworkTask || '',
      resources: Array.isArray(exercise.resources) ? exercise.resources : []
    }));
  sectionWritingExercises = [...sectionWritingExercises, ...sectionSpecificExercises];
}




      // ========== Grammar Lessons ==========
      let sectionGrammarLessons = [];
      if (sectionIndex === 0 && grammarLessons && grammarLessons.length > 0) {
        sectionGrammarLessons = grammarLessons.filter(lesson => lesson && lesson.title && lesson.title.trim() !== '')
          .map((lesson, lessonIndex) => ({
            title: lesson.title || `Grammar Lesson ${lessonIndex + 1}`,
            slug: lesson.slug || `grammar-lesson-${lessonIndex + 1}`.toLowerCase().replace(/\s+/g, '-'),
            description: lesson.description || '',
            level: lesson.level || 'A1',
            order: lesson.order || lessonIndex,
            estimatedDuration: lesson.estimatedDuration || 15,
            isActive: lesson.isActive !== undefined ? lesson.isActive : true,
            sections: (lesson.sections || []).map((section, secIndex) => ({
              id: section.id || `section-${secIndex}`,
              type: section.type,
              order: section.order || secIndex,
              content: section.content
            }))
          }));
      }
      
      if (section.grammarLessons && Array.isArray(section.grammarLessons) && section.grammarLessons.length > 0) {
        const sectionSpecificLessons = section.grammarLessons.filter(lesson => lesson && lesson.title && lesson.title.trim() !== '')
          .map((lesson, lessonIndex) => ({
            title: lesson.title || `Grammar Lesson ${lessonIndex + 1}`,
            slug: lesson.slug || `grammar-lesson-${sectionIndex}-${lessonIndex + 1}`.toLowerCase().replace(/\s+/g, '-'),
            description: lesson.description || '',
            level: lesson.level || 'A1',
            order: lesson.order || lessonIndex,
            estimatedDuration: lesson.estimatedDuration || 15,
            isActive: lesson.isActive !== undefined ? lesson.isActive : true,
            sections: (lesson.sections || []).map((section, secIndex) => ({
              id: section.id || `section-${secIndex}`,
              type: section.type,
              order: section.order || secIndex,
              content: section.content
            }))
          }));
        sectionGrammarLessons = [...sectionGrammarLessons, ...sectionSpecificLessons];
      }

      // ========== Reading Lessons ==========
      let sectionReadingLessons = [];
      if (sectionIndex === 0 && readingLessons && readingLessons.length > 0) {
        sectionReadingLessons = readingLessons.filter(lesson => lesson && lesson.title && lesson.title.trim() !== '')
          .map((lesson, lessonIndex) => ({
            title: lesson.title || `Reading Lesson ${lessonIndex + 1}`,
            slug: lesson.slug || `reading-lesson-${lessonIndex + 1}`.toLowerCase().replace(/\s+/g, '-'),
            content: lesson.content || '',
            translation: lesson.translation || '',
            level: lesson.level || 'A2',
            category: lesson.category || '',
            estimatedReadTime: lesson.estimatedReadTime || 10,
            wordCount: lesson.wordCount || 0,
            tags: lesson.tags || [],
            audioUrl: lesson.audioUrl || '',
            vocabulary: lesson.vocabulary || [],
            questions: lesson.questions || [],
            order: lesson.order || lessonIndex,
            isActive: lesson.isActive !== undefined ? lesson.isActive : true
          }));
      }
      
      if (section.readingLessons && Array.isArray(section.readingLessons) && section.readingLessons.length > 0) {
        const sectionSpecificLessons = section.readingLessons.filter(lesson => lesson && lesson.title && lesson.title.trim() !== '')
          .map((lesson, lessonIndex) => ({
            title: lesson.title || `Reading Lesson ${lessonIndex + 1}`,
            slug: lesson.slug || `reading-lesson-${sectionIndex}-${lessonIndex + 1}`.toLowerCase().replace(/\s+/g, '-'),
            content: lesson.content || '',
            translation: lesson.translation || '',
            level: lesson.level || 'A2',
            category: lesson.category || '',
            estimatedReadTime: lesson.estimatedReadTime || 10,
            wordCount: lesson.wordCount || 0,
            tags: lesson.tags || [],
            audioUrl: lesson.audioUrl || '',
            vocabulary: lesson.vocabulary || [],
            questions: lesson.questions || [],
            order: lesson.order || lessonIndex,
            isActive: lesson.isActive !== undefined ? lesson.isActive : true
          }));
        sectionReadingLessons = [...sectionReadingLessons, ...sectionSpecificLessons];
      }




      // ========== Listening Lessons ==========
let sectionListeningLessons = [];
if (sectionIndex === 0 && listeningLessons && listeningLessons.length > 0) {
  sectionListeningLessons = listeningLessons.filter(lesson => lesson && lesson.title && lesson.title.trim() !== '')
    .map((lesson, lessonIndex) => ({
      title: lesson.title || `Listening Lesson ${lessonIndex + 1}`,
      description: lesson.description || '',
      level: lesson.level || 'intermediate',
      duration: lesson.duration || 0,
      audioUrl: lesson.audioUrl || '',  // ← این بعداً توسط سرور پر می‌شود
      transcript: lesson.transcript || '',
      vocabulary: Array.isArray(lesson.vocabulary) ? lesson.vocabulary : [],
      questions: Array.isArray(lesson.questions) ? lesson.questions : [],
      order: lessonIndex,
      isActive: true
    }));
}

if (section.listeningLessons && Array.isArray(section.listeningLessons) && section.listeningLessons.length > 0) {
  const sectionSpecificLessons = section.listeningLessons.filter(lesson => lesson && lesson.title && lesson.title.trim() !== '')
    .map((lesson, lessonIndex) => ({
      title: lesson.title || `Listening Lesson ${lessonIndex + 1}`,
      description: lesson.description || '',
      level: lesson.level || 'intermediate',
      duration: lesson.duration || 0,
      audioUrl: lesson.audioUrl || '',
      transcript: lesson.transcript || '',
      vocabulary: Array.isArray(lesson.vocabulary) ? lesson.vocabulary : [],
      questions: Array.isArray(lesson.questions) ? lesson.questions : [],
      order: sectionListeningLessons.length + lessonIndex,
      isActive: true
    }));
  sectionListeningLessons = [...sectionListeningLessons, ...sectionSpecificLessons];
}
      

      // ========== بازگرداندن شیء نهایی ==========
      return {
        title: section.title || `Section ${sectionIndex + 1}`,
        description: section.description || '',
        sectionType: section.sectionType || 'introduction',
        order: section.order || sectionIndex,
        videos: validVideos,
        audios: validAudios,
        pdfs: validPdfs,
        slides: validSlides,
        vocabularies: section.vocabularies || [],
        speakingTopics: sectionSpeakingTopics,
        writingExercises: sectionWritingExercises,
        grammarLessons: sectionGrammarLessons,
        readingLessons: sectionReadingLessons,
        listeningLessons: sectionListeningLessons
      };
    });

    return sectionsWithContent;
  };

  const getAllYouTubeVideoUrls = () => {
    const allVideoUrls = [];
    
    youtubeUrls.filter(url => url.trim()).forEach(url => allVideoUrls.push(url));
    youtubeVideos.forEach(video => allVideoUrls.push(video.youtubeUrl));
    
    Object.values(playlistVideos).forEach(videos => {
      if (Array.isArray(videos)) {
        videos.forEach(video => {
          if (video.url) {
            allVideoUrls.push(video.url);
          }
        });
      }
    });
    
    return [...new Set(allVideoUrls.filter(url => url.trim()))];
  };

  const getTotalContent = () => {
    const totalVideos = sections.reduce((total, section) => total + section.videos.length, 0) + files.videos.length;
    const totalYouTube = getAllYouTubeVideoUrls().length;
    const totalPDFs = sections.reduce((total, section) => total + section.pdfs.length, 0) + files.pdfs.length;
    const totalAudios = sections.reduce((total, section) => total + section.audios.length, 0) + files.audios.length;
    const totalSpeakingTopics = speakingTopics.length;
    const totalWritingExercises = writingExercises.length;
    const totalGrammarLessons = grammarLessons.length;
    const totalReadingLessons = readingLessons.length;
    const totalListeningLessons = listeningLessons.length;
    
    return {
      videos: totalVideos,
      youtube: totalYouTube,
      pdfs: totalPDFs,
      audios: totalAudios,
      sections: sections.length,
      speakingTopics: totalSpeakingTopics,
      writingExercises: totalWritingExercises,
      grammarLessons: totalGrammarLessons,
      readingLessons: totalReadingLessons,
      listeningLessons: totalListeningLessons
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

      
  // ========== لاگ برای بررسی state جاری ==========
  console.log('🔴🔴🔴 CHECKING STATE BEFORE SUBMIT 🔴🔴🔴');
  console.log('writingExercises state:', writingExercises);
  console.log('writingExercises[0]?.learningObjective:', writingExercises[0]?.learningObjective);
  console.log('writingExercises[0]?.modelText:', writingExercises[0]?.modelText);
  console.log('writingExercises[0]?.teacherModelAnswer:', writingExercises[0]?.teacherModelAnswer);
  console.log('writingExercises[0]?.usefulVocabulary:', writingExercises[0]?.usefulVocabulary);
  console.log('writingExercises[0]?.structureTemplate:', writingExercises[0]?.structureTemplate);
  console.log('writingExercises[0]?.controlledPractice:', writingExercises[0]?.controlledPractice);
  console.log('writingExercises[0]?.selfChecklist:', writingExercises[0]?.selfChecklist);
  console.log('writingExercises[0]?.commonMistakes:', writingExercises[0]?.commonMistakes);
  console.log('writingExercises[0]?.homeworkTask:', writingExercises[0]?.homeworkTask);
  console.log('writingExercises[0]?.resources:', writingExercises[0]?.resources);
  // ========== END OF LOGS ==========


    setLoading(true);
    setError('');
    setSuccessMessage('');

    if (!formData.title.trim() || !formData.description.trim()) {
      setError('❌ Title and description are required');
      setLoading(false);
      return;
    }

    try {
      const isServerConnected = await testServerConnection();
      if (!isServerConnected) {
        throw new Error('Cannot connect to server. Please make sure the backend is running on port 5000');
      }

      const submitData = new FormData();
    
      // Basic Info
      submitData.append('title', formData.title || 'Untitled Course');
      submitData.append('description', formData.description || 'No description provided');
      submitData.append('shortDescription', formData.shortDescription || formData.description?.substring(0, 150) || 'Short description');
      submitData.append('price', formData.price || '99.99');
      submitData.append('category', formData.category || 'English');
      submitData.append('level', formData.level || 'beginner');
      submitData.append('duration', formData.duration || '40 hours');
      
      // Arrays as JSON
      submitData.append('whatYouWillLearn', JSON.stringify(formData.whatYouWillLearn.filter(item => item.trim())));
      submitData.append('requirements', JSON.stringify(formData.requirements.filter(item => item.trim())));
      submitData.append('targetAudience', JSON.stringify(formData.targetAudience.filter(item => item.trim())));

      // Content sections
      submitData.append('speakingTopics', JSON.stringify(speakingTopics));
      submitData.append('writingExercises', JSON.stringify(writingExercises));
      submitData.append('grammarLessons', JSON.stringify(grammarLessons));
      submitData.append('readingLessons', JSON.stringify(readingLessons));
      


// ========== LISTENING LESSONS SUBMISSION (اصلاح شده) ==========
console.log('📤 Processing listening lessons. Total:', listeningLessons.length);

// بررسی هر درس لیسنینگ
listeningLessons.forEach((lesson, idx) => {
  console.log(`Lesson ${idx}:`, {
    title: lesson.title,
    hasAudioFile: !!lesson.audioFile,
    audioFileName: lesson.audioFileName,
    audioFileType: lesson.audioFile?.type,
    audioFileSize: lesson.audioFile?.size
  });
});

// اضافه کردن اطلاعات listening lessons به صورت JSON
const listeningLessonsForSubmit = listeningLessons.map(lesson => ({
  title: lesson.title || '',
  description: lesson.description || '',
  level: lesson.level || 'intermediate',
  duration: lesson.duration || 180,
  transcript: lesson.transcript || '',
  vocabulary: lesson.vocabulary || [],
  questions: lesson.questions || [],
  audioUrl: '',  // خالی می‌ذاریم، بعداً توسط سرور پر می‌شود
  order: lesson.order || 0
}));

submitData.append('listeningLessons', JSON.stringify(listeningLessonsForSubmit));

// اضافه کردن فایل‌های صوتی به FormData
let audioFilesAdded = 0;
listeningLessons.forEach((lesson, index) => {
  if (lesson.audioFile && lesson.audioFile instanceof File && lesson.audioFile.size > 0) {
    console.log(`🎧 Adding audio file for lesson ${index}: ${lesson.audioFile.name} (${lesson.audioFile.size} bytes)`);
    submitData.append(`listeningAudio_${index}`, lesson.audioFile);
    audioFilesAdded++;
  } else {
    console.warn(`⚠️ Lesson ${index} has no valid audio file:`, lesson.audioFile);
  }
});
console.log(`✅ Added ${audioFilesAdded} audio files out of ${listeningLessons.length} lessons`);

      
      // ========== PROCESS YOUTUBE PLAYLISTS ==========
      const processedPlaylists = [];
      Object.entries(playlistVideos).forEach(([index, videos]) => {
        if (videos && videos.length > 0 && youtubePlaylists[parseInt(index)]) {
          processedPlaylists.push({
            playlistUrl: youtubePlaylists[parseInt(index)],
            videos: videos,
            addedAt: new Date().toISOString()
          });
        }
      });
      
      console.log(`📚 Adding ${processedPlaylists.length} processed playlists`);
      submitData.append('youtubePlaylists', JSON.stringify(processedPlaylists));
      // ========== END OF YOUTUBE PLAYLISTS PROCESSING ==========

      // Prepare sections
      const sectionsForSubmit = prepareSectionsForSubmit(sections, speakingTopics, writingExercises, grammarLessons, readingLessons,listeningLessons
      );


          // ========== لاگ‌های دیباگ - اینجا در جای درست قرار دارد ==========
    console.log('📤 FINAL writingExercises being sent to server:', JSON.stringify(writingExercises, null, 2));
    console.log('📤 FINAL sectionsForSubmit writingExercises:', JSON.stringify(sectionsForSubmit[0]?.writingExercises, null, 2));

      submitData.append('sections', JSON.stringify(sectionsForSubmit));

      // YouTube URLs
      const allYouTubeUrls = getAllYouTubeVideoUrls();
      submitData.append('youtubeUrls', JSON.stringify(allYouTubeUrls));

      // Instructor info
      const userId = localStorage.getItem('userId');
      const userName = localStorage.getItem('userName') || 'Instructor';
      const instructorInfo = {
        _id: userId,
        name: userName,
        email: `${userName.toLowerCase()}@example.com`
      };
      submitData.append('instructor', JSON.stringify(instructorInfo));

      // Cover image
      if (files.coverImage && files.coverImage instanceof File) {
        submitData.append('coverImage', files.coverImage);
      }

      // General files
      files.videos.forEach(file => {
        if (file instanceof File) submitData.append('videos', file);
      });
      files.audios.forEach(file => {
        if (file instanceof File) submitData.append('audios', file);
      });
      files.pdfs.forEach(file => {
        if (file instanceof File) submitData.append('pdfs', file);
      });
      files.slides.forEach(file => {
        if (file instanceof File) submitData.append('slides', file);
      });
      files.images.forEach(file => {
        if (file instanceof File) submitData.append('images', file);
      });

      // Section files
      sections.forEach((section, sectionIndex) => {
        section.videos.forEach(file => {
          if (file instanceof File) {
            submitData.append(`section_${sectionIndex}_videos`, file);
          }
        });
        section.audios.forEach(file => {
          if (file instanceof File) {
            submitData.append(`section_${sectionIndex}_audios`, file);
          }
        });
        section.pdfs.forEach(file => {
          if (file instanceof File) {
            submitData.append(`section_${sectionIndex}_pdfs`, file);
          }
        });
        section.slides.forEach(file => {
          if (file instanceof File) {
            submitData.append(`section_${sectionIndex}_slides`, file);
          }
        });
      });

      console.log('📤 Sending request to server...');
      
      const response = await fetch(`${BASE_URL}/api/courses`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: submitData
      });

      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;
          console.error('Server error details:', errorData);
        } catch (parseError) {
          console.error('Could not parse error response:', parseError);
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();

      if (data.success) {
        setSuccessMessage('🎉 Course created successfully with all content including listening lessons!');
        
        setTimeout(() => {
          navigate('/instructor-dashboard');
        }, 3000);
      } else {
        throw new Error(data.message || 'Course creation failed');
      }

    } catch (err) {
      console.error('❌ Course creation error:', err);
      setError(err.message || 'Failed to create course. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const predefinedCourses = [
    {
      title: "Complete English Mastery Course",
      description: "Comprehensive English course covering all skills: grammar, writing, listening, speaking, pronunciation, vocabulary and reading",
      price: "149.99",
      duration: "60 hours",
      level: "beginner"
    },
    {
      title: "Business English Professional", 
      description: "English for business communication, meetings, presentations and professional writing",
      price: "199.99",
      duration: "40 hours", 
      level: "intermediate"
    },
    {
      title: "IELTS Preparation Complete Course",
      description: "Full preparation for IELTS exam with practice tests, strategies and all skills development",
      price: "249.99",
      duration: "80 hours",
      level: "advanced"
    }
  ];

  const loadPredefinedCourse = (course) => {
    setFormData(prev => ({
      ...prev,
      title: course.title,
      description: course.description,
      price: course.price,
      duration: course.duration,
      level: course.level
    }));
    setSuccessMessage(`✅ Loaded "${course.title}" template`);
  };

  const getServerStatusColor = () => {
    switch (serverStatus) {
      case 'connected': return 'bg-green-500';
      case 'disconnected': return 'bg-red-500';
      case 'testing': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const getServerStatusText = () => {
    switch (serverStatus) {
      case 'connected': return 'Server Connected';
      case 'disconnected': return 'Server Disconnected';
      case 'testing': return 'Testing Connection...';
      default: return 'Check Server Status';
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const totalContent = getTotalContent();

  const renderGrammarSectionContent = (lessonIndex, sectionIndex, section) => {
    switch (section.type) {
      case 'explanation':
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Explanation Content
            </label>
            <textarea
              value={section.content}
              onChange={(e) => updateGrammarSectionContent(lessonIndex, sectionIndex, e.target.value)}
              rows="6"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="Enter explanation in Markdown format..."
            />
          </div>
        );
      
      case 'formula':
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Positive Formula
              </label>
              <input
                type="text"
                value={section.content.positive}
                onChange={(e) => updateGrammarSectionContent(lessonIndex, sectionIndex, {
                  ...section.content,
                  positive: e.target.value
                })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Negative Formula
              </label>
              <input
                type="text"
                value={section.content.negative}
                onChange={(e) => updateGrammarSectionContent(lessonIndex, sectionIndex, {
                  ...section.content,
                  negative: e.target.value
                })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Question Formula
              </label>
              <input
                type="text"
                value={section.content.question}
                onChange={(e) => updateGrammarSectionContent(lessonIndex, sectionIndex, {
                  ...section.content,
                  question: e.target.value
                })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>
        );
      
      case 'examples':
        return (
          <div className="space-y-3">
            {section.content.items.map((item, itemIndex) => (
              <div key={itemIndex} className="flex gap-3 items-start">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    English Sentence
                  </label>
                  <input
                    type="text"
                    value={item.sentence}
                    onChange={(e) => {
                      const newItems = [...section.content.items];
                      newItems[itemIndex].sentence = e.target.value;
                      updateGrammarSectionContent(lessonIndex, sectionIndex, {
                        ...section.content,
                        items: newItems
                      });
                    }}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Persian Translation
                  </label>
                  <input
                    type="text"
                    value={item.translation}
                    onChange={(e) => {
                      const newItems = [...section.content.items];
                      newItems[itemIndex].translation = e.target.value;
                      updateGrammarSectionContent(lessonIndex, sectionIndex, {
                        ...section.content,
                        items: newItems
                      });
                    }}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const newItems = section.content.items.filter((_, i) => i !== itemIndex);
                    updateGrammarSectionContent(lessonIndex, sectionIndex, {
                      ...section.content,
                      items: newItems
                    });
                  }}
                  className="mt-6 text-red-600 hover:text-red-800"
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                const newItems = [...section.content.items, { sentence: '', translation: '' }];
                updateGrammarSectionContent(lessonIndex, sectionIndex, {
                  ...section.content,
                  items: newItems
                });
              }}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-lg text-sm"
            >
              + Add Example
            </button>
          </div>
        );
      
      case 'exercise':
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Exercise Type
              </label>
              <select
                value={section.content.type}
                onChange={(e) => updateGrammarSectionContent(lessonIndex, sectionIndex, {
                  ...section.content,
                  type: e.target.value
                })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="fill_blank">Fill in the Blank</option>
                <option value="multiple_choice">Multiple Choice</option>
                <option value="true_false">True/False</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Question
              </label>
              <input
                type="text"
                value={section.content.question}
                onChange={(e) => updateGrammarSectionContent(lessonIndex, sectionIndex, {
                  ...section.content,
                  question: e.target.value
                })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Correct Answer
              </label>
              <input
                type="text"
                value={section.content.correctAnswer}
                onChange={(e) => updateGrammarSectionContent(lessonIndex, sectionIndex, {
                  ...section.content,
                  correctAnswer: e.target.value
                })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Options (for multiple choice)
              </label>
              {section.content.options && section.content.options.map((option, optIndex) => (
                <div key={optIndex} className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => {
                      const newOptions = [...section.content.options];
                      newOptions[optIndex] = e.target.value;
                      updateGrammarSectionContent(lessonIndex, sectionIndex, {
                        ...section.content,
                        options: newOptions
                      });
                    }}
                    className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm"
                    placeholder={`Option ${optIndex + 1}`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const newOptions = section.content.options.filter((_, i) => i !== optIndex);
                      updateGrammarSectionContent(lessonIndex, sectionIndex, {
                        ...section.content,
                        options: newOptions
                      });
                    }}
                    className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  >
                    🗑️
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => {
                  const newOptions = [...(section.content.options || []), ''];
                  updateGrammarSectionContent(lessonIndex, sectionIndex, {
                    ...section.content,
                    options: newOptions
                  });
                }}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-lg text-sm"
              >
                + Add Option
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Explanation
              </label>
              <textarea
                value={section.content.explanation}
                onChange={(e) => updateGrammarSectionContent(lessonIndex, sectionIndex, {
                  ...section.content,
                  explanation: e.target.value
                })}
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>
        );

      case 'matching':
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Question
              </label>
              <input
                type="text"
                value={section.content.question}
                onChange={(e) => updateGrammarSectionContent(lessonIndex, sectionIndex, {
                  ...section.content,
                  question: e.target.value
                })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                placeholder="Match the words with their definitions"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Words/Phrases
                </label>
                {section.content.leftColumn && section.content.leftColumn.map((item, idx) => (
                  <div key={idx} className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => {
                        const newItems = [...section.content.leftColumn];
                        newItems[idx] = e.target.value;
                        updateGrammarSectionContent(lessonIndex, sectionIndex, {
                          ...section.content,
                          leftColumn: newItems
                        });
                      }}
                      className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const newItems = section.content.leftColumn.filter((_, i) => i !== idx);
                        updateGrammarSectionContent(lessonIndex, sectionIndex, {
                          ...section.content,
                          leftColumn: newItems
                        });
                      }}
                      className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                      🗑️
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    const newItems = [...(section.content.leftColumn || []), ''];
                    updateGrammarSectionContent(lessonIndex, sectionIndex, {
                      ...section.content,
                      leftColumn: newItems
                    });
                  }}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-lg text-sm w-full"
                >
                  + Add Word/Phrase
                </button>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Definitions/Translations
                </label>
                {section.content.rightColumn && section.content.rightColumn.map((item, idx) => (
                  <div key={idx} className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => {
                        const newItems = [...section.content.rightColumn];
                        newItems[idx] = e.target.value;
                        updateGrammarSectionContent(lessonIndex, sectionIndex, {
                          ...section.content,
                          rightColumn: newItems
                        });
                      }}
                      className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const newItems = section.content.rightColumn.filter((_, i) => i !== idx);
                        updateGrammarSectionContent(lessonIndex, sectionIndex, {
                          ...section.content,
                          rightColumn: newItems
                        });
                      }}
                      className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                      🗑️
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    const newItems = [...(section.content.rightColumn || []), ''];
                    updateGrammarSectionContent(lessonIndex, sectionIndex, {
                      ...section.content,
                      rightColumn: newItems
                    });
                  }}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-lg text-sm w-full"
                >
                  + Add Definition
                </button>
              </div>
            </div>
          </div>
        );

      case 'reordering':
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Question
              </label>
              <input
                type="text"
                value={section.content.question}
                onChange={(e) => updateGrammarSectionContent(lessonIndex, sectionIndex, {
                  ...section.content,
                  question: e.target.value
                })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                placeholder="Reorder the words to make a correct sentence"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Words (in correct order)
              </label>
              {section.content.words && section.content.words.map((word, idx) => (
                <div key={idx} className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={word}
                    onChange={(e) => {
                      const newWords = [...section.content.words];
                      newWords[idx] = e.target.value;
                      updateGrammarSectionContent(lessonIndex, sectionIndex, {
                        ...section.content,
                        words: newWords
                      });
                    }}
                    className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm"
                    placeholder={`Word ${idx + 1}`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const newWords = section.content.words.filter((_, i) => i !== idx);
                      updateGrammarSectionContent(lessonIndex, sectionIndex, {
                        ...section.content,
                        words: newWords
                      });
                    }}
                    className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  >
                    🗑️
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => {
                  const newWords = [...(section.content.words || []), ''];
                  updateGrammarSectionContent(lessonIndex, sectionIndex, {
                    ...section.content,
                    words: newWords
                  });
                }}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-lg text-sm w-full"
              >
                + Add Word
              </button>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-blue-900 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mb-6 shadow-lg">
            <span className="text-3xl text-white">🚀</span>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            Create New Course
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg max-w-2xl mx-auto">
            Build a comprehensive English learning course with videos, materials, and structured content
          </p>
        </div>

        {/* دکمه‌های ناوبری بخش‌ها */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          <button
            onClick={() => setActiveTab('basic')}
            className={`px-5 py-2.5 rounded-xl font-medium transition-all duration-300 shadow-md flex items-center gap-2 ${
              activeTab === 'basic' 
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg scale-105' 
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:shadow-lg hover:scale-105 border border-gray-200 dark:border-gray-700'
            }`}
          >
            <span>📝</span>
            <span>Basic Info</span>
          </button>
          <button
            onClick={() => setActiveTab('content')}
            className={`px-5 py-2.5 rounded-xl font-medium transition-all duration-300 shadow-md flex items-center gap-2 ${
              activeTab === 'content' 
                ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg scale-105' 
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:shadow-lg hover:scale-105 border border-gray-200 dark:border-gray-700'
            }`}
          >
            <span>🎯</span>
            <span>Course Content</span>
          </button>
          <button
            onClick={() => setActiveTab('youtube')}
            className={`px-5 py-2.5 rounded-xl font-medium transition-all duration-300 shadow-md flex items-center gap-2 ${
              activeTab === 'youtube' 
                ? 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg scale-105' 
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:shadow-lg hover:scale-105 border border-gray-200 dark:border-gray-700'
            }`}
          >
            <span>🎬</span>
            <span>YouTube Videos</span>
          </button>
          <button
            onClick={() => setActiveTab('playlists')}
            className={`px-5 py-2.5 rounded-xl font-medium transition-all duration-300 shadow-md flex items-center gap-2 ${
              activeTab === 'playlists' 
                ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg scale-105' 
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:shadow-lg hover:scale-105 border border-gray-200 dark:border-gray-700'
            }`}
          >
            <span>📚</span>
            <span>Playlists</span>
          </button>
          <button
            onClick={() => setActiveTab('sections')}
            className={`px-5 py-2.5 rounded-xl font-medium transition-all duration-300 shadow-md flex items-center gap-2 ${
              activeTab === 'sections' 
                ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg scale-105' 
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:shadow-lg hover:scale-105 border border-gray-200 dark:border-gray-700'
            }`}
          >
            <span>📖</span>
            <span>Course Sections</span>
          </button>
          <button
            onClick={() => setActiveTab('speaking')}
            className={`px-5 py-2.5 rounded-xl font-medium transition-all duration-300 shadow-md flex items-center gap-2 ${
              activeTab === 'speaking' 
                ? 'bg-gradient-to-r from-pink-500 to-pink-600 text-white shadow-lg scale-105' 
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:shadow-lg hover:scale-105 border border-gray-200 dark:border-gray-700'
            }`}
          >
            <span>🎤</span>
            <span>Speaking Practice</span>
          </button>
          <button
            onClick={() => setActiveTab('writing')}
            className={`px-5 py-2.5 rounded-xl font-medium transition-all duration-300 shadow-md flex items-center gap-2 ${
              activeTab === 'writing' 
                ? 'bg-gradient-to-r from-teal-500 to-teal-600 text-white shadow-lg scale-105' 
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:shadow-lg hover:scale-105 border border-gray-200 dark:border-gray-700'
            }`}
          >
            <span>✍️</span>
            <span>Writing Practice</span>
          </button>
          <button
            onClick={() => setActiveTab('grammar')}
            className={`px-5 py-2.5 rounded-xl font-medium transition-all duration-300 shadow-md flex items-center gap-2 ${
              activeTab === 'grammar' 
                ? 'bg-gradient-to-r from-indigo-500 to-indigo-600 text-white shadow-lg scale-105' 
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:shadow-lg hover:scale-105 border border-gray-200 dark:border-gray-700'
            }`}
          >
            <span>📚</span>
            <span>Grammar Lessons</span>
          </button>
          <button
            onClick={() => setActiveTab('reading')}
            className={`px-5 py-2.5 rounded-xl font-medium transition-all duration-300 shadow-md flex items-center gap-2 ${
              activeTab === 'reading' 
                ? 'bg-gradient-to-r from-cyan-500 to-cyan-600 text-white shadow-lg scale-105' 
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:shadow-lg hover:scale-105 border border-gray-200 dark:border-gray-700'
            }`}
          >
            <span>📖</span>
            <span>Reading Lessons</span>
          </button>
          <button
            onClick={() => setActiveTab('listening')}
            className={`px-5 py-2.5 rounded-xl font-medium transition-all duration-300 shadow-md flex items-center gap-2 ${
              activeTab === 'listening' 
                ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg scale-105' 
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:shadow-lg hover:scale-105 border border-gray-200 dark:border-gray-700'
            }`}
          >
            <span>🎧</span>
            <span>Listening</span>
          </button>
        </div>

        {/* Server Status & Quick Actions */}
        <div className="flex flex-col lg:flex-row justify-between items-center gap-4 mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={testServerConnection}
              className={`flex items-center px-4 py-2 rounded-lg text-white ${getServerStatusColor()} hover:opacity-90 transition-opacity shadow-md`}
            >
              <span className="w-2 h-2 rounded-full bg-current mr-2 animate-pulse"></span>
              {getServerStatusText()}
            </button>
            
            {/* Content Summary */}
            <div className="flex items-center gap-2 text-sm bg-white/10 backdrop-blur-sm dark:bg-gray-800/50 px-3 py-2 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
              <span className="font-semibold text-gray-700 dark:text-gray-300">Content:</span>
              <span className="text-blue-600 dark:text-blue-400">{totalContent.sections} sections</span>
              <span>•</span>
              <span className="text-green-600 dark:text-green-400">{totalContent.videos} videos</span>
              <span>•</span>
              <span className="text-red-600 dark:text-red-400">{totalContent.youtube} YouTube</span>
              <span>•</span>
              <span className="text-purple-600 dark:text-purple-400">{totalContent.pdfs} PDFs</span>
              <span>•</span>
              <span className="text-pink-600 dark:text-pink-400">{totalContent.speakingTopics} Speaking</span>
              <span>•</span>
              <span className="text-orange-600 dark:text-orange-400">{totalContent.writingExercises} Writing</span>
              <span>•</span>
              <span className="text-indigo-600 dark:text-indigo-400">{totalContent.grammarLessons} Grammar</span>
              <span>•</span>
              <span className="text-cyan-600 dark:text-cyan-400">{totalContent.readingLessons} Reading</span>
              <span>•</span>
              <span className="text-emerald-600 dark:text-emerald-400">{totalContent.listeningLessons} Listening</span>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => navigate('/courses')}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-all duration-300 shadow-md hover:shadow-lg"
            >
              📚 View Courses
            </button>
            <button
              onClick={() => navigate('/instructor-dashboard')}
              className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-300 shadow-md hover:shadow-lg"
            >
              📊 Dashboard
            </button>
          </div>
        </div>

        {/* Quick Templates */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <span className="mr-2">⚡</span>
            Quick Start Templates:
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {predefinedCourses.map((course, index) => (
              <div 
                key={index} 
                className="bg-white dark:bg-gray-800 rounded-xl p-4 cursor-pointer hover:shadow-xl transition-all duration-300 hover:scale-105 border border-gray-200 dark:border-gray-700"
                onClick={() => loadPredefinedCourse(course)}
              >
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">{course.title}</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-2">{course.description}</p>
                <div className="flex justify-between items-center text-xs text-gray-500 dark:text-gray-400">
                  <span>${course.price}</span>
                  <span>{course.duration}</span>
                  <span className="capitalize">{course.level}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Messages */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded-xl mb-6 shadow-md animate-fadeIn">
            <div className="flex items-center">
              <span className="text-lg mr-2">❌</span>
              <div>
                <strong>Error: </strong> {error}
                {serverStatus === 'disconnected' && (
                  <div className="mt-1 text-sm">
                    💡 Make sure your backend server is running on port 5000
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {successMessage && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-6 py-4 rounded-xl mb-6 shadow-md animate-fadeIn">
            <div className="flex items-center">
              <span className="text-lg mr-2">✅</span>
              <span>{successMessage}</span>
            </div>
          </div>
        )}

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-200 dark:border-gray-700">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Basic Information Tab */}
            {activeTab === 'basic' && (
              <div className="space-y-8 animate-fadeIn">
                <div className="grid grid-cols-1 gap-8">
                  <div className="space-y-4">
                    <label className="block text-xl font-bold text-gray-900 dark:text-white">
                      Course Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      required
                      className="w-full px-6 py-4 text-lg rounded-xl bg-gray-50 dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 focus:border-blue-500 focus:ring-4 focus:ring-blue-200 dark:focus:ring-blue-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200 shadow-sm focus:scale-[1.01]"
                      placeholder="e.g., Complete English Mastery Course"
                    />
                  </div>

                  <div className="space-y-4">
                    <label className="block text-xl font-bold text-gray-900 dark:text-white">
                      Short Description
                    </label>
                    <input
                      type="text"
                      name="shortDescription"
                      value={formData.shortDescription}
                      onChange={handleChange}
                      className="w-full px-6 py-4 text-lg rounded-xl bg-gray-50 dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 focus:border-blue-500 focus:ring-4 focus:ring-blue-200 dark:focus:ring-blue-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200 shadow-sm focus:scale-[1.01]"
                      placeholder="Brief description for course card (max 150 characters)"
                      maxLength={150}
                    />
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {formData.shortDescription.length}/150 characters
                    </p>
                  </div>

                  <div className="space-y-4">
                    <label className="block text-xl font-bold text-gray-900 dark:text-white">
                      Full Description <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      required
                      rows={6}
                      className="w-full px-6 py-4 text-lg rounded-xl bg-gray-50 dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 focus:border-blue-500 focus:ring-4 focus:ring-blue-200 dark:focus:ring-blue-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200 shadow-sm resize-vertical focus:scale-[1.01]"
                      placeholder="Detailed description of what students will learn in this course..."
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="space-y-4">
                    <label className="block text-lg font-semibold text-gray-900 dark:text-white">
                      Price ($) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      required
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-3 rounded-lg bg-gray-50 dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200 shadow-sm focus:scale-[1.02]"
                      placeholder="149.99"
                    />
                  </div>

                  <div className="space-y-4">
                    <label className="block text-lg font-semibold text-gray-900 dark:text-white">
                      Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 rounded-lg bg-gray-50 dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white transition-all duration-200 shadow-sm"
                    >
                      <option value="English">English Language</option>
                      <option value="Business English">Business English</option>
                      <option value="IELTS Preparation">IELTS Preparation</option>
                      <option value="Conversational English">Conversational English</option>
                      <option value="Grammar">Grammar</option>
                      <option value="Vocabulary">Vocabulary</option>
                      <option value="Pronunciation">Pronunciation</option>
                    </select>
                  </div>

                  <div className="space-y-4">
                    <label className="block text-lg font-semibold text-gray-900 dark:text-white">
                      Level <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="level"
                      value={formData.level}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 rounded-lg bg-gray-50 dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white transition-all duration-200 shadow-sm"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                      <option value="all-levels">All Levels</option>
                    </select>
                  </div>

                  <div className="space-y-4">
                    <label className="block text-lg font-semibold text-gray-900 dark:text-white">
                      Duration
                    </label>
                    <input
                      type="text"
                      name="duration"
                      value={formData.duration}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded-lg bg-gray-50 dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200 shadow-sm focus:scale-[1.02]"
                      placeholder="e.g., 40 hours, 8 weeks"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="block text-xl font-bold text-gray-900 dark:text-white">
                    🖼️ Cover Image
                  </label>
                  <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 transition-all duration-300 hover:border-blue-400 dark:hover:border-blue-600 hover:bg-blue-50/20 dark:hover:bg-blue-900/10">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleCoverImageUpload(e.target.files[0])}
                      className="w-full px-4 py-3 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-blue-900 dark:file:text-blue-200"
                    />
                    {files.coverImage && (
                      <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                        <p className="text-green-700 dark:text-green-400 font-medium">✅ {files.coverImage.name} selected</p>
                        <p className="text-green-600 dark:text-green-300 text-sm mt-1">Size: {formatFileSize(files.coverImage.size)}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Course Content Tab */}
            {activeTab === 'content' && (
              <div className="space-y-8 animate-fadeIn">
                <div className="space-y-6">
                  <label className="block text-xl font-bold text-gray-900 dark:text-white">
                    🎯 What Students Will Learn
                  </label>
                  {formData.whatYouWillLearn.map((item, index) => (
                    <div key={index} className="flex gap-4 items-start">
                      <div className="flex-1">
                        <input
                          type="text"
                          value={item}
                          onChange={(e) => handleArrayChange('whatYouWillLearn', index, e.target.value)}
                          className="w-full px-4 py-3 rounded-lg bg-gray-50 dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200 shadow-sm focus:scale-[1.01]"
                          placeholder={`Learning outcome ${index + 1}`}
                        />
                      </div>
                      {formData.whatYouWillLearn.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeArrayField('whatYouWillLearn', index)}
                          className="px-4 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-300 shadow-md hover:shadow-lg flex items-center space-x-2"
                        >
                          <span>🗑️</span>
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addArrayField('whatYouWillLearn')}
                    className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-300 shadow-md hover:shadow-lg flex items-center space-x-2"
                  >
                    <span>➕</span>
                    <span>Add Learning Outcome</span>
                  </button>
                </div>

                <div className="space-y-6">
                  <label className="block text-xl font-bold text-gray-900 dark:text-white">
                    📋 Requirements
                  </label>
                  {formData.requirements.map((item, index) => (
                    <div key={index} className="flex gap-4 items-start">
                      <div className="flex-1">
                        <input
                          type="text"
                          value={item}
                          onChange={(e) => handleArrayChange('requirements', index, e.target.value)}
                          className="w-full px-4 py-3 rounded-lg bg-gray-50 dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200 shadow-sm focus:scale-[1.01]"
                          placeholder={`Requirement ${index + 1}`}
                        />
                      </div>
                      {formData.requirements.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeArrayField('requirements', index)}
                          className="px-4 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-300 shadow-md hover:shadow-lg flex items-center space-x-2"
                        >
                          <span>🗑️</span>
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addArrayField('requirements')}
                    className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-300 shadow-md hover:shadow-lg flex items-center space-x-2"
                  >
                    <span>➕</span>
                    <span>Add Requirement</span>
                  </button>
                </div>

                <div className="space-y-6">
                  <label className="block text-xl font-bold text-gray-900 dark:text-white">
                    👥 Target Audience
                  </label>
                  {formData.targetAudience.map((item, index) => (
                    <div key={index} className="flex gap-4 items-start">
                      <div className="flex-1">
                        <input
                          type="text"
                          value={item}
                          onChange={(e) => handleArrayChange('targetAudience', index, e.target.value)}
                          className="w-full px-4 py-3 rounded-lg bg-gray-50 dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200 shadow-sm focus:scale-[1.01]"
                          placeholder={`Target audience ${index + 1}`}
                        />
                      </div>
                      {formData.targetAudience.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeArrayField('targetAudience', index)}
                          className="px-4 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-300 shadow-md hover:shadow-lg flex items-center space-x-2"
                        >
                          <span>🗑️</span>
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addArrayField('targetAudience')}
                    className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-300 shadow-md hover:shadow-lg flex items-center space-x-2"
                  >
                    <span>➕</span>
                    <span>Add Target Audience</span>
                  </button>
                </div>
              </div>
            )}

            {/* YouTube Videos Tab */}
            {activeTab === 'youtube' && (
              <div className="space-y-8 animate-fadeIn">
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-6 rounded-xl border border-blue-200 dark:border-blue-800">
                  <h4 className="font-semibold text-blue-800 dark:text-blue-300 mb-2 text-lg">
                    📺 Add Individual YouTube Videos
                  </h4>
                  <p className="text-blue-700 dark:text-blue-400">
                    Enter individual YouTube video URLs. For playlists, use the "Playlists" tab.
                  </p>
                </div>

                {youtubeUrls.map((url, index) => (
                  <div key={index} className="flex gap-4 items-start">
                    <div className="flex-1 space-y-2">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        YouTube Video URL {index + 1}
                      </label>
                      <input
                        type="url"
                        value={url}
                        onChange={(e) => handleYoutubeUrlChange(index, e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200 focus:scale-[1.01]"
                        placeholder="https://www.youtube.com/watch?v=..."
                      />
                    </div>
                    {youtubeUrls.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeYoutubeUrl(index)}
                        className="mt-6 px-4 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-300 shadow-md hover:shadow-lg"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addYoutubeUrl}
                  className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-300 shadow-md hover:shadow-lg flex items-center space-x-2"
                >
                  <span>➕</span>
                  <span>Add Another YouTube Video URL</span>
                </button>

                <div className="mt-6 p-6 bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 rounded-xl">
                  <h5 className="font-semibold text-gray-900 dark:text-white mb-3">Suggested English Learning Channels:</h5>
                  <ul className="text-sm text-gray-600 dark:text-gray-400 list-disc list-inside space-y-1">
                    <li>BBC Learning English</li>
                    <li>EnglishClass101</li>
                    <li>Speak English With Vanessa</li>
                    <li>Learn English with Emma</li>
                    <li>English with Lucy</li>
                    <li>VOA Learning English</li>
                    <li>Rachel's English</li>
                  </ul>
                </div>
              </div>
            )}

            {/* YouTube Playlists Tab */}
            {activeTab === 'playlists' && (
              <div className="space-y-8 animate-fadeIn">
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-6 rounded-xl border border-purple-200 dark:border-purple-800">
                  <h4 className="font-semibold text-purple-800 dark:text-purple-300 mb-2 text-lg">
                    📚 Add YouTube Playlists
                  </h4>
                  <p className="text-purple-700 dark:text-purple-400">
                    Enter YouTube playlist URLs. The system will automatically extract all videos from each playlist.
                  </p>
                </div>

                {youtubePlaylists.map((playlistUrl, index) => (
                  <div key={index} className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-6 hover:shadow-xl transition-all duration-300">
                    <div className="flex gap-4 items-start mb-4">
                      <div className="flex-1 space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          YouTube Playlist URL {index + 1}
                        </label>
                        <input
                          type="url"
                          value={playlistUrl}
                          onChange={(e) => handlePlaylistUrlChange(index, e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200 focus:scale-[1.01]"
                          placeholder="https://www.youtube.com/playlist?list=..."
                        />
                      </div>
                      {youtubePlaylists.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removePlaylistUrl(index)}
                          className="mt-6 px-4 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-300 shadow-md hover:shadow-lg"
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    {/* Process Playlist Button */}
                    {playlistUrl.trim() && (
                      <div className="mb-4">
                        <button
                          type="button"
                          onClick={() => processPlaylist(playlistUrl, index)}
                          disabled={processingPlaylist}
                          className="px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg flex items-center space-x-2"
                        >
                          {processingPlaylist ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                              <span>Processing...</span>
                            </>
                          ) : (
                            <>
                              <span>📥</span>
                              <span>Extract Videos from Playlist</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {/* Display Playlist Videos */}
                    {playlistVideos[index] && (
                      <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
                        <h5 className="font-semibold text-gray-900 dark:text-white mb-3">
                          📺 Playlist Videos ({playlistVideos[index].length})
                        </h5>
                        <div className="space-y-3 max-h-60 overflow-y-auto">
                          {playlistVideos[index].map((video, videoIndex) => (
                            <div key={videoIndex} className="flex items-center gap-3 p-3 bg-white dark:bg-gray-600 rounded-lg border border-gray-200 dark:border-gray-500 hover:shadow-md transition-all duration-200">
                              <div className="flex-shrink-0 w-4 h-4 bg-green-500 rounded-full"></div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                  {video.title}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                  Duration: {video.duration}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                        <p className="text-sm text-green-600 dark:text-green-400 mt-3">
                          ✅ These {playlistVideos[index].length} videos will be added to your course
                        </p>
                      </div>
                    )}
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addPlaylistUrl}
                  className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-300 shadow-md hover:shadow-lg flex items-center space-x-2"
                >
                  <span>➕</span>
                  <span>Add Another YouTube Playlist</span>
                </button>

                <div className="mt-6 p-6 bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 rounded-xl border border-yellow-200 dark:border-yellow-800">
                  <h5 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-3">💡 How to get playlist URL:</h5>
                  <ol className="text-sm text-yellow-700 dark:text-yellow-300 list-decimal list-inside space-y-2">
                    <li>Go to the YouTube playlist page</li>
                    <li>Copy the URL from your browser address bar</li>
                    <li>Paste it in the field above</li>
                    <li>Click "Extract Videos from Playlist" to load all videos</li>
                  </ol>
                </div>
              </div>
            )}

            {/* Course Sections Tab */}
            {activeTab === 'sections' && (
              <div className="space-y-8 animate-fadeIn">
                <div className="bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 p-6 rounded-xl border border-orange-200 dark:border-orange-800">
                  <h4 className="font-semibold text-orange-800 dark:text-orange-300 mb-2 text-lg">
                    📚 Build Course Sections
                  </h4>
                  <p className="text-orange-700 dark:text-orange-400">
                    Create a structured curriculum with modules and lessons. Organize your content into logical sections.
                  </p>
                </div>

                <div className="space-y-6">
                  {sections.map((section, sectionIndex) => (
                    <div key={sectionIndex} className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-6 hover:shadow-xl transition-all duration-300">
                      <div className="flex justify-between items-center mb-6">
                        <h5 className="text-xl font-bold text-gray-900 dark:text-white">
                          Section {sectionIndex + 1}
                        </h5>
                        <button
                          type="button"
                          onClick={() => removeSection(sectionIndex)}
                          className="px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-300 shadow-md hover:shadow-lg"
                        >
                          Remove Section
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Section Title <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={section.title}
                            onChange={(e) => updateSection(sectionIndex, 'title', e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200 focus:scale-[1.01]"
                            placeholder="e.g., Grammar Fundamentals"
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Section Type
                          </label>
                          <select
                            value={section.sectionType}
                            onChange={(e) => updateSection(sectionIndex, 'sectionType', e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200"
                          >
                            <option value="introduction">Introduction</option>
                            <option value="grammar">Grammar</option>
                            <option value="writing">Writing</option>
                            <option value="listening">Listening</option>
                            <option value="speaking">Speaking</option>
                            <option value="pronunciation">Pronunciation</option>
                            <option value="vocabulary">Vocabulary</option>
                            <option value="reading">Reading</option>
                            <option value="practice">Practice</option>
                            <option value="assessment">Assessment</option>
                          </select>
                        </div>
                      </div>

                      <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Section Description
                        </label>
                        <textarea
                          value={section.description}
                          onChange={(e) => updateSection(sectionIndex, 'description', e.target.value)}
                          rows="3"
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200 focus:scale-[1.01]"
                          placeholder="Describe what this section covers and what students will learn..."
                        />
                      </div>

                      {/* Videos in this section */}
                      <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Section Videos
                        </label>
                        <input
                          type="file"
                          multiple
                          accept="video/*"
                          onChange={(e) => handleSectionFiles(sectionIndex, 'videos', e.target.files)}
                          className="w-full mb-3"
                        />
                        {section.videos.map((video, videoIndex) => (
                          <div key={videoIndex} className="flex justify-between items-center text-sm bg-gray-50 dark:bg-gray-700 p-3 rounded-lg mb-2 border border-gray-200 dark:border-gray-600">
                            <span className="text-gray-900 dark:text-white">{video.name}</span>
                            <button
                              type="button"
                              onClick={() => removeSectionFile(sectionIndex, 'videos', videoIndex)}
                              className="text-red-600 hover:text-red-800 transition-colors"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>

                      {/* PDFs in this section */}
                      <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Section PDFs
                        </label>
                        <input
                          type="file"
                          multiple
                          accept=".pdf"
                          onChange={(e) => handleSectionFiles(sectionIndex, 'pdfs', e.target.files)}
                          className="w-full mb-3"
                        />
                        {section.pdfs.map((pdf, pdfIndex) => (
                          <div key={pdfIndex} className="flex justify-between items-center text-sm bg-gray-50 dark:bg-gray-700 p-3 rounded-lg mb-2 border border-gray-200 dark:border-gray-600">
                            <span className="text-gray-900 dark:text-white">{pdf.name}</span>
                            <button
                              type="button"
                              onClick={() => removeSectionFile(sectionIndex, 'pdfs', pdfIndex)}
                              className="text-red-600 hover:text-red-800 transition-colors"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>

                      {/* Audio files in this section */}
                      <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Section Audio Files
                        </label>
                        <input
                          type="file"
                          multiple
                          accept="audio/*"
                          onChange={(e) => handleSectionFiles(sectionIndex, 'audios', e.target.files)}
                          className="w-full mb-3"
                        />
                        {section.audios.map((audio, audioIndex) => (
                          <div key={audioIndex} className="flex justify-between items-center text-sm bg-gray-50 dark:bg-gray-700 p-3 rounded-lg mb-2 border border-gray-200 dark:border-gray-600">
                            <span className="text-gray-900 dark:text-white">{audio.name}</span>
                            <button
                              type="button"
                              onClick={() => removeSectionFile(sectionIndex, 'audios', audioIndex)}
                              className="text-red-600 hover:text-red-800 transition-colors"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>

                      {/* Slides in this section */}
                      <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Section Slides
                        </label>
                        <input
                          type="file"
                          multiple
                          accept=".ppt,.pptx,.pdf,.jpg,.png"
                          onChange={(e) => handleSectionFiles(sectionIndex, 'slides', e.target.files)}
                          className="w-full mb-3"
                        />
                        {section.slides.map((slide, slideIndex) => (
                          <div key={slideIndex} className="flex justify-between items-center text-sm bg-gray-50 dark:bg-gray-700 p-3 rounded-lg mb-2 border border-gray-200 dark:border-gray-600">
                            <span className="text-gray-900 dark:text-white">{slide.name}</span>
                            <button
                              type="button"
                              onClick={() => removeSectionFile(sectionIndex, 'slides', slideIndex)}
                              className="text-red-600 hover:text-red-800 transition-colors"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={addSection}
                    className="w-full px-6 py-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-xl hover:from-orange-600 hover:to-amber-600 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center space-x-2 font-semibold text-lg"
                  >
                    <span>➕</span>
                    <span>Add New Section</span>
                  </button>
                </div>

                {/* Preview Sections */}
                {sections.length > 0 && (
                  <div className="border-t border-gray-200 dark:border-gray-700 pt-8">
                    <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                      📋 Course Structure Preview
                    </h4>
                    <div className="space-y-4">
                      {sections.map((section, index) => (
                        <div key={index} className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4 border border-gray-200 dark:border-gray-600 hover:shadow-md transition-all duration-200">
                          <div className="flex justify-between items-center">
                            <div className="flex-1">
                              <h5 className="font-semibold text-gray-900 dark:text-white text-lg">
                                {section.title || `Section ${index + 1}`}
                              </h5>
                              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                Type: <span className="capitalize">{section.sectionType}</span> • 
                                Videos: {section.videos.length} • 
                                PDFs: {section.pdfs.length} • 
                                Audio: {section.audios.length}
                              </p>
                              {section.description && (
                                <p className="text-gray-600 dark:text-gray-400 text-sm mt-2 line-clamp-2">
                                  {section.description}
                                </p>
                              )}
                            </div>
                            <span className="text-2xl font-bold text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900 px-3 py-1 rounded-full">
                              #{index + 1}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Speaking Practice Tab */}
            {activeTab === 'speaking' && (
              <div className="space-y-8 animate-fadeIn">
                <div className="bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl p-6">
                  <h4 className="font-semibold text-xl mb-2">
                    🎤 Speaking Practice Topics
                  </h4>
                  <p className="text-pink-100">
                    Create speaking exercises for students to practice their English speaking skills with timed recordings and feedback.
                  </p>
                </div>

                {speakingTopics.map((topic, topicIndex) => (
                  <div key={topicIndex} className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-6 hover:shadow-xl transition-all duration-300">
                    <div className="flex justify-between items-center mb-6">
                      <h5 className="text-xl font-bold text-gray-900 dark:text-white">
                        Speaking Topic {topicIndex + 1}
                      </h5>
                      <button
                        type="button"
                        onClick={() => removeSpeakingTopic(topicIndex)}
                        className="px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-300 shadow-md hover:shadow-lg"
                      >
                        Remove Topic
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Topic Title <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={topic.title}
                          onChange={(e) => updateSpeakingTopic(topicIndex, 'title', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200 focus:scale-[1.01]"
                          placeholder="e.g., Introduce Yourself"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Difficulty Level
                        </label>
                        <select
                          value={topic.level}
                          onChange={(e) => updateSpeakingTopic(topicIndex, 'level', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200"
                        >
                          <option value="beginner">Beginner</option>
                          <option value="intermediate">Intermediate</option>
                          <option value="advanced">Advanced</option>
                        </select>
                      </div>
                    </div>

                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Speaking Question <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        value={topic.question}
                        onChange={(e) => updateSpeakingTopic(topicIndex, 'question', e.target.value)}
                        rows="3"
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200 focus:scale-[1.01]"
                        placeholder="What should the student talk about?"
                        required
                      />
                    </div>

                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Detailed Prompt (Optional)
                      </label>
                      <textarea
                        value={topic.prompt}
                        onChange={(e) => updateSpeakingTopic(topicIndex, 'prompt', e.target.value)}
                        rows="2"
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200 focus:scale-[1.01]"
                        placeholder="Additional guidance for the student..."
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Duration (seconds) <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="number"
                          value={topic.duration}
                          onChange={(e) => updateSpeakingTopic(topicIndex, 'duration', parseInt(e.target.value))}
                          min="30"
                          max="600"
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200 focus:scale-[1.01]"
                          required
                        />
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Recommended: 120 seconds (2 minutes)
                        </p>
                      </div>
                    </div>

                    {/* Vocabulary Section */}
                    <div className="mb-6">
                      <div className="flex justify-between items-center mb-4">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Useful Vocabulary
                        </label>
                        <button
                          type="button"
                          onClick={() => addVocabularyToTopic(topicIndex)}
                          className="px-3 py-1 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-300 text-sm"
                        >
                          + Add Word
                        </button>
                      </div>
                      {topic.vocabulary.map((word, wordIndex) => (
                        <div key={wordIndex} className="flex gap-2 mb-2">
                          <input
                            type="text"
                            value={word}
                            onChange={(e) => updateVocabularyInTopic(topicIndex, wordIndex, e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm transition-all duration-200 focus:scale-[1.01]"
                            placeholder="Useful word or phrase"
                          />
                          <button
                            type="button"
                            onClick={() => removeVocabularyFromTopic(topicIndex, wordIndex)}
                            className="px-3 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-300"
                          >
                            🗑️
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Tips Section */}
                    <div className="mb-6">
                      <div className="flex justify-between items-center mb-4">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Speaking Tips
                        </label>
                        <button
                          type="button"
                          onClick={() => addTipToTopic(topicIndex)}
                          className="px-3 py-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-300 text-sm"
                        >
                          + Add Tip
                        </button>
                      </div>
                      {topic.tips.map((tip, tipIndex) => (
                        <div key={tipIndex} className="flex gap-2 mb-2">
                          <textarea
                            value={tip}
                            onChange={(e) => updateTipInTopic(topicIndex, tipIndex, e.target.value)}
                            rows="2"
                            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm transition-all duration-200 focus:scale-[1.01]"
                            placeholder="Helpful tip for the student"
                          />
                          <button
                            type="button"
                            onClick={() => removeTipFromTopic(topicIndex, tipIndex)}
                            className="px-3 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-300"
                          >
                            🗑️
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addSpeakingTopic}
                  className="w-full px-6 py-4 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl hover:from-pink-600 hover:to-rose-600 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center space-x-2 font-semibold text-lg"
                >
                  <span>➕</span>
                  <span>Add New Speaking Topic</span>
                </button>

                {/* Preview */}
                {speakingTopics.length > 0 && (
                  <div className="border-t border-gray-200 dark:border-gray-700 pt-8">
                    <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                      🎤 Speaking Topics Preview ({speakingTopics.length})
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {speakingTopics.map((topic, index) => (
                        <div key={index} className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4 border border-gray-200 dark:border-gray-600 hover:shadow-md transition-all duration-200">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h5 className="font-semibold text-gray-900 dark:text-white">
                                {topic.title || `Topic ${index + 1}`}
                              </h5>
                              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                                {topic.question}
                              </p>
                              <div className="flex items-center gap-2 mt-2 text-xs text-gray-500 dark:text-gray-400">
                                <span className="capitalize">{topic.level}</span>
                                <span>•</span>
                                <span>{Math.floor(topic.duration / 60)} min</span>
                                <span>•</span>
                                <span>{topic.vocabulary.length} words</span>
                                <span>•</span>
                                <span>{topic.tips.length} tips</span>
                              </div>
                            </div>
                            <span className="text-lg">🎤</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}




{/* Writing Practice Tab - نسخه کامل با تمام فیلدهای جدید */}
{activeTab === 'writing' && (
  <div className="space-y-8 animate-fadeIn">
    <div className="bg-gradient-to-r from-teal-500 to-emerald-500 text-white rounded-xl p-6">
      <h4 className="font-semibold text-xl mb-2">
        ✍️ Writing Practice Lessons
      </h4>
      <p className="text-teal-100">
        Create comprehensive writing lessons with models, vocabulary, structure guides, and interactive exercises.
      </p>
    </div>


    
    {writingExercises.map((exercise, exerciseIndex) => (
      <div key={exerciseIndex} className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-6 hover:shadow-xl transition-all duration-300">
        <div className="flex justify-between items-center mb-6">
          <h5 className="text-xl font-bold text-gray-900 dark:text-white">
            Writing Exercise {exerciseIndex + 1}
          </h5>
          <button
            type="button"
            onClick={() => removeWritingExercise(exerciseIndex)}
            className="px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-300 shadow-md"
          >
            Remove Exercise
          </button>
        </div>

        {/* ========== SECTION 1: BASIC INFORMATION ========== */}
        <div className="mb-8 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <h6 className="font-bold text-blue-800 dark:text-blue-300 mb-4 flex items-center gap-2">
            <span>📋</span> Basic Information (Required)
          </h6>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={exercise.title}
                onChange={(e) => updateWritingExercise(exerciseIndex, 'title', e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700"
                placeholder="e.g., Writing a Formal Email"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Text Type
              </label>
              <select
                value={exercise.textType}
                onChange={(e) => updateWritingExercise(exerciseIndex, 'textType', e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700"
              >
                <option value="Essay">Essay</option>
                <option value="Email">Email</option>
                <option value="Report">Report</option>
                <option value="Story">Story</option>
                <option value="Article">Article</option>
                <option value="Letter">Letter</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Level
              </label>
              <select
                value={exercise.level}
                onChange={(e) => updateWritingExercise(exerciseIndex, 'level', e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700"
              >
                <option value="A1">A1 (Beginner)</option>
                <option value="A2">A2 (Elementary)</option>
                <option value="B1">B1 (Intermediate)</option>
                <option value="B2">B2 (Upper Intermediate)</option>
                <option value="C1">C1 (Advanced)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Duration (minutes)
              </label>
              <input
                type="number"
                value={exercise.duration}
                onChange={(e) => updateWritingExercise(exerciseIndex, 'duration', parseInt(e.target.value))}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700"
                min="10"
                max="120"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Word Limit <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={exercise.wordLimit}
                onChange={(e) => updateWritingExercise(exerciseIndex, 'wordLimit', parseInt(e.target.value))}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700"
                min="50"
                step="10"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Difficulty
              </label>
              <select
                value={exercise.difficulty}
                onChange={(e) => updateWritingExercise(exerciseIndex, 'difficulty', e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>
        </div>

        {/* ========== SECTION 2: LEARNING OBJECTIVE & WARM-UP ========== */}
        <div className="mb-8 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
          <h6 className="font-bold text-green-800 dark:text-green-300 mb-4 flex items-center gap-2">
            <span>🎯</span> Learning Objectives & Warm-Up
          </h6>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Learning Objective
              </label>
              <textarea
                value={exercise.learningObjective}
                onChange={(e) => updateWritingExercise(exerciseIndex, 'learningObjective', e.target.value)}
                rows="2"
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700"
                placeholder="By the end of this lesson, students will be able to..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Warm-Up Question
              </label>
              <textarea
                value={exercise.warmUpQuestion}
                onChange={(e) => updateWritingExercise(exerciseIndex, 'warmUpQuestion', e.target.value)}
                rows="2"
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700"
                placeholder="Ask a question to engage students before writing..."
              />
            </div>
          </div>
        </div>

        {/* ========== SECTION 3: MAIN WRITING PROMPT ========== */}
        <div className="mb-8 p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg border-2 border-orange-300">
          <h6 className="font-bold text-orange-800 dark:text-orange-300 mb-4 flex items-center gap-2">
            <span>🎯</span> Main Writing Prompt <span className="text-red-500">*Required</span>
          </h6>
          <textarea
            value={exercise.prompt}
            onChange={(e) => updateWritingExercise(exerciseIndex, 'prompt', e.target.value)}
            rows="4"
            className="w-full px-3 py-2 border-2 border-orange-300 rounded-lg focus:ring-2 focus:ring-orange-500 dark:bg-gray-700"
            placeholder="Write a detailed prompt for the writing task..."
            required
          />
        </div>

        {/* ========== SECTION 4: MODEL TEXT & ANALYSIS ========== */}
        <div className="mb-8 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
          <h6 className="font-bold text-purple-800 dark:text-purple-300 mb-4 flex items-center gap-2">
            <span>📖</span> Model Text & Analysis
          </h6>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Model Text
              </label>
              <textarea
                value={exercise.modelText}
                onChange={(e) => updateWritingExercise(exerciseIndex, 'modelText', e.target.value)}
                rows="6"
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 font-mono text-sm"
                placeholder="Provide a sample text that demonstrates good writing..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Model Analysis
              </label>
              <textarea
                value={exercise.modelAnalysis}
                onChange={(e) => updateWritingExercise(exerciseIndex, 'modelAnalysis', e.target.value)}
                rows="3"
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700"
                placeholder="Analyze the structure, vocabulary, and techniques used in the model text..."
              />
            </div>
          </div>
        </div>

        {/* ========== SECTION 5: TEACHER'S MODEL ANSWER ========== */}
        <div className="mb-8 p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border-2 border-emerald-300">
          <h6 className="font-bold text-emerald-800 dark:text-emerald-300 mb-4 flex items-center gap-2">
            <span>⭐</span> Teacher's Model Answer <span className="text-red-500">(Highly Recommended)</span>
          </h6>
          <textarea
            value={exercise.teacherModelAnswer}
            onChange={(e) => updateWritingExercise(exerciseIndex, 'teacherModelAnswer', e.target.value)}
            rows="8"
            className="w-full px-3 py-2 border-2 border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 dark:bg-gray-700 font-mono text-sm"
            placeholder="Write a complete model answer that students can compare with their own writing after submission..."
          />
          <p className="text-xs text-gray-500 mt-2">
            💡 Students will see this after completing their writing exercise to compare and learn
          </p>
        </div>

        {/* ========== SECTION 6: USEFUL VOCABULARY ========== */}
        <div className="mb-8 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
          <div className="flex justify-between items-center mb-4">
            <h6 className="font-bold text-indigo-800 dark:text-indigo-300 flex items-center gap-2">
              <span>📚</span> Useful Vocabulary
            </h6>
            <button
              type="button"
              onClick={() => addVocabularyToWritingExercise(exerciseIndex)}
              className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700"
            >
              + Add Vocabulary
            </button>
          </div>
          {exercise.usefulVocabulary.map((vocab, vocabIndex) => (
            <div key={vocabIndex} className="border border-indigo-200 dark:border-indigo-700 rounded-lg p-3 mb-3">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Vocabulary Item {vocabIndex + 1}</span>
                <button
                  type="button"
                  onClick={() => removeVocabularyFromWritingExercise(exerciseIndex, vocabIndex)}
                  className="text-red-600 text-sm"
                >
                  Remove
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={vocab.phrase}
                  onChange={(e) => updateVocabularyInWritingExercise(exerciseIndex, vocabIndex, 'phrase', e.target.value)}
                  className="px-2 py-1 border rounded text-sm focus:ring-1 focus:ring-indigo-500 dark:bg-gray-700"
                  placeholder="Word/Phrase"
                />
                <input
                  type="text"
                  value={vocab.category}
                  onChange={(e) => updateVocabularyInWritingExercise(exerciseIndex, vocabIndex, 'category', e.target.value)}
                  className="px-2 py-1 border rounded text-sm focus:ring-1 focus:ring-indigo-500 dark:bg-gray-700"
                  placeholder="Category"
                />
                <input
                  type="text"
                  value={vocab.meaning}
                  onChange={(e) => updateVocabularyInWritingExercise(exerciseIndex, vocabIndex, 'meaning', e.target.value)}
                  className="px-2 py-1 border rounded text-sm focus:ring-1 focus:ring-indigo-500 dark:bg-gray-700"
                  placeholder="Meaning"
                />
              </div>
            </div>
          ))}
        </div>

        {/* ========== SECTION 7: STRUCTURE TEMPLATE ========== */}
        <div className="mb-8 p-4 bg-cyan-50 dark:bg-cyan-900/20 rounded-lg">
          <h6 className="font-bold text-cyan-800 dark:text-cyan-300 mb-4 flex items-center gap-2">
            <span>🏗️</span> Structure Template
          </h6>
          <textarea
            value={exercise.structureTemplate}
            onChange={(e) => updateWritingExercise(exerciseIndex, 'structureTemplate', e.target.value)}
            rows="6"
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 font-mono text-sm"
            placeholder="Provide a template showing the expected structure..."
          />
        </div>

        {/* ========== SECTION 8: CONTROLLED PRACTICE ========== */}
        <div className="mb-8 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
          <h6 className="font-bold text-yellow-800 dark:text-yellow-300 mb-4 flex items-center gap-2">
            <span>✏️</span> Controlled Practice
          </h6>
          <textarea
            value={exercise.controlledPractice}
            onChange={(e) => updateWritingExercise(exerciseIndex, 'controlledPractice', e.target.value)}
            rows="4"
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700"
            placeholder="Create exercises like gap-fill, sentence completion, or reordering..."
          />
        </div>

        {/* ========== SECTION 9: HINTS ========== */}
        <div className="mb-8 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
          <div className="flex justify-between items-center mb-4">
            <h6 className="font-bold text-amber-800 dark:text-amber-300 flex items-center gap-2">
              <span>💡</span> Hints for Students
            </h6>
            <button
              type="button"
              onClick={() => {
                const updatedExercises = [...writingExercises];
                updatedExercises[exerciseIndex].hints.push('');
                setWritingExercises(updatedExercises);
              }}
              className="px-3 py-1 bg-amber-600 text-white rounded-lg text-sm hover:bg-amber-700"
            >
              + Add Hint
            </button>
          </div>
          {exercise.hints.map((hint, hintIndex) => (
            <div key={hintIndex} className="flex gap-2 mb-2">
              <input
                type="text"
                value={hint}
                onChange={(e) => {
                  const updatedExercises = [...writingExercises];
                  updatedExercises[exerciseIndex].hints[hintIndex] = e.target.value;
                  setWritingExercises(updatedExercises);
                }}
                className="flex-1 px-3 py-2 border rounded-lg focus:ring-1 focus:ring-amber-500 dark:bg-gray-700 text-sm"
                placeholder={`Hint ${hintIndex + 1}`}
              />
              <button
                type="button"
                onClick={() => {
                  const updatedExercises = [...writingExercises];
                  updatedExercises[exerciseIndex].hints = updatedExercises[exerciseIndex].hints.filter((_, i) => i !== hintIndex);
                  setWritingExercises(updatedExercises);
                }}
                className="px-3 py-2 bg-red-600 text-white rounded-lg text-sm"
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        {/* ========== SECTION 10: SELF-CHECK CHECKLIST ========== */}
        <div className="mb-8 p-4 bg-teal-50 dark:bg-teal-900/20 rounded-lg">
          <div className="flex justify-between items-center mb-4">
            <h6 className="font-bold text-teal-800 dark:text-teal-300 flex items-center gap-2">
              <span>✅</span> Self-Check Checklist
            </h6>
            <button
              type="button"
              onClick={() => addChecklistToWritingExercise(exerciseIndex)}
              className="px-3 py-1 bg-teal-600 text-white rounded-lg text-sm hover:bg-teal-700"
            >
              + Add Item
            </button>
          </div>
          {exercise.selfChecklist.map((item, itemIndex) => (
            <div key={itemIndex} className="flex gap-2 mb-2">
              <input
                type="text"
                value={item}
                onChange={(e) => updateChecklistInWritingExercise(exerciseIndex, itemIndex, e.target.value)}
                className="flex-1 px-3 py-2 border rounded-lg focus:ring-1 focus:ring-teal-500 dark:bg-gray-700 text-sm"
                placeholder="Checklist item"
              />
              <button
                type="button"
                onClick={() => removeChecklistFromWritingExercise(exerciseIndex, itemIndex)}
                className="px-3 py-2 bg-red-600 text-white rounded-lg text-sm"
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        {/* ========== SECTION 11: COMMON MISTAKES ========== */}
        <div className="mb-8 p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
          <div className="flex justify-between items-center mb-4">
            <h6 className="font-bold text-red-800 dark:text-red-300 flex items-center gap-2">
              <span>⚠️</span> Common Mistakes to Avoid
            </h6>
            <button
              type="button"
              onClick={() => addMistakeToWritingExercise(exerciseIndex)}
              className="px-3 py-1 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700"
            >
              + Add Mistake
            </button>
          </div>
          {exercise.commonMistakes.map((mistake, mistakeIndex) => (
            <div key={mistakeIndex} className="border border-red-200 dark:border-red-700 rounded-lg p-3 mb-3">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Mistake {mistakeIndex + 1}</span>
                <button
                  type="button"
                  onClick={() => removeMistakeFromWritingExercise(exerciseIndex, mistakeIndex)}
                  className="text-red-600 text-sm"
                >
                  Remove
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={mistake.wrong}
                  onChange={(e) => updateMistakeInWritingExercise(exerciseIndex, mistakeIndex, 'wrong', e.target.value)}
                  className="px-2 py-1 border rounded text-sm focus:ring-1 focus:ring-red-500 dark:bg-gray-700"
                  placeholder="Wrong version"
                />
                <input
                  type="text"
                  value={mistake.correct}
                  onChange={(e) => updateMistakeInWritingExercise(exerciseIndex, mistakeIndex, 'correct', e.target.value)}
                  className="px-2 py-1 border rounded text-sm focus:ring-1 focus:ring-green-500 dark:bg-gray-700"
                  placeholder="Correct version"
                />
              </div>
            </div>
          ))}
        </div>

        {/* ========== SECTION 12: HOMEWORK ========== */}
        <div className="mb-8 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
          <h6 className="font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2">
            <span>🏠</span> Homework / Extension Task
          </h6>
          <textarea
            value={exercise.homeworkTask}
            onChange={(e) => updateWritingExercise(exerciseIndex, 'homeworkTask', e.target.value)}
            rows="3"
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700"
            placeholder="Assign additional writing practice for homework..."
          />
        </div>

        {/* ========== SECTION 13: ADDITIONAL RESOURCES ========== */}
        <div className="mb-8 p-4 bg-sky-50 dark:bg-sky-900/20 rounded-lg">
          <div className="flex justify-between items-center mb-4">
            <h6 className="font-bold text-sky-800 dark:text-sky-300 flex items-center gap-2">
              <span>📎</span> Additional Resources
            </h6>
            <button
              type="button"
              onClick={() => addResourceToWritingExercise(exerciseIndex)}
              className="px-3 py-1 bg-sky-600 text-white rounded-lg text-sm hover:bg-sky-700"
            >
              + Add Resource
            </button>
          </div>
          {exercise.resources.map((resource, resourceIndex) => (
            <div key={resourceIndex} className="border border-sky-200 dark:border-sky-700 rounded-lg p-3 mb-3">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Resource {resourceIndex + 1}</span>
                <button
                  type="button"
                  onClick={() => removeResourceFromWritingExercise(exerciseIndex, resourceIndex)}
                  className="text-red-600 text-sm"
                >
                  Remove
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={resource.title}
                  onChange={(e) => updateResourceInWritingExercise(exerciseIndex, resourceIndex, 'title', e.target.value)}
                  className="px-2 py-1 border rounded text-sm focus:ring-1 focus:ring-sky-500 dark:bg-gray-700"
                  placeholder="Resource title"
                />
                <input
                  type="url"
                  value={resource.url}
                  onChange={(e) => updateResourceInWritingExercise(exerciseIndex, resourceIndex, 'url', e.target.value)}
                  className="px-2 py-1 border rounded text-sm focus:ring-1 focus:ring-sky-500 dark:bg-gray-700"
                  placeholder="URL"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    ))}

    <button
      type="button"
      onClick={addWritingExercise}
      className="w-full px-6 py-4 bg-gradient-to-r from-teal-500 to-emerald-500 text-white rounded-xl hover:from-teal-600 hover:to-emerald-600 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center space-x-2 font-semibold text-lg"
    >
      <span>➕</span>
      <span>Add New Writing Exercise</span>
    </button>

    {/* Preview Section */}
    {writingExercises.length > 0 && (
      <div className="border-t border-gray-200 dark:border-gray-700 pt-8">
        <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
          ✍️ Writing Exercises Preview ({writingExercises.length})
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {writingExercises.map((exercise, index) => (
            <div key={index} className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4 border border-gray-200 dark:border-gray-600">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h5 className="font-semibold text-gray-900 dark:text-white">
                    {exercise.title || `Exercise ${index + 1}`}
                  </h5>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                    {exercise.prompt}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className="text-xs px-2 py-1 bg-blue-100 rounded-full">{exercise.level}</span>
                    <span className="text-xs px-2 py-1 bg-orange-100 rounded-full">{exercise.wordLimit} words</span>
                    <span className="text-xs px-2 py-1 bg-green-100 rounded-full">{exercise.duration} min</span>
                    {exercise.teacherModelAnswer && (
                      <span className="text-xs px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full flex items-center gap-1">
                        ⭐ Model Answer
                      </span>
                    )}
                    {exercise.modelText && (
                      <span className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded-full">📖 Model Text</span>
                    )}
                  </div>
                </div>
                <span className="text-2xl">✍️</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    )}
  </div>
)}

            {/* Grammar Lessons Tab */}
            {activeTab === 'grammar' && (
              <div className="space-y-8 animate-fadeIn">
                <div className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl p-6">
                  <h4 className="font-semibold text-xl mb-2">
                    📚 Grammar Lessons
                  </h4>
                  <p className="text-indigo-100">
                    Create structured grammar lessons with explanations, formulas, examples, and exercises.
                  </p>
                </div>

                {grammarLessons.map((lesson, lessonIndex) => (
                  <div key={lessonIndex} className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-6 hover:shadow-xl transition-all duration-300">
                    <div className="flex justify-between items-center mb-6">
                      <h5 className="text-xl font-bold text-gray-900 dark:text-white">
                        Grammar Lesson {lessonIndex + 1}
                      </h5>
                      <button
                        type="button"
                        onClick={() => removeGrammarLesson(lessonIndex)}
                        className="px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-300 shadow-md hover:shadow-lg"
                      >
                        Remove Lesson
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Lesson Title <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={lesson.title}
                          onChange={(e) => updateGrammarLesson(lessonIndex, 'title', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200 focus:scale-[1.01]"
                          placeholder="e.g., Present Simple Tense"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Level <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={lesson.level}
                          onChange={(e) => updateGrammarLesson(lessonIndex, 'level', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200"
                          required
                        >
                          <option value="A1">A1 - Beginner</option>
                          <option value="A2">A2 - Elementary</option>
                          <option value="B1">B1 - Intermediate</option>
                          <option value="B2">B2 - Upper Intermediate</option>
                          <option value="C1">C1 - Advanced</option>
                          <option value="C2">C2 - Proficient</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Slug
                        </label>
                        <input
                          type="text"
                          value={lesson.slug}
                          onChange={(e) => updateGrammarLesson(lessonIndex, 'slug', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200 focus:scale-[1.01]"
                          placeholder="present-simple-tense"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Estimated Duration (minutes)
                        </label>
                        <input
                          type="number"
                          value={lesson.estimatedDuration}
                          onChange={(e) => updateGrammarLesson(lessonIndex, 'estimatedDuration', parseInt(e.target.value) || 15)}
                          min="5"
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200 focus:scale-[1.01]"
                        />
                      </div>
                    </div>

                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Description
                      </label>
                      <textarea
                        value={lesson.description}
                        onChange={(e) => updateGrammarLesson(lessonIndex, 'description', e.target.value)}
                        rows="3"
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200 focus:scale-[1.01]"
                        placeholder="Describe what this grammar lesson covers..."
                      />
                    </div>

                    <div className="flex items-center mb-6">
                      <input
                        type="checkbox"
                        id={`active-${lessonIndex}`}
                        checked={lesson.isActive}
                        onChange={(e) => updateGrammarLesson(lessonIndex, 'isActive', e.target.checked)}
                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 transition-all duration-200"
                      />
                      <label htmlFor={`active-${lessonIndex}`} className="ml-2 text-sm font-medium text-gray-900 dark:text-gray-300">
                        Lesson is active
                      </label>
                    </div>

                    {/* Lesson Sections */}
                    <div className="mb-6">
                      <div className="flex justify-between items-center mb-4">
                        <label className="block text-lg font-semibold text-gray-900 dark:text-white">
                          Lesson Sections
                        </label>
                        <div className="flex gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => addSectionToGrammarLesson(lessonIndex, 'explanation')}
                            className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-300 text-sm"
                          >
                            + Explanation
                          </button>
                          <button
                            type="button"
                            onClick={() => addSectionToGrammarLesson(lessonIndex, 'formula')}
                            className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all duration-300 text-sm"
                          >
                            + Formula
                          </button>
                          <button
                            type="button"
                            onClick={() => addSectionToGrammarLesson(lessonIndex, 'examples')}
                            className="px-3 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-all duration-300 text-sm"
                          >
                            + Examples
                          </button>
                          <button
                            type="button"
                            onClick={() => addSectionToGrammarLesson(lessonIndex, 'exercise')}
                            className="px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all duration-300 text-sm"
                          >
                            + Exercise
                          </button>
                          <button
                            type="button"
                            onClick={() => addSectionToGrammarLesson(lessonIndex, 'matching')}
                            className="px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all duration-300 text-sm"
                          >
                            + Matching
                          </button>
                          <button
                            type="button"
                            onClick={() => addSectionToGrammarLesson(lessonIndex, 'reordering')}
                            className="px-3 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-all duration-300 text-sm"
                          >
                            + Reordering
                          </button>
                        </div>
                      </div>

                      {lesson.sections && lesson.sections.map((section, sectionIndex) => (
                        <div key={section.id || sectionIndex} className="border border-gray-300 dark:border-gray-600 rounded-lg p-4 mb-4">
                          <div className="flex justify-between items-center mb-3">
                            <h6 className="font-semibold text-gray-900 dark:text-white capitalize">
                              {section.type} Section
                            </h6>
                            <button
                              type="button"
                              onClick={() => removeSectionFromGrammarLesson(lessonIndex, sectionIndex)}
                              className="text-red-600 hover:text-red-800 transition-colors"
                            >
                              Remove
                            </button>
                          </div>
                          
                          {renderGrammarSectionContent(lessonIndex, sectionIndex, section)}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addGrammarLesson}
                  className="w-full px-6 py-4 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl hover:from-indigo-600 hover:to-purple-600 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center space-x-2 font-semibold text-lg"
                >
                  <span>➕</span>
                  <span>Add New Grammar Lesson</span>
                </button>

                {/* Preview */}
                {grammarLessons.length > 0 && (
                  <div className="border-t border-gray-200 dark:border-gray-700 pt-8">
                    <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                      📚 Grammar Lessons Preview ({grammarLessons.length})
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {grammarLessons.map((lesson, index) => (
                        <div key={index} className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4 border border-gray-200 dark:border-gray-600 hover:shadow-md transition-all duration-200">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h5 className="font-semibold text-gray-900 dark:text-white">
                                {lesson.title || `Lesson ${index + 1}`}
                              </h5>
                              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                                {lesson.description}
                              </p>
                              <div className="flex items-center gap-2 mt-2 text-xs text-gray-500 dark:text-gray-400">
                                <span>{lesson.level}</span>
                                <span>•</span>
                                <span>{lesson.estimatedDuration} min</span>
                                <span>•</span>
                                <span>{lesson.sections?.length || 0} sections</span>
                                <span>•</span>
                                <span>Order: {lesson.order}</span>
                                <span>•</span>
                                <span className={lesson.isActive ? "text-green-600" : "text-red-600"}>
                                  {lesson.isActive ? "Active" : "Inactive"}
                                </span>
                              </div>
                            </div>
                            <span className="text-lg">📚</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Reading Lessons Tab */}
            {activeTab === 'reading' && (
              <div className="space-y-8 animate-fadeIn">
                <div className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-xl p-6">
                  <h4 className="font-semibold text-xl mb-2">
                    📖 Reading Lessons
                  </h4>
                  <p className="text-cyan-100">
                    Create comprehensive reading lessons with texts, vocabulary, and comprehension questions.
                  </p>
                </div>

                {readingLessons.map((lesson, lessonIndex) => (
                  <div key={lessonIndex} className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-6 hover:shadow-xl transition-all duration-300">
                    <div className="flex justify-between items-center mb-6">
                      <h5 className="text-xl font-bold text-gray-900 dark:text-white">
                        Reading Lesson {lessonIndex + 1}
                      </h5>
                      <button
                        type="button"
                        onClick={() => removeReadingLesson(lessonIndex)}
                        className="px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-300 shadow-md hover:shadow-lg"
                      >
                        Remove Lesson
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Lesson Title <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={lesson.title}
                          onChange={(e) => updateReadingLesson(lessonIndex, 'title', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200 focus:scale-[1.01]"
                          placeholder="e.g., Daily Routine"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Level <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={lesson.level}
                          onChange={(e) => updateReadingLesson(lessonIndex, 'level', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200"
                          required
                        >
                          <option value="A1">A1 - Beginner</option>
                          <option value="A2">A2 - Elementary</option>
                          <option value="B1">B1 - Intermediate</option>
                          <option value="B2">B2 - Upper Intermediate</option>
                          <option value="C1">C1 - Advanced</option>
                          <option value="C2">C2 - Proficient</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Slug
                        </label>
                        <input
                          type="text"
                          value={lesson.slug}
                          onChange={(e) => updateReadingLesson(lessonIndex, 'slug', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200 focus:scale-[1.01]"
                          placeholder="daily-routine"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Category
                        </label>
                        <input
                          type="text"
                          value={lesson.category}
                          onChange={(e) => updateReadingLesson(lessonIndex, 'category', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200 focus:scale-[1.01]"
                          placeholder="e.g., Daily Life"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Estimated Read Time (minutes)
                        </label>
                        <input
                          type="number"
                          value={lesson.estimatedReadTime}
                          onChange={(e) => updateReadingLesson(lessonIndex, 'estimatedReadTime', parseInt(e.target.value) || 10)}
                          min="1"
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200 focus:scale-[1.01]"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Word Count
                        </label>
                        <input
                          type="number"
                          value={lesson.wordCount}
                          onChange={(e) => updateReadingLesson(lessonIndex, 'wordCount', parseInt(e.target.value) || 0)}
                          min="0"
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200 focus:scale-[1.01]"
                        />
                      </div>
                    </div>

                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Reading Content (English) <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        value={lesson.content}
                        onChange={(e) => updateReadingLesson(lessonIndex, 'content', e.target.value)}
                        rows="8"
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200 focus:scale-[1.01]"
                        placeholder="Enter the English reading text here..."
                        required
                      />
                    </div>

                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Translation (Persian)
                      </label>
                      <textarea
                        value={lesson.translation}
                        onChange={(e) => updateReadingLesson(lessonIndex, 'translation', e.target.value)}
                        rows="6"
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200 focus:scale-[1.01]"
                        placeholder="Enter the Persian translation here..."
                      />
                    </div>

                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Tags (comma separated)
                      </label>
                      <input
                        type="text"
                        value={lesson.tags?.join(', ') || ''}
                        onChange={(e) => updateReadingLesson(lessonIndex, 'tags', e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag))}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200 focus:scale-[1.01]"
                        placeholder="e.g., daily routine, present simple, habits"
                      />
                    </div>

                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Audio URL (optional)
                      </label>
                      <input
                        type="url"
                        value={lesson.audioUrl}
                        onChange={(e) => updateReadingLesson(lessonIndex, 'audioUrl', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200 focus:scale-[1.01]"
                        placeholder="https://example.com/audio.mp3"
                      />
                    </div>

                    {/* Vocabulary Section */}
                    <div className="mb-6">
                      <div className="flex justify-between items-center mb-4">
                        <label className="block text-lg font-semibold text-gray-900 dark:text-white">
                          Vocabulary
                        </label>
                        <button
                          type="button"
                          onClick={() => addVocabularyToReadingLesson(lessonIndex)}
                          className="px-3 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-300 text-sm"
                        >
                          + Add Vocabulary
                        </button>
                      </div>

                      {lesson.vocabulary && lesson.vocabulary.map((vocab, vocabIndex) => (
                        <div key={vocabIndex} className="border border-gray-300 dark:border-gray-600 rounded-lg p-4 mb-4">
                          <div className="flex justify-between items-center mb-3">
                            <h6 className="font-semibold text-gray-900 dark:text-white">
                              Vocabulary Item {vocabIndex + 1}
                            </h6>
                            <button
                              type="button"
                              onClick={() => removeVocabularyFromReadingLesson(lessonIndex, vocabIndex)}
                              className="text-red-600 hover:text-red-800 transition-colors"
                            >
                              Remove
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Word
                              </label>
                              <input
                                type="text"
                                value={vocab.word}
                                onChange={(e) => updateVocabularyInReadingLesson(lessonIndex, vocabIndex, 'word', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm transition-all duration-200 focus:scale-[1.01]"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Meaning
                              </label>
                              <input
                                type="text"
                                value={vocab.meaning}
                                onChange={(e) => updateVocabularyInReadingLesson(lessonIndex, vocabIndex, 'meaning', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm transition-all duration-200 focus:scale-[1.01]"
                                required
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Pronunciation
                              </label>
                              <input
                                type="text"
                                value={vocab.pronunciation}
                                onChange={(e) => updateVocabularyInReadingLesson(lessonIndex, vocabIndex, 'pronunciation', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm transition-all duration-200 focus:scale-[1.01]"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Example Sentence
                              </label>
                              <input
                                type="text"
                                value={vocab.example}
                                onChange={(e) => updateVocabularyInReadingLesson(lessonIndex, vocabIndex, 'example', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm transition-all duration-200 focus:scale-[1.01]"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Questions Section */}
                    <div className="mb-6">
                      <div className="flex justify-between items-center mb-4">
                        <label className="block text-lg font-semibold text-gray-900 dark:text-white">
                          Comprehension Questions
                        </label>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => addQuestionToReadingLesson(lessonIndex, 'multiple-choice')}
                            className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-300 text-sm"
                          >
                            + Multiple Choice
                          </button>
                          <button
                            type="button"
                            onClick={() => addQuestionToReadingLesson(lessonIndex, 'true-false')}
                            className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all duration-300 text-sm"
                          >
                            + True/False
                          </button>
                          <button
                            type="button"
                            onClick={() => addQuestionToReadingLesson(lessonIndex, 'short-answer')}
                            className="px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all duration-300 text-sm"
                          >
                            + Short Answer
                          </button>
                        </div>
                      </div>

                      {lesson.questions && lesson.questions.map((question, questionIndex) => (
                        <div key={question.id} className="border border-gray-300 dark:border-gray-600 rounded-lg p-4 mb-4">
                          <div className="flex justify-between items-center mb-3">
                            <h6 className="font-semibold text-gray-900 dark:text-white capitalize">
                              {question.type.replace('-', ' ')} Question
                            </h6>
                            <button
                              type="button"
                              onClick={() => removeQuestionFromReadingLesson(lessonIndex, questionIndex)}
                              className="text-red-600 hover:text-red-800 transition-colors"
                            >
                              Remove
                            </button>
                          </div>

                          <div className="mb-3">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              Question
                            </label>
                            <input
                              type="text"
                              value={question.question}
                              onChange={(e) => updateQuestionInReadingLesson(lessonIndex, questionIndex, 'question', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm transition-all duration-200 focus:scale-[1.01]"
                              required
                            />
                          </div>

                          {question.type === 'multiple-choice' && (
                            <div className="mb-3">
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Options
                              </label>
                              {question.options && question.options.map((option, optionIndex) => (
                                <div key={optionIndex} className="flex gap-2 mb-2">
                                  <input
                                    type="text"
                                    value={option}
                                    onChange={(e) => {
                                      const newOptions = [...question.options];
                                      newOptions[optionIndex] = e.target.value;
                                      updateQuestionInReadingLesson(lessonIndex, questionIndex, 'options', newOptions);
                                    }}
                                    className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm transition-all duration-200 focus:scale-[1.01]"
                                    placeholder={`Option ${optionIndex + 1}`}
                                    required
                                  />
                                </div>
                              ))}
                              <div className="mt-2">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                  Correct Answer (Index)
                                </label>
                                <select
                                  value={question.correctAnswer}
                                  onChange={(e) => updateQuestionInReadingLesson(lessonIndex, questionIndex, 'correctAnswer', parseInt(e.target.value))}
                                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm transition-all duration-200"
                                >
                                  {question.options && question.options.map((_, index) => (
                                    <option key={index} value={index}>Option {index + 1}</option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          )}

                          {question.type === 'true-false' && (
                            <div className="mb-3">
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Correct Answer
                              </label>
                              <select
                                value={question.correctAnswer}
                                onChange={(e) => updateQuestionInReadingLesson(lessonIndex, questionIndex, 'correctAnswer', parseInt(e.target.value))}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm transition-all duration-200"
                              >
                                <option value={0}>True</option>
                                <option value={1}>False</option>
                              </select>
                            </div>
                          )}

                          {question.type === 'short-answer' && (
                            <div className="mb-3">
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Correct Answer
                              </label>
                              <input
                                type="text"
                                value={question.correctAnswer}
                                onChange={(e) => updateQuestionInReadingLesson(lessonIndex, questionIndex, 'correctAnswer', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm transition-all duration-200 focus:scale-[1.01]"
                                required
                              />
                            </div>
                          )}

                          <div className="mb-3">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              Explanation
                            </label>
                            <textarea
                              value={question.explanation}
                              onChange={(e) => updateQuestionInReadingLesson(lessonIndex, questionIndex, 'explanation', e.target.value)}
                              rows="2"
                              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm transition-all duration-200 focus:scale-[1.01]"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              Points
                            </label>
                            <input
                              type="number"
                              value={question.points}
                              onChange={(e) => updateQuestionInReadingLesson(lessonIndex, questionIndex, 'points', parseInt(e.target.value) || 1)}
                              min="1"
                              className="w-20 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm transition-all duration-200 focus:scale-[1.01]"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addReadingLesson}
                  className="w-full px-6 py-4 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-xl hover:from-cyan-600 hover:to-blue-600 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center space-x-2 font-semibold text-lg"
                >
                  <span>➕</span>
                  <span>Add New Reading Lesson</span>
                </button>

                {/* Preview */}
                {readingLessons.length > 0 && (
                  <div className="border-t border-gray-200 dark:border-gray-700 pt-8">
                    <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                      📖 Reading Lessons Preview ({readingLessons.length})
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {readingLessons.map((lesson, index) => (
                        <div key={index} className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4 border border-gray-200 dark:border-gray-600 hover:shadow-md transition-all duration-200">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h5 className="font-semibold text-gray-900 dark:text-white">
                                {lesson.title || `Lesson ${index + 1}`}
                              </h5>
                              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                                {lesson.content?.substring(0, 100)}...
                              </p>
                              <div className="flex items-center gap-2 mt-2 text-xs text-gray-500 dark:text-gray-400">
                                <span>{lesson.level}</span>
                                <span>•</span>
                                <span>{lesson.estimatedReadTime} min read</span>
                                <span>•</span>
                                <span>{lesson.wordCount} words</span>
                                <span>•</span>
                                <span>{lesson.vocabulary?.length || 0} vocabulary</span>
                                <span>•</span>
                                <span>{lesson.questions?.length || 0} questions</span>
                              </div>
                            </div>
                            <span className="text-lg">📖</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Listening Tab */}
            {activeTab === 'listening' && (
              <div className="space-y-8 animate-fadeIn">
                <div className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl p-6">
                  <h4 className="font-semibold text-xl mb-2">
                    🎧 Listening Lessons
                  </h4>
                  <p className="text-emerald-100">
                    Create listening comprehension lessons with audio files, transcripts, vocabulary, and quizzes.
                  </p>
                </div>

                {listeningLessons.map((lesson, lessonIndex) => (
                  <div key={lessonIndex} className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-6 hover:shadow-xl transition-all duration-300">
                    <div className="flex justify-between items-center mb-6">
                      <h5 className="text-xl font-bold text-gray-900 dark:text-white">
                        Listening Lesson {lessonIndex + 1}
                      </h5>
                      <button
                        type="button"
                        onClick={() => removeListeningLesson(lessonIndex)}
                        className="px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-300 shadow-md hover:shadow-lg"
                      >
                        Remove Lesson
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Lesson Title <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={lesson.title}
                          onChange={(e) => updateListeningLesson(lessonIndex, 'title', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200 focus:scale-[1.01]"
                          placeholder="e.g., Daily Routine Listening"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Level
                        </label>
                        <select
                          value={lesson.level}
                          onChange={(e) => updateListeningLesson(lessonIndex, 'level', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200"
                        >
                          <option value="beginner">Beginner</option>
                          <option value="intermediate">Intermediate</option>
                          <option value="advanced">Advanced</option>
                        </select>
                      </div>
                    </div>

                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Description
                      </label>
                      <textarea
                        value={lesson.description}
                        onChange={(e) => updateListeningLesson(lessonIndex, 'description', e.target.value)}
                        rows="2"
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200 focus:scale-[1.01]"
                        placeholder="Brief description of this listening lesson..."
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Duration (seconds)
                        </label>
                        <input
                          type="number"
                          value={lesson.duration}
                          onChange={(e) => updateListeningLesson(lessonIndex, 'duration', parseInt(e.target.value) || 0)}
                          min="0"
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white shadow-sm transition-all duration-200 focus:scale-[1.01]"
                          placeholder="e.g., 180"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Audio File
                        </label>
                        <input
                          type="file"
                          accept="audio/*"
                          onChange={(e) => handleListeningAudioUpload(lessonIndex, e.target.files[0])}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all duration-200"
                        />
                        {lesson.audioFileName && (
                          <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                            Selected: {lesson.audioFileName}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Transcript
                      </label>
                      <textarea
                        value={lesson.transcript}
                        onChange={(e) => updateListeningLesson(lessonIndex, 'transcript', e.target.value)}
                        rows="6"
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white font-mono text-sm shadow-sm transition-all duration-200 focus:scale-[1.01]"
                        placeholder="Full transcript of the audio content..."
                      />
                    </div>

                    {/* Vocabulary Section for Listening */}
                    <div className="mb-6">
                      <div className="flex justify-between items-center mb-4">
                        <label className="block text-lg font-semibold text-gray-900 dark:text-white">
                          📚 Vocabulary
                        </label>
                        <button
                          type="button"
                          onClick={() => addVocabularyToListeningLesson(lessonIndex)}
                          className="px-3 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-300 text-sm"
                        >
                          + Add Vocabulary
                        </button>
                      </div>

                      {lesson.vocabulary && lesson.vocabulary.map((vocab, vocabIndex) => (
                        <div key={vocabIndex} className="border border-gray-300 dark:border-gray-600 rounded-lg p-4 mb-4">
                          <div className="flex justify-between items-center mb-3">
                            <h6 className="font-semibold text-gray-900 dark:text-white">
                              Vocabulary Item {vocabIndex + 1}
                            </h6>
                            <button
                              type="button"
                              onClick={() => removeVocabularyFromListeningLesson(lessonIndex, vocabIndex)}
                              className="text-red-600 hover:text-red-800 transition-colors"
                            >
                              Remove
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Word
                              </label>
                              <input
                                type="text"
                                value={vocab.word}
                                onChange={(e) => updateVocabularyInListeningLesson(lessonIndex, vocabIndex, 'word', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm transition-all duration-200 focus:scale-[1.01]"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Meaning
                              </label>
                              <input
                                type="text"
                                value={vocab.meaning}
                                onChange={(e) => updateVocabularyInListeningLesson(lessonIndex, vocabIndex, 'meaning', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm transition-all duration-200 focus:scale-[1.01]"
                                required
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Pronunciation
                              </label>
                              <input
                                type="text"
                                value={vocab.pronunciation}
                                onChange={(e) => updateVocabularyInListeningLesson(lessonIndex, vocabIndex, 'pronunciation', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm transition-all duration-200 focus:scale-[1.01]"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Example Sentence
                              </label>
                              <input
                                type="text"
                                value={vocab.example}
                                onChange={(e) => updateVocabularyInListeningLesson(lessonIndex, vocabIndex, 'example', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm transition-all duration-200 focus:scale-[1.01]"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Questions Section for Listening */}
                    <div className="mb-6">
                      <div className="flex justify-between items-center mb-4">
                        <label className="block text-lg font-semibold text-gray-900 dark:text-white">
                          ❓ Comprehension Questions
                        </label>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => addQuestionToListeningLesson(lessonIndex, 'multiple-choice')}
                            className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-300 text-sm"
                          >
                            + Multiple Choice
                          </button>
                          <button
                            type="button"
                            onClick={() => addQuestionToListeningLesson(lessonIndex, 'true-false')}
                            className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all duration-300 text-sm"
                          >
                            + True/False
                          </button>
                        </div>
                      </div>

                      {lesson.questions && lesson.questions.map((question, questionIndex) => (
                        <div key={question.id} className="border border-gray-300 dark:border-gray-600 rounded-lg p-4 mb-4">
                          <div className="flex justify-between items-center mb-3">
                            <h6 className="font-semibold text-gray-900 dark:text-white capitalize">
                              {question.type === 'multiple-choice' ? 'Multiple Choice' : 'True/False'} Question
                            </h6>
                            <button
                              type="button"
                              onClick={() => removeQuestionFromListeningLesson(lessonIndex, questionIndex)}
                              className="text-red-600 hover:text-red-800 transition-colors"
                            >
                              Remove
                            </button>
                          </div>

                          <div className="mb-3">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              Question Text
                            </label>
                            <input
                              type="text"
                              value={question.text}
                              onChange={(e) => updateQuestionInListeningLesson(lessonIndex, questionIndex, 'text', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm transition-all duration-200 focus:scale-[1.01]"
                              required
                            />
                          </div>

                          {question.type === 'multiple-choice' && (
                            <div className="mb-3">
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Options
                              </label>
                              {question.options.map((option, optionIndex) => (
                                <div key={optionIndex} className="flex gap-2 mb-2">
                                  <input
                                    type="text"
                                    value={option}
                                    onChange={(e) => {
                                      const newOptions = [...question.options];
                                      newOptions[optionIndex] = e.target.value;
                                      updateQuestionInListeningLesson(lessonIndex, questionIndex, 'options', newOptions);
                                    }}
                                    className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm transition-all duration-200 focus:scale-[1.01]"
                                    placeholder={`Option ${optionIndex + 1}`}
                                  />
                                </div>
                              ))}
                            </div>
                          )}

                          <div className="mb-3">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              Correct Answer
                            </label>
                            {question.type === 'multiple-choice' ? (
                              <select
                                value={question.correctAnswer}
                                onChange={(e) => updateQuestionInListeningLesson(lessonIndex, questionIndex, 'correctAnswer', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm transition-all duration-200"
                              >
                                <option value="">Select correct answer</option>
                                {question.options.map((option, idx) => (
                                  <option key={idx} value={option}>{option || `Option ${idx + 1}`}</option>
                                ))}
                              </select>
                            ) : (
                              <select
                                value={question.correctAnswer}
                                onChange={(e) => updateQuestionInListeningLesson(lessonIndex, questionIndex, 'correctAnswer', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm transition-all duration-200"
                              >
                                <option value="">Select correct answer</option>
                                <option value="True">True</option>
                                <option value="False">False</option>
                              </select>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addListeningLesson}
                  className="w-full px-6 py-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl hover:from-emerald-600 hover:to-teal-600 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center space-x-2 font-semibold text-lg"
                >
                  <span>➕</span>
                  <span>Add New Listening Lesson</span>
                </button>



{/* Preview */}
{listeningLessons.length > 0 && (
  <div className="border-t border-gray-200 dark:border-gray-700 pt-8">
    <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
      🎧 Listening Lessons Preview ({listeningLessons.length})
    </h4>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {listeningLessons.map((lesson, index) => (
        <div key={index} className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4 border border-gray-200 dark:border-gray-600 hover:shadow-md transition-all duration-200">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <h5 className="font-semibold text-gray-900 dark:text-white">
                {lesson.title || `Lesson ${index + 1}`}
              </h5>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                {lesson.description || 'No description'}
              </p>
              <div className="flex items-center gap-2 mt-2 text-xs text-gray-500 dark:text-gray-400 flex-wrap">
                <span className="capitalize">{lesson.level || 'intermediate'}</span>
                <span>•</span>
                <span>{Math.floor((lesson.duration || 0) / 60)} min</span>
                <span>•</span>
                <span>{lesson.vocabulary?.length || 0} vocabulary</span>
                <span>•</span>
                <span>{lesson.questions?.length || 0} questions</span>
                <span>•</span>
                {/* نمایش وضعیت فایل صوتی - اصلاح شده */}
                {lesson.audioFile ? (
                  <span className="text-green-600 dark:text-green-400 flex items-center gap-1">
                    <span>✅</span>
                    <span className="truncate max-w-[150px]">{lesson.audioFileName}</span>
                  </span>
                ) : lesson.audioUrl && lesson.audioUrl.startsWith('http') ? (
                  <span className="text-green-600 dark:text-green-400">✅ Audio URL</span>
                ) : (
                  <span className="text-red-600 dark:text-red-400">❌ No Audio</span>
                )}
              </div>
              {/* نمایش error اگر فایل انتخاب شده باشد اما مشکل داشته باشد */}
              {lesson.audioFile && lesson.audioFile.size === 0 && (
                <p className="text-xs text-red-500 mt-1">⚠️ Audio file is empty!</p>
              )}
            </div>
            <span className="text-2xl">🎧</span>
          </div>
        </div>
      ))}
    </div>
  </div>
)}
          
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex flex-col sm:flex-row justify-between pt-8 border-t border-gray-200 dark:border-gray-700 gap-4">
              <button
                type="button"
                onClick={() => navigate('/courses')}
                className="px-8 py-4 bg-gray-600 text-white rounded-xl hover:bg-gray-700 transition-all duration-300 shadow-lg hover:shadow-xl font-semibold flex items-center justify-center space-x-2"
              >
                <span>←</span>
                <span>Cancel</span>
              </button>

              <div className="flex flex-col sm:flex-row gap-4">
                {activeTab !== 'basic' && (
                  <button
                    type="button"
                    onClick={() => {
                      const tabs = ['basic', 'content', 'youtube', 'playlists', 'sections', 'speaking', 'writing', 'grammar', 'reading', 'listening'];
                      const currentIndex = tabs.indexOf(activeTab);
                      setActiveTab(tabs[currentIndex - 1]);
                    }}
                    className="px-8 py-4 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-300 shadow-lg font-semibold flex items-center justify-center space-x-2"
                  >
                    <span>←</span>
                    <span>Previous</span>
                  </button>
                )}
                
                {activeTab !== 'listening' && (
                  <button
                    type="button"
                    onClick={() => {
                      const tabs = ['basic', 'content', 'youtube', 'playlists', 'sections', 'speaking', 'writing', 'grammar', 'reading', 'listening'];
                      const currentIndex = tabs.indexOf(activeTab);
                      setActiveTab(tabs[currentIndex + 1]);
                    }}
                    className="px-8 py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 shadow-lg font-semibold flex items-center justify-center space-x-2"
                  >
                    <span>Next</span>
                    <span>→</span>
                  </button>
                )}
                
                {/* Show Create button on last tab */}
                {activeTab === 'listening' && (
                  <button
                    type="submit"
                    disabled={loading || serverStatus === 'disconnected'}
                    className="px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:from-green-600 hover:to-emerald-600 focus:outline-none focus:ring-4 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg font-semibold flex items-center justify-center space-x-2"
                  >
                    {loading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Creating Complete English Course...</span>
                      </>
                    ) : (
                      <>
                        <span className="text-2xl">🚀</span>
                        <span className="text-lg">Create Complete English Course</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* استایل‌های انیمیشن */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.4s ease-out;
        }

        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }

        .animate-pulse {
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      `}</style>
    </div>
  );
}





































































