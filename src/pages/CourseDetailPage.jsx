// src/pages/CourseDetailPage.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import VocabularyManager from "../components/VocabularyManager";
import { SpeakingProvider } from "../context/SpeakingContext";
import CourseSpeakingPanel from "../components/CourseSpeakingPanel";
import { WritingProvider } from '../context/WritingContext';
import CourseWritingPanel from '../components/CourseWritingPanel';
import StudentWritingExercise from '../components/StudentWritingExercise';

import { GrammarProvider } from '../context/GrammarContext';
import CourseGrammarPanel from '../components/CourseGrammarPanel';
import { ReadingProvider } from '../context/ReadingContext';
import { ListeningProvider } from '../context/ListeningContext';
import ListeningPanel from '../components/ListeningPanel';

const BASE_URL = "https://englishapp-bf4s.onrender.com";

// Reading Panel Component
const ReadingPanel = ({ lesson, onClose, enrolled }) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [showTranslation, setShowTranslation] = useState(false);

  if (!lesson) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {lesson.title}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
          >
            ✕
          </button>
        </div>

        <div className="p-6">
          {/* Reading Content */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Reading Content
              </h3>
              <button
                onClick={() => setShowTranslation(!showTranslation)}
                className="px-3 py-1 bg-blue-600 text-white rounded-lg text-sm"
              >
                {showTranslation ? 'Hide Translation' : 'Show Translation'}
              </button>
            </div>
            
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg mb-4">
              <p className="text-gray-800 dark:text-gray-200 whitespace-pre-line leading-relaxed">
                {lesson.content}
              </p>
            </div>

            {showTranslation && lesson.translation && (
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-700">
                <h4 className="font-semibold text-blue-800 dark:text-blue-300 mb-2">
                  Translation:
                </h4>
                <p className="text-blue-700 dark:text-blue-200 whitespace-pre-line">
                  {lesson.translation}
                </p>
              </div>
            )}
          </div>

          {/* Vocabulary */}
          {lesson.vocabulary && lesson.vocabulary.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                Vocabulary
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {lesson.vocabulary.map((vocab, index) => (
                  <div key={index} className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                    <div className="font-semibold text-gray-900 dark:text-white">
                      {vocab.word}
                    </div>
                    <div className="text-gray-600 dark:text-gray-300 text-sm">
                      {vocab.meaning}
                    </div>
                    {vocab.example && (
                      <div className="text-gray-500 dark:text-gray-400 text-sm italic mt-1">
                        "{vocab.example}"
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Questions */}
          {lesson.questions && lesson.questions.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Comprehension Questions ({currentQuestion + 1}/{lesson.questions.length})
              </h3>
              
              {lesson.questions.map((question, index) => (
                <div key={question.id} className={`mb-6 p-4 rounded-lg border ${
                  index === currentQuestion 
                    ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-700' 
                    : 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600'
                }`}>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-3">
                    {index + 1}. {question.question}
                  </h4>

                  {question.type === 'multiple-choice' && (
                    <div className="space-y-2">
                      {question.options.map((option, optIndex) => (
                        <label key={optIndex} className="flex items-center space-x-3 p-2 hover:bg-gray-50 dark:hover:bg-gray-600 rounded cursor-pointer">
                          <input
                            type="radio"
                            name={`question-${question.id}`}
                            value={optIndex}
                            checked={userAnswers[question.id] === optIndex}
                            onChange={() => setUserAnswers(prev => ({
                              ...prev,
                              [question.id]: optIndex
                            }))}
                            className="w-4 h-4 text-blue-600"
                          />
                          <span className="text-gray-700 dark:text-gray-300">{option}</span>
                        </label>
                      ))}
                    </div>
                  )}

                  {question.type === 'true-false' && (
                    <div className="flex space-x-4">
                      {['True', 'False'].map((option, optIndex) => (
                        <label key={optIndex} className="flex items-center space-x-2 p-2 hover:bg-gray-50 dark:hover:bg-gray-600 rounded cursor-pointer">
                          <input
                            type="radio"
                            name={`question-${question.id}`}
                            value={optIndex}
                            checked={userAnswers[question.id] === optIndex}
                            onChange={() => setUserAnswers(prev => ({
                              ...prev,
                              [question.id]: optIndex
                            }))}
                            className="w-4 h-4 text-blue-600"
                          />
                          <span className="text-gray-700 dark:text-gray-300">{option}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              <div className="flex justify-between mt-6">
                <button
                  onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
                  disabled={currentQuestion === 0}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg disabled:opacity-50 hover:bg-gray-700 transition-colors"
                >
                  Previous
                </button>
                <button
                  onClick={() => setCurrentQuestion(prev => Math.min(lesson.questions.length - 1, prev + 1))}
                  disabled={currentQuestion === lesson.questions.length - 1}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50 hover:bg-blue-700 transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Image Modal Component
const ImageModal = ({ image, onClose }) => {
  if (!image) return null;
  
  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div className="relative max-w-4xl max-h-full">
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors font-medium"
        >
          ✕ Close
        </button>
        <img
          src={image}
          alt="Full size"
          className="max-w-full max-h-screen object-contain rounded-lg"
          onClick={(e) => e.stopPropagation()}
        />
      </div>
    </div>
  );
};

export default function CourseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedImage, setSelectedImage] = useState(null);
  const [pdfErrors, setPdfErrors] = useState({});
  const [enrolled, setEnrolled] = useState(false);
  const [enrollmentLoading, setEnrollmentLoading] = useState(false);
  const [playingAudio, setPlayingAudio] = useState(null);
  const [dailyVocabulary, setDailyVocabulary] = useState([]);
  const [speakingTopics, setSpeakingTopics] = useState([]);
  const [writingExercises, setWritingExercises] = useState([]);
  const [grammarLessons, setGrammarLessons] = useState([]);
  const [readingLessons, setReadingLessons] = useState([]);
  const [listeningLessons, setListeningLessons] = useState([]);
  
  // New states for reading panel
  const [selectedReadingLesson, setSelectedReadingLesson] = useState(null);
  const [showReadingPanel, setShowReadingPanel] = useState(false);
  
  // New states for writing panel
  const [selectedWritingExercise, setSelectedWritingExercise] = useState(null);
  const [showWritingPanel, setShowWritingPanel] = useState(false);
  
  // New state for listening panel
  const [selectedListeningLesson, setSelectedListeningLesson] = useState(null);
  const [showCreateListeningForm, setShowCreateListeningForm] = useState(false);
  const [isCreatingListening, setIsCreatingListening] = useState(false);

  const userId = localStorage.getItem("userId");
  const userRole = localStorage.getItem("userRole");

  // Fetch listening lessons
  const fetchListeningLessons = useCallback(async (courseId) => {
    if (!courseId) return;
    
    try {
      const response = await axios.get(`${BASE_URL}/api/listening/course/${courseId}`);
      if (response.data.success) {
        const apiLessons = response.data.lessons || [];
        console.log(`📡 API returned ${apiLessons.length} listening lessons`);
        
        setListeningLessons(prev => {
          const existingIds = new Set(prev.map(l => l._id?.toString()).filter(id => id));
          const newLessons = apiLessons.filter(l => {
            const lessonId = l._id?.toString();
            return lessonId && !existingIds.has(lessonId);
          });
          const merged = [...prev, ...newLessons];
          console.log(`🎧 Final listening lessons: ${merged.length}`);
          return merged;
        });
      }
    } catch (error) {
      console.error('❌ Error fetching listening lessons:', error);
    }
  }, []);

  // Fetch course details
  useEffect(() => {
    const fetchCourse = async () => {
      try {
        console.log("🟡 Fetching course details for ID:", id);
        const res = await axios.get(`${BASE_URL}/api/courses/${id}`);
        console.log("✅ Course API response:", res.data);
        
        const courseData = res.data.course || res.data;
        
        if (!courseData) {
          throw new Error("Course data is null or undefined");
        }
        
        setCourse(courseData);
        
        // Extract speaking topics from ALL sections
        let allSpeakingTopics = [];
        if (courseData.sections && Array.isArray(courseData.sections)) {
          courseData.sections.forEach((section, sectionIndex) => {
            if (section.speakingTopics && Array.isArray(section.speakingTopics)) {
              section.speakingTopics.forEach((topic, topicIndex) => {
                if (topic && (topic.title || topic.question)) {
                  allSpeakingTopics.push({
                    ...topic,
                    id: topic._id || topic.id || `section-${sectionIndex}-topic-${topicIndex}`,
                    title: topic.title || `Topic ${topicIndex + 1}`,
                    question: topic.question || topic.prompt || 'No question provided',
                    duration: topic.duration || 120,
                    level: topic.level || 'beginner',
                    prompt: topic.prompt || '',
                    vocabulary: topic.vocabulary || [],
                    tips: topic.tips || [],
                    sectionTitle: section.title,
                    sectionIndex: sectionIndex
                  });
                }
              });
            }
          });
        }
        
        setSpeakingTopics(allSpeakingTopics);

        // Extract writing exercises from ALL sections with ALL educational fields
        let allWritingExercises = [];
        if (courseData.sections && Array.isArray(courseData.sections)) {
          courseData.sections.forEach((section, sectionIndex) => {
            if (section.writingExercises && Array.isArray(section.writingExercises)) {
              section.writingExercises.forEach((exercise, exerciseIndex) => {
                if (exercise && (exercise.title || exercise.prompt)) {
                  allWritingExercises.push({
                    ...exercise,
                    id: exercise._id || exercise.id || `section-${sectionIndex}-exercise-${exerciseIndex}`,
                    _id: exercise._id,
                    title: exercise.title || `Writing Exercise ${exerciseIndex + 1}`,
                    prompt: exercise.prompt || 'No prompt provided',
                    wordLimit: exercise.wordLimit || 200,
                    hints: exercise.hints || [],
                    difficulty: exercise.difficulty || 'medium',
                    duration: exercise.duration || 30,
                    focus: exercise.focus || '',
                    listeningContent: exercise.listeningContent || '',
                    audioUrl: exercise.audioUrl || '',
                    vocabulary: exercise.vocabulary || [],
                    keyPoints: exercise.keyPoints || [],
                    sectionTitle: section.title,
                    sectionIndex: sectionIndex,
                    // New educational fields
                    learningObjective: exercise.learningObjective || '',
                    warmUpQuestion: exercise.warmUpQuestion || '',
                    textType: exercise.textType || 'Essay',
                    level: exercise.level || 'B1',
                    modelText: exercise.modelText || '',
                    modelAnalysis: exercise.modelAnalysis || '',
                    teacherModelAnswer: exercise.teacherModelAnswer || '',
                    usefulVocabulary: exercise.usefulVocabulary || [],
                    structureTemplate: exercise.structureTemplate || '',
                    controlledPractice: exercise.controlledPractice || '',
                    selfChecklist: exercise.selfChecklist || [],
                    commonMistakes: exercise.commonMistakes || [],
                    homeworkTask: exercise.homeworkTask || '',
                    resources: exercise.resources || [],
                    completed: exercise.completed || false,
                    lastAttempt: exercise.lastAttempt || null
                  });
                }
              });
            }
          });
        }
        setWritingExercises(allWritingExercises);
        console.log('✍️ Writing exercises found with full educational content:', allWritingExercises.length);
        console.log('🔍 FULL writing exercise data from server:', JSON.stringify(allWritingExercises[0], null, 2));
        // Extract grammar lessons from ALL sections
        let allGrammarLessons = [];
        if (courseData.sections && Array.isArray(courseData.sections)) {
          courseData.sections.forEach((section, sectionIndex) => {
            if (section.grammarLessons && Array.isArray(section.grammarLessons)) {
              section.grammarLessons.forEach((lesson, lessonIndex) => {
                if (lesson && lesson.title) {
                  const lessonId = lesson._id || lesson.id || `section-${sectionIndex}-lesson-${lessonIndex}`;
                  
                  allGrammarLessons.push({
                    ...lesson,
                    id: lessonId,
                    _id: lessonId,
                    title: lesson.title || `Grammar Lesson ${lessonIndex + 1}`,
                    slug: lesson.slug || `grammar-lesson-${lessonIndex + 1}`,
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
                    })),
                    sectionTitle: section.title,
                    sectionIndex: sectionIndex
                  });
                }
              });
            }
          });
        }
        
        setGrammarLessons(allGrammarLessons);

        // Extract reading lessons from ALL sections
        let allReadingLessons = [];
        if (courseData.sections && Array.isArray(courseData.sections)) {
          courseData.sections.forEach((section, sectionIndex) => {
            if (section.readingLessons && Array.isArray(section.readingLessons)) {
              section.readingLessons.forEach((lesson, lessonIndex) => {
                if (lesson && lesson.title) {
                  const lessonId = lesson._id || lesson.id || `section-${sectionIndex}-reading-${lessonIndex}`;
                  
                  allReadingLessons.push({
                    ...lesson,
                    id: lessonId,
                    _id: lessonId,
                    title: lesson.title || `Reading Lesson ${lessonIndex + 1}`,
                    slug: lesson.slug || `reading-lesson-${lessonIndex + 1}`,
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
                    sectionTitle: section.title,
                    sectionIndex: sectionIndex,
                    order: lesson.order || lessonIndex
                  });
                }
              });
            }
          });
        }
        
        setReadingLessons(allReadingLessons);

        // Extract listening lessons from ALL sections
        let allListeningLessons = [];
        if (courseData.sections && Array.isArray(courseData.sections)) {
          courseData.sections.forEach((section, sectionIndex) => {
            if (section.listeningLessons && Array.isArray(section.listeningLessons)) {
              section.listeningLessons.forEach((lesson, lessonIndex) => {
                if (lesson && lesson.title) {
                  allListeningLessons.push({
                    ...lesson,
                    id: lesson._id || lesson.id,
                    _id: lesson._id,
                    title: lesson.title,
                    description: lesson.description || '',
                    level: lesson.level || 'intermediate',
                    duration: lesson.duration || 0,
                    audioUrl: lesson.audioUrl || '',
                    transcript: lesson.transcript || '',
                    vocabulary: lesson.vocabulary || [],
                    questions: lesson.questions || [],
                    sectionTitle: section.title,
                    sectionIndex: sectionIndex
                  });
                }
              });
            }
          });
        }

        // Only show lessons with valid audioUrl
        const validListeningLessons = allListeningLessons.filter(lesson => 
          lesson.audioUrl && lesson.audioUrl.trim() !== '' && !lesson.audioUrl.startsWith('blob:')
        );
        setListeningLessons(validListeningLessons);

        // Check enrollment
        if (userId && courseData.learners && Array.isArray(courseData.learners)) {
          const isEnrolled = courseData.learners.some(learner => {
            if (typeof learner === 'object') {
              return learner.user === userId || learner.user?._id === userId;
            }
            return learner === userId;
          });
          setEnrolled(isEnrolled);
          console.log("📚 Enrollment status:", isEnrolled);
        }

      } catch (err) {
        console.error("❌ Error fetching course:", err);
        setError("Error loading course details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchCourse();
    } else {
      setError("Course ID is missing");
      setLoading(false);
    }
  }, [id, userId, fetchListeningLessons]);

  // Get full file URL with proper encoding
  const getFileUrl = (filePath) => {
    if (!filePath) return '';
    
    if (filePath.startsWith('http')) return filePath;
    
    if (filePath.startsWith('/uploads')) {
      return `${BASE_URL}${filePath}`;
    }
    
    return `${BASE_URL}/uploads/${filePath}`;
  };

  // Handle enrollment
  const handleEnrollment = async () => {
    if (!userId) {
      alert("Please log in to enroll in this course");
      return;
    }

    setEnrollmentLoading(true);
    try {
      const res = await axios.post(`${BASE_URL}/api/courses/${id}/enroll`, {
        userId
      });

      if (res.data.success) {
        setEnrolled(true);
        setCourse(prev => ({
          ...prev,
          learners: [...(prev.learners || []), { user: userId, enrolledAt: new Date() }]
        }));
        alert("Successfully enrolled in the course!");
      }
    } catch (err) {
      console.error("Enrollment error:", err);
      alert("Error enrolling in course");
    } finally {
      setEnrollmentLoading(false);
    }
  };

  // Play audio function
  const playAudio = async (audioUrl) => {
    console.log("🎵 Attempting to play audio:", audioUrl);
    
    if (playingAudio) {
      playingAudio.pause();
      setPlayingAudio(null);
    }

    const fullAudioUrl = getFileUrl(audioUrl);
    console.log("🎵 Full audio URL:", fullAudioUrl);

    try {
      const audio = new Audio(fullAudioUrl);
      
      audio.onloadeddata = () => {
        console.log("✅ Audio loaded successfully");
        audio.play().then(() => {
          setPlayingAudio(audio);
          console.log("🎵 Audio playback started");
        }).catch(error => {
          console.error("❌ Audio play failed:", error);
          alert("Cannot play audio. Please check if the file exists.");
        });
      };
      
      audio.onerror = (e) => {
        console.error("❌ Audio loading error:", e);
        alert("Error loading audio file. Please try downloading it instead.");
      };
      
      audio.onended = () => {
        console.log("✅ Audio playback completed");
        setPlayingAudio(null);
      };

    } catch (error) {
      console.error("❌ Audio initialization error:", error);
      alert("Error initializing audio player.");
    }
  };

  const stopAudio = () => {
    if (playingAudio) {
      playingAudio.pause();
      playingAudio.currentTime = 0;
      setPlayingAudio(null);
    }
  };

  // YouTube helper functions
  const getYouTubeVideoId = (url) => {
    if (!url) return null;
    
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/,
      /youtube\.com\/embed\/([^?]+)/,
      /youtube\.com\/v\/([^?]+)/
    ];
    
    for (let pattern of patterns) {
      const match = url.match(pattern);
      if (match && match[1]) {
        return match[1];
      }
    }
    return null;
  };

  const getPlaylistId = (url) => {
    if (!url) return null;
    const match = url.match(/[&?]list=([^&]+)/);
    return match ? match[1] : null;
  };

  const isPlaylistUrl = (url) => {
    return url && (url.includes('list=') || url.includes('/playlist'));
  };

  const isYouTubeUrl = (url) => {
    return url && (url.includes('youtube.com') || url.includes('youtu.be'));
  };

  const getYouTubeEmbedUrl = (url) => {
    if (!url) return null;
    
    console.log('🎬 Processing YouTube URL:', url);
    
    let videoId = null;
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&?#]+)/,
      /youtube\.com\/embed\/([^?]+)/,
      /youtube\.com\/v\/([^?]+)/,
      /youtube\.com\/shorts\/([^?]+)/
    ];
    
    for (let pattern of patterns) {
      const match = url.match(pattern);
      if (match && match[1]) {
        videoId = match[1];
        break;
      }
    }
    
    if (!videoId) {
      console.error('❌ Could not extract video ID from URL:', url);
      return null;
    }
    
    console.log('✅ Extracted video ID:', videoId);
    
    let playlistId = null;
    const playlistMatch = url.match(/[&?]list=([^&?#]+)/);
    if (playlistMatch && playlistMatch[1]) {
      playlistId = playlistMatch[1];
      console.log('✅ Found playlist ID:', playlistId);
    }
    
    let embedUrl = `https://www.youtube.com/embed/${videoId}`;
    const params = new URLSearchParams();
    params.set('rel', '0');
    params.set('modestbranding', '1');
    params.set('playsinline', '1');
    params.set('enablejsapi', '1');
    params.set('origin', window.location.origin);
    
    if (playlistId) {
      params.set('list', playlistId);
    }
    
    embedUrl += `?${params.toString()}`;
    console.log('🎬 Generated embed URL:', embedUrl);
    return embedUrl;
  };

  // Check if this is a seed course
  const isSeedCourse = () => {
    return course && 
           course.externalLinks && 
           course.externalLinks.length > 0 && 
           (!course.sections || course.sections.length === 0);
  };

  const hasExternalLinks = () => {
    return course && course.externalLinks && course.externalLinks.length > 0;
  };

  const getLinkType = (url) => {
    if (!url) return 'Website';
    if (isYouTubeUrl(url)) return 'YouTube';
    if (url.includes('edx.org')) return 'edX';
    if (url.includes('coursera.org')) return 'Coursera';
    if (url.includes('futurelearn.com')) return 'FutureLearn';
    if (url.includes('alison.com')) return 'Alison';
    if (url.includes('duolingo.com')) return 'Duolingo';
    if (url.includes('britishcouncil.org')) return 'British Council';
    if (url.includes('bbc.co.uk')) return 'BBC Learning';
    return 'Course Website';
  };

  const handlePdfError = (resourceIndex) => {
    setPdfErrors(prev => ({
      ...prev,
      [resourceIndex]: true
    }));
  };

  const handleStartReading = (lesson) => {
    setSelectedReadingLesson(lesson);
    setShowReadingPanel(true);
  };

  const handleStartWriting = (exercise) => {
    console.log('✍️ Starting writing exercise:', exercise);
    
    const fullExercise = {
      ...exercise,
      _id: exercise._id || exercise.id,
      prompt: exercise.prompt || exercise.mainTaskTopic || 'No prompt provided',
      hints: exercise.hints || [],
      wordLimit: exercise.wordLimit || 200,
      duration: exercise.duration || 30,
      level: exercise.level || 'B1'
    };
    
    setSelectedWritingExercise(fullExercise);
    setShowWritingPanel(true);
  };

  const handleCloseWritingPanel = () => {
    setShowWritingPanel(false);
    setSelectedWritingExercise(null);
  };

  // Check content availability
  const hasSpeakingTopics = speakingTopics && speakingTopics.length > 0;
  const hasWritingExercises = writingExercises && writingExercises.length > 0;
  const hasGrammarLessons = grammarLessons && grammarLessons.length > 0;
  const hasReadingLessons = readingLessons && readingLessons.length > 0;
  const hasListeningLessons = listeningLessons && listeningLessons.length > 0;
  const hasCurriculum = course && course.sections && course.sections.length > 0;
  const hasYouTubeVideos = course && course.youtubeUrls && course.youtubeUrls.length > 0;
  const hasAudio = course && course.sections && course.sections.some(section => 
    section.audios && section.audios.length > 0
  );
  const hasDocuments = course && course.sections && course.sections.some(section => 
    section.pdfs && section.pdfs.length > 0
  );
  const hasVideos = course && course.sections && course.sections.some(section => 
    section.videos && section.videos.length > 0
  );

  // RENDER CURRICULUM PREVIEW (for non-enrolled users)
  const renderCurriculumPreview = () => {
    if (!course || !course.sections) {
      return (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <div className="text-6xl mb-4">📚</div>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            {!course ? "Loading course..." : "No curriculum available for this course"}
          </p>
        </div>
      );
    }

    const allSections = course.sections;
    
    if (allSections.length === 0) {
      return (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <div className="text-6xl mb-4">📚</div>
          <p className="text-gray-600 dark:text-gray-400 text-lg">No curriculum available for this course</p>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">📚 Course Curriculum (Preview)</h2>
          <div className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-full text-sm">
            🔒 Enroll to access all content
          </div>
        </div>

        <div className="space-y-4">
          {allSections.map((section, sectionIndex) => (
            <div key={sectionIndex} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="bg-gray-50 dark:bg-gray-700/50 px-6 py-4 border-b border-gray-200 dark:border-gray-600">
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                      <span className="text-gray-500 dark:text-gray-400 text-sm font-normal mr-2">
                        Section {sectionIndex + 1}
                      </span>
                      {section.title || `Section ${sectionIndex + 1}`}
                    </h3>
                    {section.description && (
                      <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">{section.description}</p>
                    )}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {section.videos?.length || 0} videos • 
                    {section.audios?.length || 0} audio • 
                    {section.pdfs?.length || 0} documents
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {section.videos && section.videos.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                      <span>🎥</span>
                      Videos ({section.videos.length})
                    </h4>
                    <div className="space-y-2">
                      {section.videos.slice(0, 3).map((video, videoIndex) => (
                        <div key={videoIndex} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                          <div className="flex items-center gap-3">
                            <div className="text-lg">▶️</div>
                            <div>
                              <h5 className="font-medium text-gray-900 dark:text-white">{video.title}</h5>
                              <span className="text-sm text-gray-500 dark:text-gray-400">
                                Video • {video.duration || 'N/A'}
                              </span>
                            </div>
                          </div>
                          <span className="text-gray-400 text-xl">🔒</span>
                        </div>
                      ))}
                      {section.videos.length > 3 && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-2">
                          +{section.videos.length - 3} more videos
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {section.pdfs && section.pdfs.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                      <span>📄</span>
                      Documents ({section.pdfs.length})
                    </h4>
                    <div className="space-y-2">
                      {section.pdfs.slice(0, 2).map((pdf, pdfIndex) => (
                        <div key={pdfIndex} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                          <div className="flex items-center gap-3">
                            <div className="text-lg">📕</div>
                            <div>
                              <h5 className="font-medium text-gray-900 dark:text-white">{pdf.title}</h5>
                              <span className="text-sm text-gray-500 dark:text-gray-400">
                                PDF Document
                              </span>
                            </div>
                          </div>
                          <span className="text-gray-400 text-xl">🔒</span>
                        </div>
                      ))}
                      {section.pdfs.length > 2 && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-2">
                          +{section.pdfs.length - 2} more documents
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {(section.speakingTopics?.length > 0 || section.writingExercises?.length > 0 || 
                  section.grammarLessons?.length > 0 || section.readingLessons?.length > 0 ||
                  section.listeningLessons?.length > 0) && (
                  <div className="text-center py-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg border border-dashed border-blue-300 dark:border-blue-700">
                    <div className="text-2xl mb-2">🔓</div>
                    <p className="text-gray-700 dark:text-gray-300 font-medium">
                      {section.speakingTopics?.length > 0 && `🎤 ${section.speakingTopics.length} Speaking • `}
                      {section.writingExercises?.length > 0 && `✍️ ${section.writingExercises.length} Writing • `}
                      {section.grammarLessons?.length > 0 && `📚 ${section.grammarLessons.length} Grammar • `}
                      {section.readingLessons?.length > 0 && `📖 ${section.readingLessons.length} Reading • `}
                      {section.listeningLessons?.length > 0 && `🎧 ${section.listeningLessons.length} Listening`}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      Enroll to unlock these interactive exercises
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="text-center py-8">
          <button
            onClick={handleEnrollment}
            disabled={enrollmentLoading}
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-300 hover:scale-105"
          >
            {enrollmentLoading ? 'Enrolling...' : '🎓 Enroll Now to Access Full Curriculum'}
          </button>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-3">
            Enroll to unlock all videos, documents, speaking, writing, grammar, reading and listening exercises
          </p>
        </div>
      </div>
    );
  };

  // RENDER FULL CURRICULUM (for enrolled users)
  const renderCurriculumFull = () => {
    if (!course || !course.sections) {
      return (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <div className="text-6xl mb-4">📚</div>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            {!course ? "Loading course..." : "No curriculum available for this course"}
          </p>
        </div>
      );
    }

    const allSections = course.sections;
    
    if (allSections.length === 0) {
      return (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <div className="text-6xl mb-4">📚</div>
          <p className="text-gray-600 dark:text-gray-400 text-lg">No curriculum available for this course</p>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">📚 Course Curriculum</h2>
          <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
            <span>{allSections.length} Sections</span>
            <span>•</span>
            <span>
              {allSections.reduce((total, section) => 
                total + (section.videos?.length || 0) + (section.pdfs?.length || 0) + 
                (section.audios?.length || 0) + (section.slides?.length || 0) + 
                (section.vocabularies?.length || 0) + (section.speakingTopics?.length || 0) + 
                (section.writingExercises?.length || 0) + (section.grammarLessons?.length || 0) +
                (section.readingLessons?.length || 0) + (section.listeningLessons?.length || 0), 0)
              } Items
            </span>
          </div>
        </div>

        <div className="space-y-4">
          {allSections.map((section, sectionIndex) => (
            <div key={sectionIndex} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all duration-300">
              <div className="bg-gray-50 dark:bg-gray-700/50 px-6 py-4 border-b border-gray-200 dark:border-gray-600">
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                      <span className="text-gray-500 dark:text-gray-400 text-sm font-normal mr-2">
                        Section {sectionIndex + 1}
                      </span>
                      {section.title || `Section ${sectionIndex + 1}`}
                    </h3>
                    {section.description && (
                      <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">{section.description}</p>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                        section.sectionType === 'grammar' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                        section.sectionType === 'writing' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' :
                        section.sectionType === 'listening' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                        section.sectionType === 'speaking' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                        section.sectionType === 'pronunciation' ? 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200' :
                        section.sectionType === 'vocabulary' ? 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200' :
                        section.sectionType === 'reading' ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200' :
                        'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                      }`}>
                        {section.sectionType || 'content'}
                      </span>
                    </div>
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {section.videos?.length || 0} videos • 
                    {section.audios?.length || 0} audio • 
                    {section.pdfs?.length || 0} documents •
                    {section.slides?.length || 0} slides •
                    {section.vocabularies?.length || 0} vocabulary •
                    {section.speakingTopics?.length || 0} speaking •
                    {section.writingExercises?.length || 0} writing •
                    {section.grammarLessons?.length || 0} grammar •
                    {section.readingLessons?.length || 0} reading •
                    {section.listeningLessons?.length || 0} listening
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {section.videos && section.videos.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                      <span>🎥</span>
                      Videos ({section.videos.length})
                    </h4>
                    <div className="space-y-2">
                      {section.videos.map((video, videoIndex) => (
                        <div key={videoIndex} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="text-lg">▶️</div>
                            <div>
                              <h5 className="font-medium text-gray-900 dark:text-white">{video.title}</h5>
                              <span className="text-sm text-gray-500 dark:text-gray-400">
                                Video • {video.duration || 'N/A'} • {video.fileSize || 'N/A'}
                              </span>
                            </div>
                          </div>
                          <a 
                            href={getFileUrl(video.videoUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors font-medium"
                          >
                            Watch
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {section.pdfs && section.pdfs.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                      <span>📄</span>
                      Documents ({section.pdfs.length})
                    </h4>
                    <div className="space-y-2">
                      {section.pdfs.map((pdf, pdfIndex) => (
                        <div key={pdfIndex} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="text-lg">📕</div>
                            <div>
                              <h5 className="font-medium text-gray-900 dark:text-white">{pdf.title}</h5>
                              <span className="text-sm text-gray-500 dark:text-gray-400">
                                PDF Document • {pdf.fileSize || 'N/A'}
                              </span>
                            </div>
                          </div>
                          <a 
                            href={getFileUrl(pdf.pdfUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors font-medium"
                          >
                            View
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {section.audios && section.audios.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                      <span>🎵</span>
                      Audio Files ({section.audios.length})
                    </h4>
                    <div className="space-y-2">
                      {section.audios.map((audio, audioIndex) => (
                        <div key={audioIndex} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="text-lg">🎧</div>
                            <div>
                              <h5 className="font-medium text-gray-900 dark:text-white">{audio.title}</h5>
                              <span className="text-sm text-gray-500 dark:text-gray-400">
                                Audio • {audio.duration || 'N/A'} • {audio.fileSize || 'N/A'}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => playAudio(audio.audioUrl)}
                              className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors font-medium"
                            >
                              {playingAudio && playingAudio.src === getFileUrl(audio.audioUrl) ? '⏸️ Pause' : '▶️ Play'}
                            </button>
                            <a 
                              href={getFileUrl(audio.audioUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors font-medium"
                              download
                            >
                              Download
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {section.slides && section.slides.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                      <span>📊</span>
                      Slides ({section.slides.length})
                    </h4>
                    <div className="space-y-2">
                      {section.slides.map((slide, slideIndex) => (
                        <div key={slideIndex} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="text-lg">📈</div>
                            <div>
                              <h5 className="font-medium text-gray-900 dark:text-white">{slide.title}</h5>
                              <span className="text-sm text-gray-500 dark:text-gray-400">
                                Presentation • {slide.slideCount || 'N/A'} slides
                              </span>
                            </div>
                          </div>
                          <a 
                            href={getFileUrl(slide.slideUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors font-medium"
                          >
                            View
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {section.vocabularies && section.vocabularies.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                      <span>📖</span>
                      Vocabulary ({section.vocabularies.length})
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {section.vocabularies.map((vocab, vocabIndex) => (
                        <div key={vocabIndex} className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg border border-blue-200 dark:border-blue-700 p-4">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h5 className="font-semibold text-gray-900 dark:text-white">{vocab.word}</h5>
                              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{vocab.meaning}</p>
                              {vocab.pronunciation && (
                                <p className="text-xs text-gray-500 dark:text-gray-500 font-mono mt-1">
                                  {vocab.pronunciation}
                                </p>
                              )}
                              {vocab.example && (
                                <p className="text-sm text-gray-600 dark:text-gray-400 italic mt-2 border-l-4 border-purple-500 pl-3 py-1">
                                  "{vocab.example}"
                                </p>
                              )}
                            </div>
                            {vocab.audioUrl && (
                              <button
                                onClick={() => playAudio(vocab.audioUrl)}
                                className="ml-2 p-2 bg-green-600 text-white rounded-full hover:bg-green-700 transition-colors"
                              >
                                {playingAudio && playingAudio.src === getFileUrl(vocab.audioUrl) ? '⏸️' : '🔊'}
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {section.speakingTopics && section.speakingTopics.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                      <span>🎤</span>
                      Speaking Practice ({section.speakingTopics.length})
                    </h4>
                    <div className="space-y-2">
                      {section.speakingTopics.map((topic, topicIndex) => (
                        <div key={topicIndex} className="flex items-center justify-between p-3 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg border border-purple-200 dark:border-purple-700 hover:bg-purple-100 dark:hover:bg-purple-700 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="text-lg">🎤</div>
                            <div>
                              <h5 className="font-medium text-gray-900 dark:text-white">{topic.title}</h5>
                              <span className="text-sm text-gray-600 dark:text-gray-400">
                                Speaking Exercise • {Math.floor(topic.duration / 60)} min • {topic.level}
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={() => setActiveTab("speaking")}
                            className="px-4 py-2 bg-purple-600 text-white text-sm rounded-lg hover:bg-purple-700 transition-colors font-medium"
                          >
                            Practice
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {section.writingExercises && section.writingExercises.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                      <span>✍️</span>
                      Writing Practice ({section.writingExercises.length})
                    </h4>
                    <div className="space-y-2">
                      {section.writingExercises.map((exercise, exerciseIndex) => (
                        <div key={exerciseIndex} className="flex items-center justify-between p-3 bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-lg border border-orange-200 dark:border-orange-700 hover:bg-orange-100 dark:hover:bg-orange-700 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="text-lg">✍️</div>
                            <div>
                              <h5 className="font-medium text-gray-900 dark:text-white">{exercise.title}</h5>
                              <span className="text-sm text-gray-600 dark:text-gray-400">
                                Writing Exercise • {exercise.wordLimit} words • {exercise.difficulty}
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={() => handleStartWriting(exercise)}
                            className="px-4 py-2 bg-orange-600 text-white text-sm rounded-lg hover:bg-orange-700 transition-colors font-medium"
                          >
                            Practice
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {section.grammarLessons && section.grammarLessons.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                      <span>📚</span>
                      Grammar Lessons ({section.grammarLessons.length})
                    </h4>
                    <div className="space-y-2">
                      {section.grammarLessons.map((lesson, lessonIndex) => (
                        <div key={lessonIndex} className="flex items-center justify-between p-3 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-lg border border-green-200 dark:border-green-700 hover:bg-green-100 dark:hover:bg-green-700 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="text-lg">📚</div>
                            <div>
                              <h5 className="font-medium text-gray-900 dark:text-white">{lesson.title}</h5>
                              <span className="text-sm text-gray-600 dark:text-gray-400">
                                Grammar Lesson • {lesson.level} • {lesson.estimatedDuration} min
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={() => setActiveTab("grammar")}
                            className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors font-medium"
                          >
                            Learn
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {section.readingLessons && section.readingLessons.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                      <span>📖</span>
                      Reading Lessons ({section.readingLessons.length})
                    </h4>
                    <div className="space-y-2">
                      {section.readingLessons.map((lesson, lessonIndex) => (
                        <div key={lessonIndex} className="flex items-center justify-between p-3 bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 rounded-lg border border-indigo-200 dark:border-indigo-700 hover:bg-indigo-100 dark:hover:bg-indigo-700 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="text-lg">📖</div>
                            <div>
                              <h5 className="font-medium text-gray-900 dark:text-white">{lesson.title}</h5>
                              <span className="text-sm text-gray-600 dark:text-gray-400">
                                Reading Lesson • {lesson.level} • {lesson.estimatedReadTime} min read
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={() => handleStartReading(lesson)}
                            className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                          >
                            Read
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {section.listeningLessons && section.listeningLessons.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                      <span>🎧</span>
                      Listening Lessons ({section.listeningLessons.length})
                    </h4>
                    <div className="space-y-2">
                      {section.listeningLessons.map((lesson, lessonIndex) => (
                        <div key={lessonIndex} className="flex items-center justify-between p-3 bg-gradient-to-r from-green-50 to-teal-50 dark:from-green-900/20 dark:to-teal-900/20 rounded-lg border border-green-200 dark:border-green-700 hover:bg-green-100 dark:hover:bg-green-700 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="text-lg">🎧</div>
                            <div>
                              <h5 className="font-medium text-gray-900 dark:text-white">{lesson.title}</h5>
                              <span className="text-sm text-gray-600 dark:text-gray-400">
                                Listening Lesson • {lesson.level} • {Math.floor((lesson.duration || 0) / 60)} min
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              localStorage.setItem('currentCourseId', course._id);
                              setSelectedListeningLesson(lesson);
                            }}
                            className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors font-medium"
                          >
                            Listen
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Render vocabulary tab
  const renderVocabularyTab = () => {
    if (!enrolled) {
      return (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <div className="text-6xl mb-4">🔒</div>
          <p className="text-gray-600 dark:text-gray-400 text-lg mb-4">
            Please enroll in this course to access daily vocabulary
          </p>
          <button
            onClick={handleEnrollment}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg transition-colors font-semibold"
          >
            Enroll Now
          </button>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl p-6">
          <h2 className="text-2xl font-bold mb-2">📚 Daily Vocabulary</h2>
          <p className="text-purple-100">
            Learn new English words every day to improve your language skills
          </p>
        </div>

        <VocabularyManager 
          onVocabularyUpdate={setDailyVocabulary}
        />

        {renderCourseVocabulary()}
      </div>
    );
  };

  const renderCourseVocabulary = () => {
    if (!course || !course.sections) return null;

    const allVocabularies = [];
    
    course.sections.forEach(section => {
      if (section.vocabularies && section.vocabularies.length > 0) {
        section.vocabularies.forEach(vocab => {
          allVocabularies.push({
            ...vocab,
            section: section.title
          });
        });
      }
    });

    if (allVocabularies.length === 0) return null;

    return (
      <div className="mt-8">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          📖 Course Vocabulary ({allVocabularies.length} words)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {allVocabularies.map((vocab, index) => (
            <div key={index} className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg border border-blue-200 dark:border-blue-700 p-4">
              <div className="flex justify-between items-start mb-3">
                <h4 className="font-semibold text-gray-900 dark:text-white text-lg">
                  {vocab.word}
                </h4>
                <span className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 px-2 py-1 rounded-full">
                  {vocab.section}
                </span>
              </div>
              
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">
                {vocab.meaning}
              </p>
              
              {vocab.pronunciation && (
                <p className="text-gray-500 dark:text-gray-500 text-xs font-mono mb-2">
                  {vocab.pronunciation}
                </p>
              )}
              
              {vocab.example && (
                <p className="text-gray-600 dark:text-gray-400 text-sm italic border-l-4 border-purple-500 pl-3 py-1">
                  "{vocab.example}"
                </p>
              )}
              
              {vocab.audioUrl && (
                <div className="mt-3 flex justify-end">
                  <button
                    onClick={() => playAudio(vocab.audioUrl)}
                    className="p-2 bg-green-600 text-white rounded-full hover:bg-green-700 transition-colors"
                  >
                    {playingAudio && playingAudio.src === getFileUrl(vocab.audioUrl) ? '⏸️' : '🔊'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderVideosTab = () => {
    if (!enrolled) {
      return (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <div className="text-6xl mb-4">🔒</div>
          <p className="text-gray-600 dark:text-gray-400 text-lg mb-4">
            Please enroll in this course to access videos
          </p>
          <button onClick={handleEnrollment} className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg">
            Enroll Now
          </button>
        </div>
      );
    }

    if (!course || !course.sections) return null;

    const allVideos = [];
    
    if (course.sections) {
      course.sections.forEach(section => {
        if (section.videos && Array.isArray(section.videos)) {
          section.videos.forEach(video => {
            if (video && video.videoUrl) {
              allVideos.push({
                ...video,
                section: section.title,
                type: 'video'
              });
            }
          });
        }
      });
    }

    if (allVideos.length === 0) {
      return (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <div className="text-6xl mb-4">🎥</div>
          <p className="text-gray-600 dark:text-gray-400 text-lg">No videos available</p>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">🎥 All Course Videos ({allVideos.length})</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {allVideos.map((video, index) => (
            <div key={index} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all duration-300">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{video.title}</h3>
              {video.section && <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">From: {video.section}</p>}
              <div className="mb-4 rounded-lg overflow-hidden bg-black">
                <video
                  controls
                  className="w-full h-64 object-cover"
                  src={getFileUrl(video.videoUrl)}
                >
                  Your browser does not support the video tag.
                </video>
              </div>
              <div className="flex justify-center">
                <a 
                  href={getFileUrl(video.videoUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  <span>📥</span>
                  Download Video
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderAudioTab = () => {
    if (!enrolled) {
      return (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <div className="text-6xl mb-4">🔒</div>
          <p className="text-gray-600 dark:text-gray-400 text-lg mb-4">
            Please enroll in this course to access audio files
          </p>
          <button onClick={handleEnrollment} className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg">
            Enroll Now
          </button>
        </div>
      );
    }

    if (!course || !course.sections) return null;

    const allAudios = [];
    
    if (course.sections) {
      course.sections.forEach(section => {
        if (section.audios && Array.isArray(section.audios)) {
          section.audios.forEach(audio => {
            if (audio && audio.audioUrl) {
              allAudios.push({
                ...audio,
                section: section.title,
                type: 'audio'
              });
            }
          });
        }
      });
    }

    if (allAudios.length === 0) {
      return (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <div className="text-6xl mb-4">🎵</div>
          <p className="text-gray-600 dark:text-gray-400 text-lg">No audio files available</p>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">🎵 Audio Files ({allAudios.length})</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {allAudios.map((audio, index) => (
            <div key={index} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all duration-300">
              <div className="flex items-start gap-4 mb-4">
                <div className="text-3xl">🎧</div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white">{audio.title}</h3>
                  {audio.section && <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">From: {audio.section}</p>}
                  {audio.duration && <p className="text-gray-500 dark:text-gray-400 text-sm">Duration: {audio.duration}</p>}
                  {audio.fileSize && <p className="text-gray-500 dark:text-gray-400 text-sm">Size: {audio.fileSize}</p>}
                </div>
              </div>
              
              <div className="mb-4">
                <audio
                  controls
                  className="w-full rounded-lg"
                  preload="metadata"
                  src={getFileUrl(audio.audioUrl)}
                >
                  Your browser does not support the audio element.
                </audio>
              </div>
              
              <div className="flex justify-center gap-3">
                <button
                  onClick={() => playAudio(audio.audioUrl)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                >
                  {playingAudio && playingAudio.src === getFileUrl(audio.audioUrl) ? '⏸️ Pause' : '▶️ Play'}
                </button>
                <a 
                  href={getFileUrl(audio.audioUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  download
                >
                  📥 Download
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderDocumentsTab = () => {
    if (!enrolled) {
      return (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <div className="text-6xl mb-4">🔒</div>
          <p className="text-gray-600 dark:text-gray-400 text-lg mb-4">
            Please enroll in this course to access documents
          </p>
          <button onClick={handleEnrollment} className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg">
            Enroll Now
          </button>
        </div>
      );
    }

    if (!course || !course.sections) return null;

    const allDocuments = [];
    
    if (course.sections) {
      course.sections.forEach(section => {
        if (section.pdfs && Array.isArray(section.pdfs)) {
          section.pdfs.forEach(pdf => {
            if (pdf && pdf.pdfUrl) {
              allDocuments.push({
                ...pdf,
                section: section.title,
                type: 'pdf'
              });
            }
          });
        }
      });
    }

    if (allDocuments.length === 0) {
      return (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <div className="text-6xl mb-4">📄</div>
          <p className="text-gray-600 dark:text-gray-400 text-lg">No documents available</p>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">📄 Course Documents ({allDocuments.length})</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {allDocuments.map((doc, index) => {
            const hasError = pdfErrors[index];
            
            return (
              <div key={index} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all duration-300">
                <div className="flex items-start gap-4 mb-4">
                  <div className="text-3xl">📕</div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 dark:text-white">{doc.title}</h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                      PDF Document
                    </p>
                    {doc.section && <p className="text-gray-500 dark:text-gray-400 text-sm">From: {doc.section}</p>}
                    {doc.fileSize && <p className="text-gray-500 dark:text-gray-400 text-sm">Size: {doc.fileSize}</p>}
                  </div>
                </div>
                
                {!hasError ? (
                  <div className="mb-4 h-80 border border-gray-200 dark:border-gray-600 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700">
                    <iframe
                      src={`${getFileUrl(doc.pdfUrl)}#view=FitH`}
                      className="w-full h-full"
                      title={`PDF: ${doc.title}`}
                      onError={() => {
                        console.error("❌ PDF loading error for:", doc.pdfUrl);
                        handlePdfError(index);
                      }}
                      onLoad={() => console.log("✅ PDF loaded successfully:", doc.title)}
                    />
                    <div className="text-center p-4 bg-gray-50 dark:bg-gray-600">
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        If PDF doesn't load, 
                        <a 
                          href={getFileUrl(doc.pdfUrl)} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 dark:text-blue-400 underline ml-1"
                        >
                          open in new tab
                        </a>
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 bg-gray-50 dark:bg-gray-700/50 rounded-lg mb-4">
                    <div className="text-4xl mb-2">📄</div>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      PDF cannot be displayed inline. Please download to view.
                    </p>
                    <a
                      href={getFileUrl(doc.pdfUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                      <span>📥</span>
                      Download PDF
                    </a>
                  </div>
                )}

                <div className="flex justify-center">
                  <a
                    href={getFileUrl(doc.pdfUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    <span>📥</span>
                    Download PDF
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderYouTubeVideos = () => {
    if (!enrolled) {
      return (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <div className="text-6xl mb-4">🔒</div>
          <p className="text-gray-600 dark:text-gray-400 text-lg mb-4">
            Please enroll in this course to access YouTube videos
          </p>
          <button onClick={handleEnrollment} className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg">
            Enroll Now
          </button>
        </div>
      );
    }

    if (!course) return null;

    let youtubeUrls = course.youtubeUrls || [];
    
    if (course.youtubePlaylists && Array.isArray(course.youtubePlaylists)) {
      course.youtubePlaylists.forEach(playlist => {
        if (playlist.playlistUrl) {
          youtubeUrls.push(playlist.playlistUrl);
        }
      });
    }

    const validYouTubeUrls = youtubeUrls.filter(url => url && isYouTubeUrl(url));

    if (validYouTubeUrls.length === 0) {
      return (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <div className="text-6xl mb-4">🎬</div>
          <p className="text-gray-600 dark:text-gray-400 text-lg">No YouTube videos available</p>
        </div>
      );
    }

    const playlists = validYouTubeUrls.filter(url => isPlaylistUrl(url));
    const singleVideos = validYouTubeUrls.filter(url => !isPlaylistUrl(url));

    return (
      <div className="space-y-8">
        <div className="bg-gradient-to-r from-red-600 to-pink-600 text-white rounded-xl p-6">
          <h2 className="text-2xl font-bold mb-2">🎬 YouTube Videos</h2>
          <p className="text-red-100">
            Watch these YouTube videos here. If you want to watch on YouTube, click the "Open on YouTube" link below each video.
          </p>
        </div>

        {playlists.length > 0 && (
          <div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <span>📚</span> Playlists ({playlists.length})
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {playlists.map((url, index) => {
                const embedUrl = getYouTubeEmbedUrl(url);
                return (
                  <div key={index} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-xl transition-all duration-300">
                    <div className="relative pt-[56.25%] bg-black">
                      {embedUrl ? (
                        <iframe
                          src={embedUrl}
                          title={`YouTube Playlist ${index + 1}`}
                          className="absolute top-0 left-0 w-full h-full"
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center bg-gray-800 text-white">
                          <p>Unable to load playlist</p>
                        </div>
                      )}
                    </div>
                    <div className="p-4 text-center">
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                        YouTube Playlist - All videos play sequentially
                      </p>
                      <a 
                        href={url} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="inline-block text-blue-600 dark:text-blue-400 hover:underline text-sm"
                      >
                        Open on YouTube ↗
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {singleVideos.length > 0 && (
          <div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <span>▶️</span> Individual Videos ({singleVideos.length})
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {singleVideos.map((url, index) => {
                const embedUrl = getYouTubeEmbedUrl(url);
                return (
                  <div key={index} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-xl transition-all duration-300">
                    <div className="relative pt-[56.25%] bg-black">
                      {embedUrl ? (
                        <iframe
                          src={embedUrl}
                          title={`YouTube Video ${index + 1}`}
                          className="absolute top-0 left-0 w-full h-full"
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center bg-gray-800 text-white">
                          <p>Unable to load video</p>
                        </div>
                      )}
                    </div>
                    <div className="p-4 text-center">
                      <a 
                        href={url} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-blue-600 dark:text-blue-400 hover:underline text-sm"
                      >
                        Open on YouTube ↗
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-blue-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading course details...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !course) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-blue-900 flex items-center justify-center">
        <div className="text-center bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 max-w-md">
          <div className="text-6xl mb-4">❌</div>
          <p className="text-red-600 dark:text-red-400 text-lg mb-4">{error || "Course not found"}</p>
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Go Back to Courses
          </button>
        </div>
      </div>
    );
  }

  const seedCourse = isSeedCourse();
  const hasLinks = hasExternalLinks();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-blue-900">
      {selectedImage && (
        <ImageModal 
          image={selectedImage} 
          onClose={() => setSelectedImage(null)} 
        />
      )}

      {showReadingPanel && selectedReadingLesson && (
        <ReadingPanel 
          lesson={selectedReadingLesson}
          onClose={() => {
            setShowReadingPanel(false);
            setSelectedReadingLesson(null);
          }}
          enrolled={enrolled}
        />
      )}

      {/* Writing Modal */}
      {showWritingPanel && selectedWritingExercise && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800 z-10">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                ✍️ {selectedWritingExercise.title}
              </h2>
              <button onClick={handleCloseWritingPanel} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                ✕ Close
              </button>
            </div>
            <div className="p-6">
              <StudentWritingExercise
                exercise={selectedWritingExercise}
                courseId={course?._id || id}
                onClose={handleCloseWritingPanel}
                onSubmitted={() => {
                  setWritingExercises(prev => prev.map(ex => 
                    (ex._id === selectedWritingExercise._id || ex.id === selectedWritingExercise.id)
                      ? { ...ex, completed: true, lastAttempt: new Date() }
                      : ex
                  ));
                }}
              />
            </div>
          </div>
        </div>
      )}

      {showCreateListeningForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800 z-10">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Create New Listening Lesson
              </h2>
              <button
                onClick={() => setShowCreateListeningForm(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
              >
                ✕
              </button>
            </div>
            <div className="p-6">
              <ListeningProvider>
                <ListeningPanel
                  courseId={course?._id || id}
                  onLessonCreated={() => {
                    fetchListeningLessons(course?._id || id);
                    setShowCreateListeningForm(false);
                  }}
                />
              </ListeningProvider>
            </div>
          </div>
        </div>
      )}

      {selectedListeningLesson && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-6xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800 z-10">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                🎧 {selectedListeningLesson.title}
              </h2>
              <button
                onClick={() => setSelectedListeningLesson(null)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
              >
                ✕
              </button>
            </div>
            <div className="p-6">
              <ListeningProvider>
                <ListeningPanel
                  lessonId={selectedListeningLesson._id}
                  courseId={course?._id || id}
                />
              </ListeningProvider>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-gradient-to-br from-blue-600 to-purple-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="max-w-3xl">
            <h1 className="text-4xl font-bold mb-4">{course.title}</h1>
            <p className="text-xl text-blue-100 mb-6">{course.description}</p>
            
            <div className="flex flex-wrap gap-3 mb-6">
              {course.level && (
                <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
                  📘 Level: {course.level}
                </span>
              )}
              {course.duration && (
                <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
                  ⏱️ {course.duration}
                </span>
              )}
              {seedCourse && (
                <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
                  🌐 External Course
                </span>
              )}
              <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
                👥 {course.learners?.length || 0} Students
              </span>
              {hasSpeakingTopics && (
                <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
                  🎤 {speakingTopics.length} Speaking Exercises
                </span>
              )}
              {hasWritingExercises && (
                <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
                  ✍️ {writingExercises.length} Writing Exercises
                </span>
              )}
              {hasGrammarLessons && (
                <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
                  📚 {grammarLessons.length} Grammar Lessons
                </span>
              )}
              {hasReadingLessons && (
                <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
                  📖 {readingLessons.length} Reading Lessons
                </span>
              )}
              {hasListeningLessons && (
                <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
                  🎧 {listeningLessons.length} Listening Lessons
                </span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              {!enrolled ? (
                <button
                  onClick={handleEnrollment}
                  disabled={enrollmentLoading}
                  className="inline-flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  {enrollmentLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Enrolling...
                    </>
                  ) : (
                    <>
                      <span>🎓</span>
                      Enroll in this Course
                    </>
                  )}
                </button>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <span className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold">✅ Enrolled</span>
                  <button 
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition-all duration-300 hover:scale-105"
                    onClick={() => setActiveTab('curriculum')}
                  >
                    Start Learning
                  </button>
                </div>
              )}
              
              {course.isFree === false && course.price > 0 && (
                <div className="text-2xl font-bold text-yellow-300">
                  ${course.price}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {seedCourse ? (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">🌐 External Course</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">This course is hosted on an external platform. Click the button below to access it.</p>
            {course.externalLinks && course.externalLinks.map((link, index) => (
              <a
                key={index}
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-all duration-300 hover:scale-105"
              >
                Open {getLinkType(link)} Course
              </a>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Navigation Tabs */}
          <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex overflow-x-auto scrollbar-hide">
                {/* Curriculum Tab - Always visible */}
                {hasCurriculum && (
                  <button
                    onClick={() => setActiveTab("curriculum")}
                    className={`flex-shrink-0 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-all duration-300 ${
                      activeTab === "curriculum" 
                        ? "border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20" 
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
                    }`}
                  >
                    📚 Curriculum
                  </button>
                )}
                
                {/* Overview Tab - Always visible */}
                <button
                  onClick={() => setActiveTab("overview")}
                  className={`flex-shrink-0 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-all duration-300 ${
                      activeTab === "overview" 
                        ? "border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20" 
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
                    }`}
                >
                  👁️ Overview
                </button>
                
                {/* Videos Tab - Only if enrolled */}
                {enrolled && hasVideos && (
                  <button
                    onClick={() => setActiveTab("videos")}
                    className={`flex-shrink-0 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-all duration-300 ${
                      activeTab === "videos" 
                        ? "border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20" 
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
                    }`}
                  >
                    🎥 Videos
                  </button>
                )}

                {/* Audio Tab - Only if enrolled */}
                {enrolled && hasAudio && (
                  <button
                    onClick={() => setActiveTab("audio")}
                    className={`flex-shrink-0 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-all duration-300 ${
                      activeTab === "audio" 
                        ? "border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20" 
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
                    }`}
                  >
                    🎵 Audio
                  </button>
                )}
                
                {/* YouTube Tab - Only if enrolled */}
                {enrolled && hasYouTubeVideos && (
                  <button
                    onClick={() => setActiveTab("youtube")}
                    className={`flex-shrink-0 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-all duration-300 ${
                      activeTab === "youtube" 
                        ? "border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20" 
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
                    }`}
                  >
                    🎬 YouTube
                  </button>
                )}
                
                {/* Documents Tab - Only if enrolled */}
                {enrolled && hasDocuments && (
                  <button
                    onClick={() => setActiveTab("documents")}
                    className={`flex-shrink-0 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-all duration-300 ${
                      activeTab === "documents" 
                        ? "border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20" 
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
                    }`}
                  >
                    📄 Documents
                  </button>
                )}
                
                {/* External Links Tab - Always visible if has links */}
                {hasLinks && (
                  <button
                    onClick={() => setActiveTab("website")}
                    className={`flex-shrink-0 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-all duration-300 ${
                      activeTab === "website" 
                        ? "border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20" 
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
                    }`}
                  >
                    🌐 External Links
                  </button>
                )}
                
                {/* Vocabulary Tab - Only if enrolled */}
                {enrolled && (
                  <button
                    onClick={() => setActiveTab("vocabulary")}
                    className={`flex-shrink-0 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-all duration-300 ${
                      activeTab === "vocabulary" 
                        ? "border-purple-500 text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/20" 
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
                    }`}
                  >
                    📖 Vocabulary
                  </button>
                )}
                
                {/* Speaking Tab - Only if enrolled */}
                {enrolled && hasSpeakingTopics && (
                  <button
                    onClick={() => setActiveTab("speaking")}
                    className={`flex-shrink-0 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-all duration-300 ${
                      activeTab === "speaking" 
                        ? "border-pink-500 text-pink-600 dark:text-pink-400 bg-pink-50 dark:bg-pink-900/20" 
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
                    }`}
                  >
                    🎤 Speaking ({speakingTopics.length})
                  </button>
                )}

                {/* Writing Tab - Only if enrolled - COMPLETELY REWRITTEN WITH FULL EDUCATIONAL CONTENT */}
                {enrolled && hasWritingExercises && (
                  <button
                    onClick={() => setActiveTab("writing")}
                    className={`flex-shrink-0 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-all duration-300 ${
                      activeTab === "writing" 
                        ? "border-orange-500 text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20" 
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
                    }`}
                  >
                    ✍️ Writing Practice ({writingExercises.length})
                  </button>
                )}

                {/* Grammar Tab - Only if enrolled */}
                {enrolled && hasGrammarLessons && (
                  <button
                    onClick={() => setActiveTab("grammar")}
                    className={`flex-shrink-0 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-all duration-300 ${
                      activeTab === "grammar" 
                        ? "border-green-500 text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20" 
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
                    }`}
                  >
                    📚 Grammar ({grammarLessons.length})
                  </button>
                )}

                {/* Reading Tab - Only if enrolled */}
                {enrolled && hasReadingLessons && (
                  <button
                    onClick={() => setActiveTab("reading")}
                    className={`flex-shrink-0 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-all duration-300 ${
                      activeTab === "reading" 
                        ? "border-indigo-500 text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20" 
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
                    }`}
                  >
                    📖 Reading ({readingLessons.length})
                  </button>
                )}

                {/* Listening Tab - Only if enrolled */}
                {enrolled && (
                  <button
                    onClick={() => setActiveTab("listening")}
                    className={`flex-shrink-0 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-all duration-300 ${
                      activeTab === "listening" 
                        ? "border-teal-500 text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/20" 
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
                    }`}
                  >
                    🎧 Listening ({listeningLessons.length})
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Content Area */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Curriculum Tab */}
            {activeTab === "curriculum" && (
              enrolled ? renderCurriculumFull() : renderCurriculumPreview()
            )}

            {/* Overview Tab */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">📋 Course Overview</h2>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2">
                    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">About This Course</h3>
                      <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{course.description}</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                      <h4 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <span>🎯</span>
                        What You'll Learn
                      </h4>
                      <ul className="space-y-2">
                        {course.whatYouWillLearn && course.whatYouWillLearn.map((objective, index) => (
                          <li key={index} className="flex items-start gap-2 text-gray-600 dark:text-gray-400">
                            <span className="text-green-500 mt-1">✓</span>
                            {objective}
                          </li>
                        ))}
                        {(!course.whatYouWillLearn || course.whatYouWillLearn.length === 0) && (
                          <>
                            <li className="flex items-start gap-2 text-gray-600 dark:text-gray-400">
                              <span className="text-green-500 mt-1">✓</span>
                              Master English language skills
                            </li>
                            <li className="flex items-start gap-2 text-gray-600 dark:text-gray-400">
                              <span className="text-green-500 mt-1">✓</span>
                              Improve communication abilities
                            </li>
                            <li className="flex items-start gap-2 text-gray-600 dark:text-gray-400">
                              <span className="text-green-500 mt-1">✓</span>
                              Build confidence in using English
                            </li>
                          </>
                        )}
                      </ul>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                      <h4 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <span>📊</span>
                        Course Details
                      </h4>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="font-medium text-gray-700 dark:text-gray-300">Level:</span>
                          <span className="text-gray-600 dark:text-gray-400">{course.level}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-medium text-gray-700 dark:text-gray-300">Category:</span>
                          <span className="text-gray-600 dark:text-gray-400">{course.category}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-medium text-gray-700 dark:text-gray-300">Duration:</span>
                          <span className="text-gray-600 dark:text-gray-400">{course.duration || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-medium text-gray-700 dark:text-gray-300">Price:</span>
                          <span className="text-gray-600 dark:text-gray-400">
                            {course.isFree ? 'Free' : `$${course.price}`}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-medium text-gray-700 dark:text-gray-300">Content:</span>
                          <span className="text-gray-600 dark:text-gray-400">
                            {course.totalVideos || 0} videos, {course.totalPDFs || 0} documents, {speakingTopics.length} speaking, {writingExercises.length} writing, {grammarLessons.length} grammar, {readingLessons.length} reading, {listeningLessons.length} listening
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Videos Tab */}
            {activeTab === "videos" && renderVideosTab()}

            {/* Audio Tab */}
            {activeTab === "audio" && renderAudioTab()}

            {/* Vocabulary Tab */}
            {activeTab === "vocabulary" && renderVocabularyTab()}

            {/* YouTube Tab */}
            {activeTab === "youtube" && renderYouTubeVideos()}

            {/* Documents Tab */}
            {activeTab === "documents" && renderDocumentsTab()}

            {/* Speaking Tab */}
            {activeTab === "speaking" && (
              <div className="space-y-6">
                {!enrolled ? (
                  <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                    <div className="text-6xl mb-4">🔒</div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                      Speaking Practice Locked
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-lg mb-6">
                      Enroll in this course to unlock speaking practice exercises and improve your English speaking skills.
                    </p>
                    <button
                      onClick={handleEnrollment}
                      disabled={enrollmentLoading}
                      className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {enrollmentLoading ? 'Enrolling...' : 'Enroll Now to Practice Speaking'}
                    </button>
                  </div>
                ) : (
                  <SpeakingProvider>
                    <CourseSpeakingPanel 
                      speakingTopics={speakingTopics}
                      enrolled={enrolled}
                    />
                  </SpeakingProvider>
                )}
              </div>
            )}

            {/* Writing Tab - COMPLETELY REWRITTEN WITH FULL EDUCATIONAL CONTENT */}
            {activeTab === "writing" && (
              <div className="space-y-6">
                {!enrolled ? (
                  <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                    <div className="text-6xl mb-4">🔒</div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                      Writing Practice Locked
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-lg mb-6">
                      Enroll in this course to unlock writing practice exercises and improve your English writing skills.
                    </p>
                    <button
                      onClick={handleEnrollment}
                      disabled={enrollmentLoading}
                      className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {enrollmentLoading ? 'Enrolling...' : 'Enroll Now to Practice Writing'}
                    </button>
                  </div>
                ) : (
                  <WritingProvider>
                    <div className="space-y-6">
                      {/* Header Section */}
                      <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-xl p-6">
                        <h3 className="text-2xl font-bold mb-2">✍️ Writing Practice</h3>
                        <p className="text-orange-100">
                          Practice your English writing skills with these comprehensive exercises. 
                          Each exercise includes learning objectives, model texts, vocabulary guides, and interactive writing tasks.
                        </p>
                      </div>

                      {/* Stats Section */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 text-center">
                          <div className="text-2xl mb-1">📝</div>
                          <div className="text-2xl font-bold text-gray-900 dark:text-white">{writingExercises.length}</div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">Total Exercises</div>
                        </div>
                        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 text-center">
                          <div className="text-2xl mb-1">✅</div>
                          <div className="text-2xl font-bold text-gray-900 dark:text-white">
                            {writingExercises.filter(ex => ex.completed).length}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">Completed</div>
                        </div>
                        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 text-center">
                          <div className="text-2xl mb-1">📈</div>
                          <div className="text-2xl font-bold text-gray-900 dark:text-white">
                            {writingExercises.length > 0 
                              ? Math.round((writingExercises.filter(ex => ex.completed).length / writingExercises.length) * 100)
                              : 0}%
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">Progress</div>
                        </div>
                      </div>

                      {/* Writing Exercises List with FULL Educational Content */}
                      {writingExercises.length === 0 ? (
                        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                          <div className="text-6xl mb-4">📝</div>
                          <p className="text-gray-600 dark:text-gray-400 text-lg mb-2">No writing exercises available for this course yet.</p>
                          <p className="text-gray-500 dark:text-gray-500 text-sm">
                            {userRole === 'creator' 
                              ? 'Use the "Build Writing Lesson" tab to create exercises for your students.'
                              : 'Check back later for new writing exercises!'}
                          </p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 gap-8">
                          {writingExercises.map((exercise, index) => (
                            <div 
                              key={exercise.id || exercise._id || index} 
                              className={`bg-white dark:bg-gray-800 rounded-xl border shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden ${
                                exercise.completed 
                                  ? 'border-green-300 dark:border-green-700 bg-green-50 dark:bg-green-900/10' 
                                  : 'border-gray-200 dark:border-gray-700'
                              }`}
                            >
                              {/* Exercise Header */}
                              <div className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 p-6 border-b border-gray-200 dark:border-gray-700">
                                <div className="flex justify-between items-start flex-wrap gap-4">
                                  <div className="flex-1">
                                    <h4 className="text-2xl font-bold text-gray-900 dark:text-white">
                                      {exercise.title}
                                    </h4>
                                    <div className="flex flex-wrap gap-2 mt-3">
                                      <span className="px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 text-xs rounded-full">
                                        Level: {exercise.level || 'B1'}
                                      </span>
                                      <span className="px-2 py-1 bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200 text-xs rounded-full">
                                        ⏱️ {exercise.duration || 30} min
                                      </span>
                                      <span className="px-2 py-1 bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200 text-xs rounded-full">
                                        📝 {exercise.wordLimit || 200} words
                                      </span>
                                      <span className="px-2 py-1 bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200 text-xs rounded-full">
                                        Type: {exercise.textType || 'Essay'}
                                      </span>
                                      <span className="px-2 py-1 bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200 text-xs rounded-full">
                                        Difficulty: {exercise.difficulty || 'Medium'}
                                      </span>
                                    </div>
                                  </div>
                                  {exercise.completed && (
                                    <span className="px-3 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded-full text-sm font-medium">
                                      ✅ Completed
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Educational Content Section */}
                              <div className="p-6 space-y-6">
                                
                                {/* Learning Objective */}
                                {exercise.learningObjective && (
                                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border-l-4 border-blue-500">
                                    <h5 className="font-semibold text-blue-800 dark:text-blue-300 mb-2 flex items-center gap-2">
                                      <span>🎯</span> Learning Objective
                                    </h5>
                                    <p className="text-gray-700 dark:text-gray-300 text-sm">{exercise.learningObjective}</p>
                                  </div>
                                )}

                                {/* Warm-Up Question */}
                                {exercise.warmUpQuestion && (
                                  <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4 border-l-4 border-yellow-500">
                                    <h5 className="font-semibold text-yellow-800 dark:text-yellow-300 mb-2 flex items-center gap-2">
                                      <span>🔥</span> Warm-Up Question
                                    </h5>
                                    <p className="text-gray-700 dark:text-gray-300 text-sm italic">{exercise.warmUpQuestion}</p>
                                    <p className="text-xs text-gray-500 mt-2">💡 Think about this question before you start writing</p>
                                  </div>
                                )}

                                {/* Model Text with Analysis */}
                                {exercise.modelText && (
                                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-5 border border-gray-200 dark:border-gray-600">
                                    <div className="flex justify-between items-center mb-3">
                                      <h5 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                        <span>📖</span> Model Text
                                      </h5>
                                      <span className="text-xs text-gray-500">Read and analyze the structure</span>
                                    </div>
                                    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 mb-3 max-h-64 overflow-y-auto">
                                      <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed text-sm">
                                        {exercise.modelText}
                                      </p>
                                    </div>
                                    {exercise.modelAnalysis && (
                                      <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                        <p className="text-sm text-blue-800 dark:text-blue-300">
                                          <span className="font-semibold">📝 Analysis:</span> {exercise.modelAnalysis}
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                )}

                                {/* Useful Vocabulary */}
                                {exercise.usefulVocabulary && exercise.usefulVocabulary.length > 0 && (
                                  <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-5 border border-purple-200 dark:border-purple-800">
                                    <h5 className="font-semibold text-purple-800 dark:text-purple-300 mb-3 flex items-center gap-2">
                                      <span>📚</span> Useful Vocabulary
                                    </h5>
                                    <div className="flex flex-wrap gap-2">
                                      {exercise.usefulVocabulary.map((item, idx) => (
                                        <div key={idx} className="px-3 py-2 bg-white dark:bg-gray-800 rounded-lg border border-purple-200 dark:border-purple-700">
                                          <span className="font-medium text-purple-700 dark:text-purple-300">
                                            {item.phrase || item.word}
                                          </span>
                                          {item.category && (
                                            <span className="text-xs text-gray-500 ml-2">({item.category})</span>
                                          )}
                                          {item.meaning && (
                                            <p className="text-xs text-gray-500 mt-1">{item.meaning}</p>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* Structure Template */}
                                {exercise.structureTemplate && (
                                  <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-5 border border-green-200 dark:border-green-800">
                                    <h5 className="font-semibold text-green-800 dark:text-green-300 mb-2 flex items-center gap-2">
                                      <span>🏗️</span> Structure Template
                                    </h5>
                                    <div className="bg-white dark:bg-gray-800 rounded-lg p-3">
                                      <code className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                                        {exercise.structureTemplate}
                                      </code>
                                    </div>
                                  </div>
                                )}

                                {/* Controlled Practice */}
                                {exercise.controlledPractice && (
                                  <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-lg p-5 border border-indigo-200 dark:border-indigo-800">
                                    <h5 className="font-semibold text-indigo-800 dark:text-indigo-300 mb-2 flex items-center gap-2">
                                      <span>✏️</span> Controlled Practice
                                    </h5>
                                    <p className="text-gray-700 dark:text-gray-300 text-sm whitespace-pre-wrap">
                                      {exercise.controlledPractice}
                                    </p>
                                  </div>
                                )}

                                {/* Writing Prompt (Main Task) */}
                                <div className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-lg p-6 border-2 border-orange-300 dark:border-orange-700">
                                  <h5 className="font-bold text-orange-800 dark:text-orange-300 text-lg mb-3 flex items-center gap-2">
                                    <span>🎯</span> Your Writing Task
                                  </h5>
                                  <div className="bg-white dark:bg-gray-800 rounded-lg p-5 mb-4">
                                    <p className="text-gray-800 dark:text-gray-200 text-lg leading-relaxed">
                                      {exercise.prompt || exercise.mainTaskTopic || 'No prompt provided'}
                                    </p>
                                  </div>
                                  <div className="flex flex-wrap gap-4 text-sm">
                                    <div className="flex items-center gap-2">
                                      <span className="font-semibold">📝 Word Limit:</span>
                                      <span>{exercise.wordLimit || 200} words</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span className="font-semibold">⏱️ Time:</span>
                                      <span>{exercise.duration || 30} minutes</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span className="font-semibold">⭐ Difficulty:</span>
                                      <span className="capitalize">{exercise.difficulty || 'Medium'}</span>
                                    </div>
                                  </div>
                                </div>

                                {/* Hints */}
                                {exercise.hints && exercise.hints.length > 0 && (
                                  <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4 border border-yellow-200">
                                    <h5 className="font-semibold text-yellow-800 mb-2 flex items-center gap-2">
                                      <span>💡</span> Helpful Hints
                                    </h5>
                                    <ul className="space-y-1">
                                      {exercise.hints.map((hint, idx) => (
                                        <li key={idx} className="text-sm text-yellow-700 dark:text-yellow-300">• {hint}</li>
                                      ))}
                                    </ul>
                                  </div>
                                )}

                                {/* Self-Check Checklist */}
                                {exercise.selfChecklist && exercise.selfChecklist.length > 0 && (
                                  <div className="bg-teal-50 dark:bg-teal-900/20 rounded-lg p-5 border border-teal-200 dark:border-teal-800">
                                    <h5 className="font-semibold text-teal-800 dark:text-teal-300 mb-3 flex items-center gap-2">
                                      <span>✅</span> Self-Check Checklist
                                    </h5>
                                    <div className="space-y-2">
                                      {exercise.selfChecklist.map((item, idx) => (
                                        <div key={idx} className="flex items-start gap-2">
                                          <input type="checkbox" className="mt-1 w-4 h-4 rounded border-gray-300" />
                                          <span className="text-sm text-gray-700 dark:text-gray-300">{item.text || item}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* Common Mistakes */}
                                {exercise.commonMistakes && exercise.commonMistakes.length > 0 && (
                                  <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-5 border border-red-200 dark:border-red-800">
                                    <h5 className="font-semibold text-red-800 dark:text-red-300 mb-3 flex items-center gap-2">
                                      <span>⚠️</span> Common Mistakes to Avoid
                                    </h5>
                                    <div className="space-y-2">
                                      {exercise.commonMistakes.map((mistake, idx) => (
                                        <div key={idx} className="text-sm p-2 bg-white dark:bg-gray-800 rounded">
                                          <span className="text-red-600">❌ {mistake.wrong}</span>
                                          <span className="mx-2">→</span>
                                          <span className="text-green-600">✓ {mistake.correct}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* Homework */}
                                {exercise.homeworkTask && (
                                  <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4">
                                    <h5 className="font-semibold text-gray-800 dark:text-gray-200 mb-2 flex items-center gap-2">
                                      <span>🏠</span> Homework / Extension
                                    </h5>
                                    <p className="text-gray-700 dark:text-gray-300 text-sm">{exercise.homeworkTask}</p>
                                  </div>
                                )}

                                {/* Resources */}
                                {exercise.resources && exercise.resources.length > 0 && (
                                  <div className="bg-sky-50 dark:bg-sky-900/20 rounded-lg p-4">
                                    <h5 className="font-semibold text-sky-800 dark:text-sky-300 mb-2 flex items-center gap-2">
                                      <span>📎</span> Additional Resources
                                    </h5>
                                    <div className="space-y-1">
                                      {exercise.resources.map((resource, idx) => (
                                        <a key={idx} href={resource.url} target="_blank" rel="noopener noreferrer" 
                                           className="text-sky-600 dark:text-sky-400 text-sm hover:underline block">
                                          📄 {resource.title}
                                        </a>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* Listening Content (if any) */}
                                {exercise.listeningContent && (
                                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                                    <h5 className="font-semibold text-blue-800 dark:text-blue-300 mb-2 flex items-center gap-2">
                                      <span>🎧</span> Listening Content
                                    </h5>
                                    <p className="text-gray-700 dark:text-gray-300 text-sm italic">{exercise.listeningContent}</p>
                                    {exercise.audioUrl && (
                                      <audio controls className="w-full mt-3">
                                        <source src={`${BASE_URL}${exercise.audioUrl}`} type="audio/mpeg" />
                                      </audio>
                                    )}
                                  </div>
                                )}

                                {/* Action Buttons */}
                                <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                                  <button
                                    onClick={() => handleStartWriting(exercise)}
                                    className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-lg hover:from-orange-600 hover:to-red-700 transition-all duration-300 font-semibold"
                                  >
                                    {exercise.completed ? '🔄 Review & Practice Again' : '✍️ Start Writing Exercise'}
                                  </button>
                                </div>

                                {exercise.lastAttempt && (
                                  <div className="text-right text-xs text-gray-500 dark:text-gray-400">
                                    Last attempt: {new Date(exercise.lastAttempt).toLocaleDateString()}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </WritingProvider>
                )}
              </div>
            )}

            {/* Grammar Tab */}
            {activeTab === "grammar" && (
              <div className="space-y-6">
                {!enrolled ? (
                  <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                    <div className="text-6xl mb-4">🔒</div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                      Grammar Lessons Locked
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-lg mb-6">
                      Enroll in this course to unlock grammar lessons and improve your English grammar skills.
                    </p>
                    <button
                      onClick={handleEnrollment}
                      disabled={enrollmentLoading}
                      className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {enrollmentLoading ? 'Enrolling...' : 'Enroll Now to Learn Grammar'}
                    </button>
                  </div>
                ) : (
                  <CourseGrammarPanel 
                    courseId={id}
                    grammarLessons={grammarLessons}
                    userId={userId}
                  />
                )}
              </div>
            )}

            {/* Reading Tab */}
            {activeTab === "reading" && (
              <div className="space-y-6">
                {!enrolled ? (
                  <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                    <div className="text-6xl mb-4">🔒</div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                      Reading Lessons Locked
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-lg mb-6">
                      Enroll in this course to unlock reading lessons and improve your English reading skills.
                    </p>
                    <button
                      onClick={handleEnrollment}
                      disabled={enrollmentLoading}
                      className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {enrollmentLoading ? 'Enrolling...' : 'Enroll Now to Read'}
                    </button>
                  </div>
                ) : (
                  <ReadingProvider>
                    <div className="space-y-6">
                      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl p-6">
                        <h3 className="text-2xl font-bold mb-2">📖 Reading Practice</h3>
                        <p className="text-blue-100">
                          Improve your English reading skills with comprehensive lessons, vocabulary, and comprehension questions.
                        </p>
                      </div>

                      {readingLessons.length === 0 ? (
                        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                          <div className="text-6xl mb-4">📖</div>
                          <p className="text-gray-600 dark:text-gray-400 text-lg">
                            No reading lessons available for this course yet.
                          </p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          {readingLessons.map((lesson) => (
                            <div key={lesson.id} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all duration-300">
                              <div className="flex justify-between items-start mb-4">
                                <h4 className="text-xl font-bold text-gray-900 dark:text-white">
                                  {lesson.title}
                                </h4>
                                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                  lesson.level === 'A1' ? 'bg-green-100 text-green-800' :
                                  lesson.level === 'A2' ? 'bg-blue-100 text-blue-800' :
                                  lesson.level === 'B1' ? 'bg-yellow-100 text-yellow-800' :
                                  lesson.level === 'B2' ? 'bg-orange-100 text-orange-800' :
                                  lesson.level === 'C1' ? 'bg-red-100 text-red-800' :
                                  'bg-purple-100 text-purple-800'
                                }`}>
                                  {lesson.level}
                                </span>
                              </div>
                              
                              <div className="mb-4">
                                <p className="text-gray-600 dark:text-gray-400 mb-3 line-clamp-3">
                                  {lesson.content?.substring(0, 150)}...
                                </p>
                                
                                <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-3">
                                  <span>⏱️ {lesson.estimatedReadTime} min read</span>
                                  <span>📝 {lesson.wordCount} words</span>
                                </div>
                              </div>

                              <button
                                onClick={() => handleStartReading(lesson)}
                                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                              >
                                Start Reading
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </ReadingProvider>
                )}
              </div>
            )}

            {/* Listening Tab */}
            {activeTab === "listening" && (
              <div className="space-y-6">
                {!enrolled ? (
                  <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                    <div className="text-6xl mb-4">🔒</div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                      Listening Lessons Locked
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-lg mb-6">
                      Enroll in this course to unlock listening lessons.
                    </p>
                    <button onClick={handleEnrollment} className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg">
                      Enroll Now
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="bg-gradient-to-r from-teal-600 to-green-600 text-white rounded-xl p-6">
                      <div className="flex justify-between items-center">
                        <div>
                          <h3 className="text-2xl font-bold mb-2">🎧 Listening Practice</h3>
                          <p className="text-teal-100">Improve your English listening skills with these comprehension exercises.</p>
                        </div>
                        {userRole === 'creator' && (
                          <button
                            onClick={() => setShowCreateListeningForm(true)}
                            className="px-4 py-2 bg-white text-teal-600 rounded-lg hover:bg-gray-100 transition font-semibold"
                          >
                            + New Lesson
                          </button>
                        )}
                      </div>
                    </div>

                    {listeningLessons.length === 0 ? (
                      <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border">
                        <div className="text-6xl mb-4">🎧</div>
                        <p className="text-gray-600 text-lg">No listening lessons available for this course yet.</p>
                        {userRole === 'creator' && (
                          <button onClick={() => setShowCreateListeningForm(true)} className="mt-4 px-6 py-2 bg-teal-600 text-white rounded-lg">
                            + Create First Listening Lesson
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {listeningLessons.map((lesson, index) => {
                          const lessonKey = lesson._id || lesson.id || `lesson-${index}`;
                          return (
                            <div key={lessonKey} className="bg-white dark:bg-gray-800 rounded-xl border p-6 hover:shadow-lg transition">
                              <div className="flex justify-between items-start mb-4">
                                <h4 className="text-xl font-bold text-gray-900 dark:text-white">{lesson.title}</h4>
                                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                  lesson.level === 'beginner' ? 'bg-green-100 text-green-800' :
                                  lesson.level === 'intermediate' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-red-100 text-red-800'
                                }`}>
                                  {lesson.level || 'intermediate'}
                                </span>
                              </div>
                              
                              <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                                {lesson.description || 'No description available'}
                              </p>
                              
                              <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-4">
                                <span>⏱️ {Math.floor((lesson.duration || 0) / 60)} min</span>
                                <span>📚 {lesson.vocabulary?.length || 0} words</span>
                                <span>❓ {lesson.questions?.length || 0} questions</span>
                              </div>

                              <button
                                onClick={() => {
                                  setSelectedListeningLesson(lesson);
                                }}
                                className="w-full px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition font-medium"
                              >
                                Start Listening
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Website Tab */}
            {activeTab === "website" && hasLinks && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">🌐 External Course Links</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {course.externalLinks.map((link, index) => (
                    <div key={index} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all duration-300">
                      <div className="flex items-start gap-4">
                        <div className="text-3xl">
                          {isYouTubeUrl(link) ? '🎬' : '🌐'}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 dark:text-white">{getLinkType(link)} Resource {index + 1}</h3>
                          <p className="text-gray-500 dark:text-gray-400 text-sm break-all mt-1">{link}</p>
                        </div>
                      </div>
                      <a
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block w-full text-center bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors font-medium mt-4"
                      >
                        Open Link
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

//************************************************ */

// import React, { useState, useEffect, useCallback } from 'react';
// import { useParams, useNavigate } from "react-router-dom";
// import axios from "axios";
// import VocabularyManager from "../components/VocabularyManager";
// import { SpeakingProvider } from "../context/SpeakingContext";
// import CourseSpeakingPanel from "../components/CourseSpeakingPanel";
// import { WritingProvider } from '../context/WritingContext';
// import CourseWritingPanel from '../components/CourseWritingPanel';
// import StudentWritingExercise from '../components/StudentWritingExercise';

// import { GrammarProvider } from '../context/GrammarContext';
// import CourseGrammarPanel from '../components/CourseGrammarPanel';
// import { ReadingProvider } from '../context/ReadingContext';
// import { ListeningProvider } from '../context/ListeningContext';
// import ListeningPanel from '../components/ListeningPanel';

// const BASE_URL = "https://englishapp-bf4s.onrender.com";

// // Reading Panel Component
// const ReadingPanel = ({ lesson, onClose, enrolled }) => {
//   const [currentQuestion, setCurrentQuestion] = useState(0);
//   const [userAnswers, setUserAnswers] = useState({});
//   const [showTranslation, setShowTranslation] = useState(false);

//   if (!lesson) return null;

//   return (
//     <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
//       <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
//         <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
//           <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
//             {lesson.title}
//           </h2>
//           <button
//             onClick={onClose}
//             className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
//           >
//             ✕
//           </button>
//         </div>

//         <div className="p-6">
//           {/* Reading Content */}
//           <div className="mb-6">
//             <div className="flex justify-between items-center mb-4">
//               <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
//                 Reading Content
//               </h3>
//               <button
//                 onClick={() => setShowTranslation(!showTranslation)}
//                 className="px-3 py-1 bg-blue-600 text-white rounded-lg text-sm"
//               >
//                 {showTranslation ? 'Hide Translation' : 'Show Translation'}
//               </button>
//             </div>
            
//             <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg mb-4">
//               <p className="text-gray-800 dark:text-gray-200 whitespace-pre-line leading-relaxed">
//                 {lesson.content}
//               </p>
//             </div>

//             {showTranslation && lesson.translation && (
//               <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-700">
//                 <h4 className="font-semibold text-blue-800 dark:text-blue-300 mb-2">
//                   Translation:
//                 </h4>
//                 <p className="text-blue-700 dark:text-blue-200 whitespace-pre-line">
//                   {lesson.translation}
//                 </p>
//               </div>
//             )}
//           </div>

//           {/* Vocabulary */}
//           {lesson.vocabulary && lesson.vocabulary.length > 0 && (
//             <div className="mb-6">
//               <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
//                 Vocabulary
//               </h3>
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
//                 {lesson.vocabulary.map((vocab, index) => (
//                   <div key={index} className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
//                     <div className="font-semibold text-gray-900 dark:text-white">
//                       {vocab.word}
//                     </div>
//                     <div className="text-gray-600 dark:text-gray-300 text-sm">
//                       {vocab.meaning}
//                     </div>
//                     {vocab.example && (
//                       <div className="text-gray-500 dark:text-gray-400 text-sm italic mt-1">
//                         "{vocab.example}"
//                       </div>
//                     )}
//                   </div>
//                 ))}
//               </div>
//             </div>
//           )}

//           {/* Questions */}
//           {lesson.questions && lesson.questions.length > 0 && (
//             <div>
//               <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
//                 Comprehension Questions ({currentQuestion + 1}/{lesson.questions.length})
//               </h3>
              
//               {lesson.questions.map((question, index) => (
//                 <div key={question.id} className={`mb-6 p-4 rounded-lg border ${
//                   index === currentQuestion 
//                     ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-700' 
//                     : 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600'
//                 }`}>
//                   <h4 className="font-medium text-gray-900 dark:text-white mb-3">
//                     {index + 1}. {question.question}
//                   </h4>

//                   {question.type === 'multiple-choice' && (
//                     <div className="space-y-2">
//                       {question.options.map((option, optIndex) => (
//                         <label key={optIndex} className="flex items-center space-x-3 p-2 hover:bg-gray-50 dark:hover:bg-gray-600 rounded cursor-pointer">
//                           <input
//                             type="radio"
//                             name={`question-${question.id}`}
//                             value={optIndex}
//                             checked={userAnswers[question.id] === optIndex}
//                             onChange={() => setUserAnswers(prev => ({
//                               ...prev,
//                               [question.id]: optIndex
//                             }))}
//                             className="w-4 h-4 text-blue-600"
//                           />
//                           <span className="text-gray-700 dark:text-gray-300">{option}</span>
//                         </label>
//                       ))}
//                     </div>
//                   )}

//                   {question.type === 'true-false' && (
//                     <div className="flex space-x-4">
//                       {['True', 'False'].map((option, optIndex) => (
//                         <label key={optIndex} className="flex items-center space-x-2 p-2 hover:bg-gray-50 dark:hover:bg-gray-600 rounded cursor-pointer">
//                           <input
//                             type="radio"
//                             name={`question-${question.id}`}
//                             value={optIndex}
//                             checked={userAnswers[question.id] === optIndex}
//                             onChange={() => setUserAnswers(prev => ({
//                               ...prev,
//                               [question.id]: optIndex
//                             }))}
//                             className="w-4 h-4 text-blue-600"
//                           />
//                           <span className="text-gray-700 dark:text-gray-300">{option}</span>
//                         </label>
//                       ))}
//                     </div>
//                   )}
//                 </div>
//               ))}

//               <div className="flex justify-between mt-6">
//                 <button
//                   onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
//                   disabled={currentQuestion === 0}
//                   className="px-4 py-2 bg-gray-600 text-white rounded-lg disabled:opacity-50 hover:bg-gray-700 transition-colors"
//                 >
//                   Previous
//                 </button>
//                 <button
//                   onClick={() => setCurrentQuestion(prev => Math.min(lesson.questions.length - 1, prev + 1))}
//                   disabled={currentQuestion === lesson.questions.length - 1}
//                   className="px-4 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50 hover:bg-blue-700 transition-colors"
//                 >
//                   Next
//                 </button>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };

// // Image Modal Component
// const ImageModal = ({ image, onClose }) => {
//   if (!image) return null;
  
//   return (
//     <div 
//       className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4"
//       onClick={onClose}
//     >
//       <div className="relative max-w-4xl max-h-full">
//         <button
//           onClick={onClose}
//           className="absolute -top-12 right-0 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors font-medium"
//         >
//           ✕ Close
//         </button>
//         <img
//           src={image}
//           alt="Full size"
//           className="max-w-full max-h-screen object-contain rounded-lg"
//           onClick={(e) => e.stopPropagation()}
//         />
//       </div>
//     </div>
//   );
// };

// export default function CourseDetailPage() {
//   const { id } = useParams();
//   const navigate = useNavigate();
  
//   const [course, setCourse] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [activeTab, setActiveTab] = useState("overview");
//   const [selectedImage, setSelectedImage] = useState(null);
//   const [pdfErrors, setPdfErrors] = useState({});
//   const [enrolled, setEnrolled] = useState(false);
//   const [enrollmentLoading, setEnrollmentLoading] = useState(false);
//   const [playingAudio, setPlayingAudio] = useState(null);
//   const [dailyVocabulary, setDailyVocabulary] = useState([]);
//   const [speakingTopics, setSpeakingTopics] = useState([]);
//   const [writingExercises, setWritingExercises] = useState([]);
//   const [grammarLessons, setGrammarLessons] = useState([]);
//   const [readingLessons, setReadingLessons] = useState([]);
//   const [listeningLessons, setListeningLessons] = useState([]);
  
//   // New states for reading panel
//   const [selectedReadingLesson, setSelectedReadingLesson] = useState(null);
//   const [showReadingPanel, setShowReadingPanel] = useState(false);
  
//   // New states for writing panel
  
//   const [selectedWritingExercise, setSelectedWritingExercise] = useState(null);
//   const [showWritingPanel, setShowWritingPanel] = useState(false);
  
//   // New state for listening panel
//   const [selectedListeningLesson, setSelectedListeningLesson] = useState(null);
//   const [showCreateListeningForm, setShowCreateListeningForm] = useState(false);
//   const [isCreatingListening, setIsCreatingListening] = useState(false);

//   const userId = localStorage.getItem("userId");
//   const userRole = localStorage.getItem("userRole");



//   // Fetch listening lessons
// const fetchListeningLessons = useCallback(async (courseId) => {
//   if (!courseId) return;
  
//   try {
//     const response = await axios.get(`${BASE_URL}/api/listening/course/${courseId}`);
//     if (response.data.success) {
//       const apiLessons = response.data.lessons || [];
//       console.log(`📡 API returned ${apiLessons.length} listening lessons`);
      
//       setListeningLessons(prev => {
//         const existingIds = new Set(prev.map(l => l._id?.toString()).filter(id => id));
//         const newLessons = apiLessons.filter(l => {
//           const lessonId = l._id?.toString();
//           return lessonId && !existingIds.has(lessonId);
//         });
//         const merged = [...prev, ...newLessons];
//         console.log(`🎧 Final listening lessons: ${merged.length}`);
//         return merged;
//       });
//     }
//   } catch (error) {
//     console.error('❌ Error fetching listening lessons:', error);
//   }
// }, []);

//   // Fetch course details
//   useEffect(() => {
//     const fetchCourse = async () => {
//       try {
//         console.log("🟡 Fetching course details for ID:", id);
//         const res = await axios.get(`${BASE_URL}/api/courses/${id}`);
//         console.log("✅ Course API response:", res.data);
        
//         const courseData = res.data.course || res.data;
        
//         if (!courseData) {
//           throw new Error("Course data is null or undefined");
//         }
        
//         setCourse(courseData);
        
//         // Extract speaking topics from ALL sections
//         let allSpeakingTopics = [];
//         if (courseData.sections && Array.isArray(courseData.sections)) {
//           courseData.sections.forEach((section, sectionIndex) => {
//             if (section.speakingTopics && Array.isArray(section.speakingTopics)) {
//               section.speakingTopics.forEach((topic, topicIndex) => {
//                 if (topic && (topic.title || topic.question)) {
//                   allSpeakingTopics.push({
//                     ...topic,
//                     id: topic._id || topic.id || `section-${sectionIndex}-topic-${topicIndex}`,
//                     title: topic.title || `Topic ${topicIndex + 1}`,
//                     question: topic.question || topic.prompt || 'No question provided',
//                     duration: topic.duration || 120,
//                     level: topic.level || 'beginner',
//                     prompt: topic.prompt || '',
//                     vocabulary: topic.vocabulary || [],
//                     tips: topic.tips || [],
//                     sectionTitle: section.title,
//                     sectionIndex: sectionIndex
//                   });
//                 }
//               });
//             }
//           });
//         }
        
//         setSpeakingTopics(allSpeakingTopics);
     

// // Extract writing exercises from ALL sections
// let allWritingExercises = [];
// if (courseData.sections && Array.isArray(courseData.sections)) {
//     courseData.sections.forEach((section, sectionIndex) => {
//         if (section.writingExercises && Array.isArray(section.writingExercises)) {
//             section.writingExercises.forEach((exercise, exerciseIndex) => {
//                 if (exercise && (exercise.title || exercise.prompt)) {
//                     allWritingExercises.push({
//                         ...exercise,
//                         id: exercise._id || exercise.id || `section-${sectionIndex}-exercise-${exerciseIndex}`,
//                         title: exercise.title || `Writing Exercise ${exerciseIndex + 1}`,
//                         prompt: exercise.prompt || 'No prompt provided',
//                         wordLimit: exercise.wordLimit || 200,
//                         hints: exercise.hints || [],
//                         difficulty: exercise.difficulty || 'medium',
//                         duration: exercise.duration || 30,
//                         focus: exercise.focus || '',
//                         listeningContent: exercise.listeningContent || '',
//                         audioUrl: exercise.audioUrl || '',
//                         vocabulary: exercise.vocabulary || [],
//                         keyPoints: exercise.keyPoints || [],
//                         sectionTitle: section.title,
//                         sectionIndex: sectionIndex
//                     });
//                 }
//             });
//         }
//     });
// }
// setWritingExercises(allWritingExercises);
// console.log('✍️ Writing exercises found:', allWritingExercises.length, allWritingExercises);

     
     
//         // Extract grammar lessons from ALL sections
//         let allGrammarLessons = [];
//         if (courseData.sections && Array.isArray(courseData.sections)) {
//           courseData.sections.forEach((section, sectionIndex) => {
//             if (section.grammarLessons && Array.isArray(section.grammarLessons)) {
//               section.grammarLessons.forEach((lesson, lessonIndex) => {
//                 if (lesson && lesson.title) {
//                   const lessonId = lesson._id || lesson.id || `section-${sectionIndex}-lesson-${lessonIndex}`;
                  
//                   allGrammarLessons.push({
//                     ...lesson,
//                     id: lessonId,
//                     _id: lessonId,
//                     title: lesson.title || `Grammar Lesson ${lessonIndex + 1}`,
//                     slug: lesson.slug || `grammar-lesson-${lessonIndex + 1}`,
//                     description: lesson.description || '',
//                     level: lesson.level || 'A1',
//                     order: lesson.order || lessonIndex,
//                     estimatedDuration: lesson.estimatedDuration || 15,
//                     isActive: lesson.isActive !== undefined ? lesson.isActive : true,
//                     sections: (lesson.sections || []).map((section, secIndex) => ({
//                       id: section.id || `section-${secIndex}`,
//                       type: section.type,
//                       order: section.order || secIndex,
//                       content: section.content
//                     })),
//                     sectionTitle: section.title,
//                     sectionIndex: sectionIndex
//                   });
//                 }
//               });
//             }
//           });
//         }
        
//         setGrammarLessons(allGrammarLessons);

//         // Extract reading lessons from ALL sections
//         let allReadingLessons = [];
//         if (courseData.sections && Array.isArray(courseData.sections)) {
//           courseData.sections.forEach((section, sectionIndex) => {
//             if (section.readingLessons && Array.isArray(section.readingLessons)) {
//               section.readingLessons.forEach((lesson, lessonIndex) => {
//                 if (lesson && lesson.title) {
//                   const lessonId = lesson._id || lesson.id || `section-${sectionIndex}-reading-${lessonIndex}`;
                  
//                   allReadingLessons.push({
//                     ...lesson,
//                     id: lessonId,
//                     _id: lessonId,
//                     title: lesson.title || `Reading Lesson ${lessonIndex + 1}`,
//                     slug: lesson.slug || `reading-lesson-${lessonIndex + 1}`,
//                     content: lesson.content || '',
//                     translation: lesson.translation || '',
//                     level: lesson.level || 'A2',
//                     category: lesson.category || '',
//                     estimatedReadTime: lesson.estimatedReadTime || 10,
//                     wordCount: lesson.wordCount || 0,
//                     tags: lesson.tags || [],
//                     audioUrl: lesson.audioUrl || '',
//                     vocabulary: lesson.vocabulary || [],
//                     questions: lesson.questions || [],
//                     sectionTitle: section.title,
//                     sectionIndex: sectionIndex,
//                     order: lesson.order || lessonIndex
//                   });
//                 }
//               });
//             }
//           });
//         }
        
//         setReadingLessons(allReadingLessons);


// // Extract listening lessons from ALL sections
// let allListeningLessons = [];
// if (courseData.sections && Array.isArray(courseData.sections)) {
//   courseData.sections.forEach((section, sectionIndex) => {
//     if (section.listeningLessons && Array.isArray(section.listeningLessons)) {
//       section.listeningLessons.forEach((lesson, lessonIndex) => {
//         if (lesson && lesson.title) {
//           allListeningLessons.push({
//             ...lesson,
//             id: lesson._id || lesson.id,
//             _id: lesson._id,
//             title: lesson.title,
//             description: lesson.description || '',
//             level: lesson.level || 'intermediate',
//             duration: lesson.duration || 0,
//             audioUrl: lesson.audioUrl || '',  // ← مطمئن شوید اینجا مقدار دارد
//             transcript: lesson.transcript || '',
//             vocabulary: lesson.vocabulary || [],
//             questions: lesson.questions || [],
//             sectionTitle: section.title,
//             sectionIndex: sectionIndex
//           });
//         }
//       });
//     }
//   });
// }

// setListeningLessons(allListeningLessons);
       


// // فقط درس‌هایی که audioUrl معتبر دارند نمایش بده
// const validListeningLessons = allListeningLessons.filter(lesson => 
//   lesson.audioUrl && lesson.audioUrl.trim() !== '' && !lesson.audioUrl.startsWith('blob:')
// );
// setListeningLessons(validListeningLessons);

// // Merge with existing listening lessons
// if (validListeningLessons.length > 0) {
//   setListeningLessons(prev => {
//     const existingIds = new Set(prev.map(l => l._id?.toString()).filter(id => id));
//     const newLessons = validListeningLessons.filter(l => {
//       if (!l._id) return false;
//       return !existingIds.has(l._id.toString());
//     });
//     const merged = [...prev, ...newLessons];
//     console.log(`🎧 Merged listening lessons: ${merged.length} total (${prev.length} existing + ${newLessons.length} new)`);
//     return merged;
//   });
// }

//         // Fetch listening lessons separately from API
//         // await fetchListeningLessons(courseData._id);

//         // Check enrollment
//         if (userId && courseData.learners && Array.isArray(courseData.learners)) {
//           const isEnrolled = courseData.learners.some(learner => {
//             if (typeof learner === 'object') {
//               return learner.user === userId || learner.user?._id === userId;
//             }
//             return learner === userId;
//           });
//           setEnrolled(isEnrolled);
//           console.log("📚 Enrollment status:", isEnrolled);
//         }

//       } catch (err) {
//         console.error("❌ Error fetching course:", err);
//         setError("Error loading course details. Please try again.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     if (id) {
//       fetchCourse();
//     } else {
//       setError("Course ID is missing");
//       setLoading(false);
//     }
//   }, [id, userId, fetchListeningLessons]);

//   // Get full file URL with proper encoding
//   const getFileUrl = (filePath) => {
//     if (!filePath) return '';
    
//     if (filePath.startsWith('http')) return filePath;
    
//     if (filePath.startsWith('/uploads')) {
//       return `${BASE_URL}${filePath}`;
//     }
    
//     return `${BASE_URL}/uploads/${filePath}`;
//   };

//   // Handle enrollment
//   const handleEnrollment = async () => {
//     if (!userId) {
//       alert("Please log in to enroll in this course");
//       return;
//     }

//     setEnrollmentLoading(true);
//     try {
//       const res = await axios.post(`${BASE_URL}/api/courses/${id}/enroll`, {
//         userId
//       });

//       if (res.data.success) {
//         setEnrolled(true);
//         setCourse(prev => ({
//           ...prev,
//           learners: [...(prev.learners || []), { user: userId, enrolledAt: new Date() }]
//         }));
//         alert("Successfully enrolled in the course!");
//       }
//     } catch (err) {
//       console.error("Enrollment error:", err);
//       alert("Error enrolling in course");
//     } finally {
//       setEnrollmentLoading(false);
//     }
//   };

//   // Play audio function
//   const playAudio = async (audioUrl) => {
//     console.log("🎵 Attempting to play audio:", audioUrl);
    
//     if (playingAudio) {
//       playingAudio.pause();
//       setPlayingAudio(null);
//     }

//     const fullAudioUrl = getFileUrl(audioUrl);
//     console.log("🎵 Full audio URL:", fullAudioUrl);

//     try {
//       const audio = new Audio(fullAudioUrl);
      
//       audio.onloadeddata = () => {
//         console.log("✅ Audio loaded successfully");
//         audio.play().then(() => {
//           setPlayingAudio(audio);
//           console.log("🎵 Audio playback started");
//         }).catch(error => {
//           console.error("❌ Audio play failed:", error);
//           alert("Cannot play audio. Please check if the file exists.");
//         });
//       };
      
//       audio.onerror = (e) => {
//         console.error("❌ Audio loading error:", e);
//         alert("Error loading audio file. Please try downloading it instead.");
//       };
      
//       audio.onended = () => {
//         console.log("✅ Audio playback completed");
//         setPlayingAudio(null);
//       };

//     } catch (error) {
//       console.error("❌ Audio initialization error:", error);
//       alert("Error initializing audio player.");
//     }
//   };

//   const stopAudio = () => {
//     if (playingAudio) {
//       playingAudio.pause();
//       playingAudio.currentTime = 0;
//       setPlayingAudio(null);
//     }
//   };

//   // YouTube helper functions
//   const getYouTubeVideoId = (url) => {
//     if (!url) return null;
    
//     const patterns = [
//       /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/,
//       /youtube\.com\/embed\/([^?]+)/,
//       /youtube\.com\/v\/([^?]+)/
//     ];
    
//     for (let pattern of patterns) {
//       const match = url.match(pattern);
//       if (match && match[1]) {
//         return match[1];
//       }
//     }
//     return null;
//   };

//   const getPlaylistId = (url) => {
//     if (!url) return null;
//     const match = url.match(/[&?]list=([^&]+)/);
//     return match ? match[1] : null;
//   };

//   const isPlaylistUrl = (url) => {
//     return url && (url.includes('list=') || url.includes('/playlist'));
//   };

//   const isYouTubeUrl = (url) => {
//     return url && (url.includes('youtube.com') || url.includes('youtu.be'));
//   };

//   const getYouTubeEmbedUrl = (url) => {
//     if (!url) return null;
    
//     console.log('🎬 Processing YouTube URL:', url);
    
//     let videoId = null;
//     const patterns = [
//       /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&?#]+)/,
//       /youtube\.com\/embed\/([^?]+)/,
//       /youtube\.com\/v\/([^?]+)/,
//       /youtube\.com\/shorts\/([^?]+)/
//     ];
    
//     for (let pattern of patterns) {
//       const match = url.match(pattern);
//       if (match && match[1]) {
//         videoId = match[1];
//         break;
//       }
//     }
    
//     if (!videoId) {
//       console.error('❌ Could not extract video ID from URL:', url);
//       return null;
//     }
    
//     console.log('✅ Extracted video ID:', videoId);
    
//     let playlistId = null;
//     const playlistMatch = url.match(/[&?]list=([^&?#]+)/);
//     if (playlistMatch && playlistMatch[1]) {
//       playlistId = playlistMatch[1];
//       console.log('✅ Found playlist ID:', playlistId);
//     }
    
//     let embedUrl = `https://www.youtube.com/embed/${videoId}`;
//     const params = new URLSearchParams();
//     params.set('rel', '0');
//     params.set('modestbranding', '1');
//     params.set('playsinline', '1');
//     params.set('enablejsapi', '1');
//     params.set('origin', window.location.origin);
    
//     if (playlistId) {
//       params.set('list', playlistId);
//     }
    
//     embedUrl += `?${params.toString()}`;
//     console.log('🎬 Generated embed URL:', embedUrl);
//     return embedUrl;
//   };

//   // Check if this is a seed course
//   const isSeedCourse = () => {
//     return course && 
//            course.externalLinks && 
//            course.externalLinks.length > 0 && 
//            (!course.sections || course.sections.length === 0);
//   };

//   const hasExternalLinks = () => {
//     return course && course.externalLinks && course.externalLinks.length > 0;
//   };

//   const getLinkType = (url) => {
//     if (!url) return 'Website';
//     if (isYouTubeUrl(url)) return 'YouTube';
//     if (url.includes('edx.org')) return 'edX';
//     if (url.includes('coursera.org')) return 'Coursera';
//     if (url.includes('futurelearn.com')) return 'FutureLearn';
//     if (url.includes('alison.com')) return 'Alison';
//     if (url.includes('duolingo.com')) return 'Duolingo';
//     if (url.includes('britishcouncil.org')) return 'British Council';
//     if (url.includes('bbc.co.uk')) return 'BBC Learning';
//     return 'Course Website';
//   };

//   const handlePdfError = (resourceIndex) => {
//     setPdfErrors(prev => ({
//       ...prev,
//       [resourceIndex]: true
//     }));
//   };

//   const handleStartReading = (lesson) => {
//     setSelectedReadingLesson(lesson);
//     setShowReadingPanel(true);
//   };

// const handleStartWriting = (exercise) => {
//   console.log('✍️ Starting writing exercise:', exercise);
  
//   // اطمینان از اینکه exercise کامل است
//   const fullExercise = {
//     ...exercise,
//     _id: exercise._id || exercise.id,
//     prompt: exercise.prompt || exercise.mainTaskTopic || 'No prompt provided',
//     hints: exercise.hints || [],
//     wordLimit: exercise.wordLimit || 200,
//     duration: exercise.duration || 30,
//     level: exercise.level || 'B1'
//   };
  
//   setSelectedWritingExercise(fullExercise);
//   setShowWritingPanel(true);
// };



// const handleCloseWritingPanel = () => {
//   setShowWritingPanel(false);
//   setSelectedWritingExercise(null);
// };


//   // Check content availability
//   const hasSpeakingTopics = speakingTopics && speakingTopics.length > 0;
//   const hasWritingExercises = writingExercises && writingExercises.length > 0;
//   const hasGrammarLessons = grammarLessons && grammarLessons.length > 0;
//   const hasReadingLessons = readingLessons && readingLessons.length > 0;
//   const hasListeningLessons = listeningLessons && listeningLessons.length > 0;
//   const hasCurriculum = course && course.sections && course.sections.length > 0;
//   const hasYouTubeVideos = course && course.youtubeUrls && course.youtubeUrls.length > 0;
//   const hasAudio = course && course.sections && course.sections.some(section => 
//     section.audios && section.audios.length > 0
//   );
//   const hasDocuments = course && course.sections && course.sections.some(section => 
//     section.pdfs && section.pdfs.length > 0
//   );
//   const hasVideos = course && course.sections && course.sections.some(section => 
//     section.videos && section.videos.length > 0
//   );

//   // RENDER CURRICULUM PREVIEW (for non-enrolled users)
//   const renderCurriculumPreview = () => {
//     if (!course || !course.sections) {
//       return (
//         <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
//           <div className="text-6xl mb-4">📚</div>
//           <p className="text-gray-600 dark:text-gray-400 text-lg">
//             {!course ? "Loading course..." : "No curriculum available for this course"}
//           </p>
//         </div>
//       );
//     }

//     const allSections = course.sections;
    
//     if (allSections.length === 0) {
//       return (
//         <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
//           <div className="text-6xl mb-4">📚</div>
//           <p className="text-gray-600 dark:text-gray-400 text-lg">No curriculum available for this course</p>
//         </div>
//       );
//     }

//     return (
//       <div className="space-y-6">
//         <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//           <h2 className="text-2xl font-bold text-gray-900 dark:text-white">📚 Course Curriculum (Preview)</h2>
//           <div className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-full text-sm">
//             🔒 Enroll to access all content
//           </div>
//         </div>

//         <div className="space-y-4">
//           {allSections.map((section, sectionIndex) => (
//             <div key={sectionIndex} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
//               <div className="bg-gray-50 dark:bg-gray-700/50 px-6 py-4 border-b border-gray-200 dark:border-gray-600">
//                 <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
//                   <div className="flex-1">
//                     <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
//                       <span className="text-gray-500 dark:text-gray-400 text-sm font-normal mr-2">
//                         Section {sectionIndex + 1}
//                       </span>
//                       {section.title || `Section ${sectionIndex + 1}`}
//                     </h3>
//                     {section.description && (
//                       <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">{section.description}</p>
//                     )}
//                   </div>
//                   <div className="text-sm text-gray-500 dark:text-gray-400">
//                     {section.videos?.length || 0} videos • 
//                     {section.audios?.length || 0} audio • 
//                     {section.pdfs?.length || 0} documents
//                   </div>
//                 </div>
//               </div>

//               <div className="p-6 space-y-6">
//                 {section.videos && section.videos.length > 0 && (
//                   <div className="space-y-3">
//                     <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
//                       <span>🎥</span>
//                       Videos ({section.videos.length})
//                     </h4>
//                     <div className="space-y-2">
//                       {section.videos.slice(0, 3).map((video, videoIndex) => (
//                         <div key={videoIndex} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
//                           <div className="flex items-center gap-3">
//                             <div className="text-lg">▶️</div>
//                             <div>
//                               <h5 className="font-medium text-gray-900 dark:text-white">{video.title}</h5>
//                               <span className="text-sm text-gray-500 dark:text-gray-400">
//                                 Video • {video.duration || 'N/A'}
//                               </span>
//                             </div>
//                           </div>
//                           <span className="text-gray-400 text-xl">🔒</span>
//                         </div>
//                       ))}
//                       {section.videos.length > 3 && (
//                         <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-2">
//                           +{section.videos.length - 3} more videos
//                         </p>
//                       )}
//                     </div>
//                   </div>
//                 )}

//                 {section.pdfs && section.pdfs.length > 0 && (
//                   <div className="space-y-3">
//                     <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
//                       <span>📄</span>
//                       Documents ({section.pdfs.length})
//                     </h4>
//                     <div className="space-y-2">
//                       {section.pdfs.slice(0, 2).map((pdf, pdfIndex) => (
//                         <div key={pdfIndex} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
//                           <div className="flex items-center gap-3">
//                             <div className="text-lg">📕</div>
//                             <div>
//                               <h5 className="font-medium text-gray-900 dark:text-white">{pdf.title}</h5>
//                               <span className="text-sm text-gray-500 dark:text-gray-400">
//                                 PDF Document
//                               </span>
//                             </div>
//                           </div>
//                           <span className="text-gray-400 text-xl">🔒</span>
//                         </div>
//                       ))}
//                       {section.pdfs.length > 2 && (
//                         <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-2">
//                           +{section.pdfs.length - 2} more documents
//                         </p>
//                       )}
//                     </div>
//                   </div>
//                 )}

//                 {(section.speakingTopics?.length > 0 || section.writingExercises?.length > 0 || 
//                   section.grammarLessons?.length > 0 || section.readingLessons?.length > 0 ||
//                   section.listeningLessons?.length > 0) && (
//                   <div className="text-center py-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg border border-dashed border-blue-300 dark:border-blue-700">
//                     <div className="text-2xl mb-2">🔓</div>
//                     <p className="text-gray-700 dark:text-gray-300 font-medium">
//                       {section.speakingTopics?.length > 0 && `🎤 ${section.speakingTopics.length} Speaking • `}
//                       {section.writingExercises?.length > 0 && `✍️ ${section.writingExercises.length} Writing • `}
//                       {section.grammarLessons?.length > 0 && `📚 ${section.grammarLessons.length} Grammar • `}
//                       {section.readingLessons?.length > 0 && `📖 ${section.readingLessons.length} Reading • `}
//                       {section.listeningLessons?.length > 0 && `🎧 ${section.listeningLessons.length} Listening`}
//                     </p>
//                     <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
//                       Enroll to unlock these interactive exercises
//                     </p>
//                   </div>
//                 )}
//               </div>
//             </div>
//           ))}
//         </div>

//         <div className="text-center py-8">
//           <button
//             onClick={handleEnrollment}
//             disabled={enrollmentLoading}
//             className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-300 hover:scale-105"
//           >
//             {enrollmentLoading ? 'Enrolling...' : '🎓 Enroll Now to Access Full Curriculum'}
//           </button>
//           <p className="text-sm text-gray-500 dark:text-gray-400 mt-3">
//             Enroll to unlock all videos, documents, speaking, writing, grammar, reading and listening exercises
//           </p>
//         </div>
//       </div>
//     );
//   };

//   // RENDER FULL CURRICULUM (for enrolled users)
//   const renderCurriculumFull = () => {
//     if (!course || !course.sections) {
//       return (
//         <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
//           <div className="text-6xl mb-4">📚</div>
//           <p className="text-gray-600 dark:text-gray-400 text-lg">
//             {!course ? "Loading course..." : "No curriculum available for this course"}
//           </p>
//         </div>
//       );
//     }

//     const allSections = course.sections;
    
//     if (allSections.length === 0) {
//       return (
//         <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
//           <div className="text-6xl mb-4">📚</div>
//           <p className="text-gray-600 dark:text-gray-400 text-lg">No curriculum available for this course</p>
//         </div>
//       );
//     }

//     return (
//       <div className="space-y-6">
//         <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//           <h2 className="text-2xl font-bold text-gray-900 dark:text-white">📚 Course Curriculum</h2>
//           <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
//             <span>{allSections.length} Sections</span>
//             <span>•</span>
//             <span>
//               {allSections.reduce((total, section) => 
//                 total + (section.videos?.length || 0) + (section.pdfs?.length || 0) + 
//                 (section.audios?.length || 0) + (section.slides?.length || 0) + 
//                 (section.vocabularies?.length || 0) + (section.speakingTopics?.length || 0) + 
//                 (section.writingExercises?.length || 0) + (section.grammarLessons?.length || 0) +
//                 (section.readingLessons?.length || 0) + (section.listeningLessons?.length || 0), 0)
//               } Items
//             </span>
//           </div>
//         </div>

//         <div className="space-y-4">
//           {allSections.map((section, sectionIndex) => (
//             <div key={sectionIndex} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all duration-300">
//               <div className="bg-gray-50 dark:bg-gray-700/50 px-6 py-4 border-b border-gray-200 dark:border-gray-600">
//                 <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
//                   <div className="flex-1">
//                     <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
//                       <span className="text-gray-500 dark:text-gray-400 text-sm font-normal mr-2">
//                         Section {sectionIndex + 1}
//                       </span>
//                       {section.title || `Section ${sectionIndex + 1}`}
//                     </h3>
//                     {section.description && (
//                       <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">{section.description}</p>
//                     )}
//                     <div className="flex flex-wrap gap-2">
//                       <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
//                         section.sectionType === 'grammar' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
//                         section.sectionType === 'writing' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' :
//                         section.sectionType === 'listening' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
//                         section.sectionType === 'speaking' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
//                         section.sectionType === 'pronunciation' ? 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200' :
//                         section.sectionType === 'vocabulary' ? 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200' :
//                         section.sectionType === 'reading' ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200' :
//                         'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
//                       }`}>
//                         {section.sectionType || 'content'}
//                       </span>
//                     </div>
//                   </div>
//                   <div className="text-sm text-gray-500 dark:text-gray-400">
//                     {section.videos?.length || 0} videos • 
//                     {section.audios?.length || 0} audio • 
//                     {section.pdfs?.length || 0} documents •
//                     {section.slides?.length || 0} slides •
//                     {section.vocabularies?.length || 0} vocabulary •
//                     {section.speakingTopics?.length || 0} speaking •
//                     {section.writingExercises?.length || 0} writing •
//                     {section.grammarLessons?.length || 0} grammar •
//                     {section.readingLessons?.length || 0} reading •
//                     {section.listeningLessons?.length || 0} listening
//                   </div>
//                 </div>
//               </div>

//               <div className="p-6 space-y-6">
//                 {section.videos && section.videos.length > 0 && (
//                   <div className="space-y-3">
//                     <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
//                       <span>🎥</span>
//                       Videos ({section.videos.length})
//                     </h4>
//                     <div className="space-y-2">
//                       {section.videos.map((video, videoIndex) => (
//                         <div key={videoIndex} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
//                           <div className="flex items-center gap-3">
//                             <div className="text-lg">▶️</div>
//                             <div>
//                               <h5 className="font-medium text-gray-900 dark:text-white">{video.title}</h5>
//                               <span className="text-sm text-gray-500 dark:text-gray-400">
//                                 Video • {video.duration || 'N/A'} • {video.fileSize || 'N/A'}
//                               </span>
//                             </div>
//                           </div>
//                           <a 
//                             href={getFileUrl(video.videoUrl)}
//                             target="_blank"
//                             rel="noopener noreferrer"
//                             className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors font-medium"
//                           >
//                             Watch
//                           </a>
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 )}

//                 {section.pdfs && section.pdfs.length > 0 && (
//                   <div className="space-y-3">
//                     <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
//                       <span>📄</span>
//                       Documents ({section.pdfs.length})
//                     </h4>
//                     <div className="space-y-2">
//                       {section.pdfs.map((pdf, pdfIndex) => (
//                         <div key={pdfIndex} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
//                           <div className="flex items-center gap-3">
//                             <div className="text-lg">📕</div>
//                             <div>
//                               <h5 className="font-medium text-gray-900 dark:text-white">{pdf.title}</h5>
//                               <span className="text-sm text-gray-500 dark:text-gray-400">
//                                 PDF Document • {pdf.fileSize || 'N/A'}
//                               </span>
//                             </div>
//                           </div>
//                           <a 
//                             href={getFileUrl(pdf.pdfUrl)}
//                             target="_blank"
//                             rel="noopener noreferrer"
//                             className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors font-medium"
//                           >
//                             View
//                           </a>
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 )}

//                 {section.audios && section.audios.length > 0 && (
//                   <div className="space-y-3">
//                     <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
//                       <span>🎵</span>
//                       Audio Files ({section.audios.length})
//                     </h4>
//                     <div className="space-y-2">
//                       {section.audios.map((audio, audioIndex) => (
//                         <div key={audioIndex} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
//                           <div className="flex items-center gap-3">
//                             <div className="text-lg">🎧</div>
//                             <div>
//                               <h5 className="font-medium text-gray-900 dark:text-white">{audio.title}</h5>
//                               <span className="text-sm text-gray-500 dark:text-gray-400">
//                                 Audio • {audio.duration || 'N/A'} • {audio.fileSize || 'N/A'}
//                               </span>
//                             </div>
//                           </div>
//                           <div className="flex items-center gap-2">
//                             <button
//                               onClick={() => playAudio(audio.audioUrl)}
//                               className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors font-medium"
//                             >
//                               {playingAudio && playingAudio.src === getFileUrl(audio.audioUrl) ? '⏸️ Pause' : '▶️ Play'}
//                             </button>
//                             <a 
//                               href={getFileUrl(audio.audioUrl)}
//                               target="_blank"
//                               rel="noopener noreferrer"
//                               className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors font-medium"
//                               download
//                             >
//                               Download
//                             </a>
//                           </div>
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 )}

//                 {section.slides && section.slides.length > 0 && (
//                   <div className="space-y-3">
//                     <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
//                       <span>📊</span>
//                       Slides ({section.slides.length})
//                     </h4>
//                     <div className="space-y-2">
//                       {section.slides.map((slide, slideIndex) => (
//                         <div key={slideIndex} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
//                           <div className="flex items-center gap-3">
//                             <div className="text-lg">📈</div>
//                             <div>
//                               <h5 className="font-medium text-gray-900 dark:text-white">{slide.title}</h5>
//                               <span className="text-sm text-gray-500 dark:text-gray-400">
//                                 Presentation • {slide.slideCount || 'N/A'} slides
//                               </span>
//                             </div>
//                           </div>
//                           <a 
//                             href={getFileUrl(slide.slideUrl)}
//                             target="_blank"
//                             rel="noopener noreferrer"
//                             className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors font-medium"
//                           >
//                             View
//                           </a>
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 )}

//                 {section.vocabularies && section.vocabularies.length > 0 && (
//                   <div className="space-y-3">
//                     <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
//                       <span>📖</span>
//                       Vocabulary ({section.vocabularies.length})
//                     </h4>
//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
//                       {section.vocabularies.map((vocab, vocabIndex) => (
//                         <div key={vocabIndex} className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg border border-blue-200 dark:border-blue-700 p-4">
//                           <div className="flex justify-between items-start">
//                             <div className="flex-1">
//                               <h5 className="font-semibold text-gray-900 dark:text-white">{vocab.word}</h5>
//                               <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{vocab.meaning}</p>
//                               {vocab.pronunciation && (
//                                 <p className="text-xs text-gray-500 dark:text-gray-500 font-mono mt-1">
//                                   {vocab.pronunciation}
//                                 </p>
//                               )}
//                               {vocab.example && (
//                                 <p className="text-sm text-gray-600 dark:text-gray-400 italic mt-2 border-l-4 border-purple-500 pl-3 py-1">
//                                   "{vocab.example}"
//                                 </p>
//                               )}
//                             </div>
//                             {vocab.audioUrl && (
//                               <button
//                                 onClick={() => playAudio(vocab.audioUrl)}
//                                 className="ml-2 p-2 bg-green-600 text-white rounded-full hover:bg-green-700 transition-colors"
//                               >
//                                 {playingAudio && playingAudio.src === getFileUrl(vocab.audioUrl) ? '⏸️' : '🔊'}
//                               </button>
//                             )}
//                           </div>
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 )}

//                 {section.speakingTopics && section.speakingTopics.length > 0 && (
//                   <div className="space-y-3">
//                     <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
//                       <span>🎤</span>
//                       Speaking Practice ({section.speakingTopics.length})
//                     </h4>
//                     <div className="space-y-2">
//                       {section.speakingTopics.map((topic, topicIndex) => (
//                         <div key={topicIndex} className="flex items-center justify-between p-3 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg border border-purple-200 dark:border-purple-700 hover:bg-purple-100 dark:hover:bg-purple-700 transition-colors">
//                           <div className="flex items-center gap-3">
//                             <div className="text-lg">🎤</div>
//                             <div>
//                               <h5 className="font-medium text-gray-900 dark:text-white">{topic.title}</h5>
//                               <span className="text-sm text-gray-600 dark:text-gray-400">
//                                 Speaking Exercise • {Math.floor(topic.duration / 60)} min • {topic.level}
//                               </span>
//                             </div>
//                           </div>
//                           <button
//                             onClick={() => setActiveTab("speaking")}
//                             className="px-4 py-2 bg-purple-600 text-white text-sm rounded-lg hover:bg-purple-700 transition-colors font-medium"
//                           >
//                             Practice
//                           </button>
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 )}

//                 {section.writingExercises && section.writingExercises.length > 0 && (
//                   <div className="space-y-3">
//                     <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
//                       <span>✍️</span>
//                       Writing Practice ({section.writingExercises.length})
//                     </h4>
//                     <div className="space-y-2">
//                       {section.writingExercises.map((exercise, exerciseIndex) => (
//                         <div key={exerciseIndex} className="flex items-center justify-between p-3 bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-lg border border-orange-200 dark:border-orange-700 hover:bg-orange-100 dark:hover:bg-orange-700 transition-colors">
//                           <div className="flex items-center gap-3">
//                             <div className="text-lg">✍️</div>
//                             <div>
//                               <h5 className="font-medium text-gray-900 dark:text-white">{exercise.title}</h5>
//                               <span className="text-sm text-gray-600 dark:text-gray-400">
//                                 Writing Exercise • {exercise.wordLimit} words • {exercise.difficulty}
//                               </span>
//                             </div>
//                           </div>
//                           <button
//                             onClick={() => handleStartWriting(exercise)}
//                             className="px-4 py-2 bg-orange-600 text-white text-sm rounded-lg hover:bg-orange-700 transition-colors font-medium"
//                           >
//                             Practice
//                           </button>
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 )}

//                 {section.grammarLessons && section.grammarLessons.length > 0 && (
//                   <div className="space-y-3">
//                     <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
//                       <span>📚</span>
//                       Grammar Lessons ({section.grammarLessons.length})
//                     </h4>
//                     <div className="space-y-2">
//                       {section.grammarLessons.map((lesson, lessonIndex) => (
//                         <div key={lessonIndex} className="flex items-center justify-between p-3 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-lg border border-green-200 dark:border-green-700 hover:bg-green-100 dark:hover:bg-green-700 transition-colors">
//                           <div className="flex items-center gap-3">
//                             <div className="text-lg">📚</div>
//                             <div>
//                               <h5 className="font-medium text-gray-900 dark:text-white">{lesson.title}</h5>
//                               <span className="text-sm text-gray-600 dark:text-gray-400">
//                                 Grammar Lesson • {lesson.level} • {lesson.estimatedDuration} min
//                               </span>
//                             </div>
//                           </div>
//                           <button
//                             onClick={() => setActiveTab("grammar")}
//                             className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors font-medium"
//                           >
//                             Learn
//                           </button>
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 )}

//                 {section.readingLessons && section.readingLessons.length > 0 && (
//                   <div className="space-y-3">
//                     <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
//                       <span>📖</span>
//                       Reading Lessons ({section.readingLessons.length})
//                     </h4>
//                     <div className="space-y-2">
//                       {section.readingLessons.map((lesson, lessonIndex) => (
//                         <div key={lessonIndex} className="flex items-center justify-between p-3 bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 rounded-lg border border-indigo-200 dark:border-indigo-700 hover:bg-indigo-100 dark:hover:bg-indigo-700 transition-colors">
//                           <div className="flex items-center gap-3">
//                             <div className="text-lg">📖</div>
//                             <div>
//                               <h5 className="font-medium text-gray-900 dark:text-white">{lesson.title}</h5>
//                               <span className="text-sm text-gray-600 dark:text-gray-400">
//                                 Reading Lesson • {lesson.level} • {lesson.estimatedReadTime} min read
//                               </span>
//                             </div>
//                           </div>
//                           <button
//                             onClick={() => handleStartReading(lesson)}
//                             className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors font-medium"
//                           >
//                             Read
//                           </button>
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 )}

//                 {/* Listening Lessons Section */}


//                 {section.listeningLessons && section.listeningLessons.length > 0 && (
//   <div className="space-y-3">
//     <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
//       <span>🎧</span>
//       Listening Lessons ({section.listeningLessons.length})
//     </h4>
//     <div className="space-y-2">
//       {section.listeningLessons.map((lesson, lessonIndex) => (
//         <div key={lessonIndex} className="flex items-center justify-between p-3 bg-gradient-to-r from-green-50 to-teal-50 dark:from-green-900/20 dark:to-teal-900/20 rounded-lg border border-green-200 dark:border-green-700 hover:bg-green-100 dark:hover:bg-green-700 transition-colors">
//           <div className="flex items-center gap-3">
//             <div className="text-lg">🎧</div>
//             <div>
//               <h5 className="font-medium text-gray-900 dark:text-white">{lesson.title}</h5>
//               <span className="text-sm text-gray-600 dark:text-gray-400">
//                 Listening Lesson • {lesson.level} • {Math.floor((lesson.duration || 0) / 60)} min
//               </span>
//             </div>
//           </div>
//           <button
//             onClick={() => {
//               localStorage.setItem('currentCourseId', course._id);
//               setSelectedListeningLesson(lesson);
//             }}
//             className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors font-medium"
//           >
//             Listen
//           </button>
//         </div>
//       ))}
//     </div>
//   </div>
// )}

//               </div>
//             </div>
//           ))}
//         </div>
//       </div>
//     );
//   };

//   // Render vocabulary tab
//   const renderVocabularyTab = () => {
//     if (!enrolled) {
//       return (
//         <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
//           <div className="text-6xl mb-4">🔒</div>
//           <p className="text-gray-600 dark:text-gray-400 text-lg mb-4">
//             Please enroll in this course to access daily vocabulary
//           </p>
//           <button
//             onClick={handleEnrollment}
//             className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg transition-colors font-semibold"
//           >
//             Enroll Now
//           </button>
//         </div>
//       );
//     }

//     return (
//       <div className="space-y-6">
//         <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl p-6">
//           <h2 className="text-2xl font-bold mb-2">📚 Daily Vocabulary</h2>
//           <p className="text-purple-100">
//             Learn new English words every day to improve your language skills
//           </p>
//         </div>

//         <VocabularyManager 
//           onVocabularyUpdate={setDailyVocabulary}
//         />

//         {renderCourseVocabulary()}
//       </div>
//     );
//   };

//   const renderCourseVocabulary = () => {
//     if (!course || !course.sections) return null;

//     const allVocabularies = [];
    
//     course.sections.forEach(section => {
//       if (section.vocabularies && section.vocabularies.length > 0) {
//         section.vocabularies.forEach(vocab => {
//           allVocabularies.push({
//             ...vocab,
//             section: section.title
//           });
//         });
//       }
//     });

//     if (allVocabularies.length === 0) return null;

//     return (
//       <div className="mt-8">
//         <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
//           📖 Course Vocabulary ({allVocabularies.length} words)
//         </h3>
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//           {allVocabularies.map((vocab, index) => (
//             <div key={index} className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg border border-blue-200 dark:border-blue-700 p-4">
//               <div className="flex justify-between items-start mb-3">
//                 <h4 className="font-semibold text-gray-900 dark:text-white text-lg">
//                   {vocab.word}
//                 </h4>
//                 <span className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 px-2 py-1 rounded-full">
//                   {vocab.section}
//                 </span>
//               </div>
              
//               <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">
//                 {vocab.meaning}
//               </p>
              
//               {vocab.pronunciation && (
//                 <p className="text-gray-500 dark:text-gray-500 text-xs font-mono mb-2">
//                   {vocab.pronunciation}
//                 </p>
//               )}
              
//               {vocab.example && (
//                 <p className="text-gray-600 dark:text-gray-400 text-sm italic border-l-4 border-purple-500 pl-3 py-1">
//                   "{vocab.example}"
//                 </p>
//               )}
              
//               {vocab.audioUrl && (
//                 <div className="mt-3 flex justify-end">
//                   <button
//                     onClick={() => playAudio(vocab.audioUrl)}
//                     className="p-2 bg-green-600 text-white rounded-full hover:bg-green-700 transition-colors"
//                   >
//                     {playingAudio && playingAudio.src === getFileUrl(vocab.audioUrl) ? '⏸️' : '🔊'}
//                   </button>
//                 </div>
//               )}
//             </div>
//           ))}
//         </div>
//       </div>
//     );
//   };

//   const renderVideosTab = () => {
//     if (!enrolled) {
//       return (
//         <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
//           <div className="text-6xl mb-4">🔒</div>
//           <p className="text-gray-600 dark:text-gray-400 text-lg mb-4">
//             Please enroll in this course to access videos
//           </p>
//           <button onClick={handleEnrollment} className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg">
//             Enroll Now
//           </button>
//         </div>
//       );
//     }

//     if (!course || !course.sections) return null;

//     const allVideos = [];
    
//     if (course.sections) {
//       course.sections.forEach(section => {
//         if (section.videos && Array.isArray(section.videos)) {
//           section.videos.forEach(video => {
//             if (video && video.videoUrl) {
//               allVideos.push({
//                 ...video,
//                 section: section.title,
//                 type: 'video'
//               });
//             }
//           });
//         }
//       });
//     }

//     if (allVideos.length === 0) {
//       return (
//         <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
//           <div className="text-6xl mb-4">🎥</div>
//           <p className="text-gray-600 dark:text-gray-400 text-lg">No videos available</p>
//         </div>
//       );
//     }

//     return (
//       <div className="space-y-6">
//         <h2 className="text-2xl font-bold text-gray-900 dark:text-white">🎥 All Course Videos ({allVideos.length})</h2>
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//           {allVideos.map((video, index) => (
//             <div key={index} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all duration-300">
//               <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{video.title}</h3>
//               {video.section && <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">From: {video.section}</p>}
//               <div className="mb-4 rounded-lg overflow-hidden bg-black">
//                 <video
//                   controls
//                   className="w-full h-64 object-cover"
//                   src={getFileUrl(video.videoUrl)}
//                 >
//                   Your browser does not support the video tag.
//                 </video>
//               </div>
//               <div className="flex justify-center">
//                 <a 
//                   href={getFileUrl(video.videoUrl)}
//                   target="_blank"
//                   rel="noopener noreferrer"
//                   className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
//                 >
//                   <span>📥</span>
//                   Download Video
//                 </a>
//               </div>
//             </div>
//           ))}
//         </div>
//       </div>
//     );
//   };

//   const renderAudioTab = () => {
//     if (!enrolled) {
//       return (
//         <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
//           <div className="text-6xl mb-4">🔒</div>
//           <p className="text-gray-600 dark:text-gray-400 text-lg mb-4">
//             Please enroll in this course to access audio files
//           </p>
//           <button onClick={handleEnrollment} className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg">
//             Enroll Now
//           </button>
//         </div>
//       );
//     }

//     if (!course || !course.sections) return null;

//     const allAudios = [];
    
//     if (course.sections) {
//       course.sections.forEach(section => {
//         if (section.audios && Array.isArray(section.audios)) {
//           section.audios.forEach(audio => {
//             if (audio && audio.audioUrl) {
//               allAudios.push({
//                 ...audio,
//                 section: section.title,
//                 type: 'audio'
//               });
//             }
//           });
//         }
//       });
//     }

//     if (allAudios.length === 0) {
//       return (
//         <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
//           <div className="text-6xl mb-4">🎵</div>
//           <p className="text-gray-600 dark:text-gray-400 text-lg">No audio files available</p>
//         </div>
//       );
//     }

//     return (
//       <div className="space-y-6">
//         <h2 className="text-2xl font-bold text-gray-900 dark:text-white">🎵 Audio Files ({allAudios.length})</h2>
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//           {allAudios.map((audio, index) => (
//             <div key={index} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all duration-300">
//               <div className="flex items-start gap-4 mb-4">
//                 <div className="text-3xl">🎧</div>
//                 <div className="flex-1">
//                   <h3 className="font-semibold text-gray-900 dark:text-white">{audio.title}</h3>
//                   {audio.section && <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">From: {audio.section}</p>}
//                   {audio.duration && <p className="text-gray-500 dark:text-gray-400 text-sm">Duration: {audio.duration}</p>}
//                   {audio.fileSize && <p className="text-gray-500 dark:text-gray-400 text-sm">Size: {audio.fileSize}</p>}
//                 </div>
//               </div>
              
//               <div className="mb-4">
//                 <audio
//                   controls
//                   className="w-full rounded-lg"
//                   preload="metadata"
//                   src={getFileUrl(audio.audioUrl)}
//                 >
//                   Your browser does not support the audio element.
//                 </audio>
//               </div>
              
//               <div className="flex justify-center gap-3">
//                 <button
//                   onClick={() => playAudio(audio.audioUrl)}
//                   className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
//                 >
//                   {playingAudio && playingAudio.src === getFileUrl(audio.audioUrl) ? '⏸️ Pause' : '▶️ Play'}
//                 </button>
//                 <a 
//                   href={getFileUrl(audio.audioUrl)}
//                   target="_blank"
//                   rel="noopener noreferrer"
//                   className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
//                   download
//                 >
//                   📥 Download
//                 </a>
//               </div>
//             </div>
//           ))}
//         </div>
//       </div>
//     );
//   };

//   const renderDocumentsTab = () => {
//     if (!enrolled) {
//       return (
//         <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
//           <div className="text-6xl mb-4">🔒</div>
//           <p className="text-gray-600 dark:text-gray-400 text-lg mb-4">
//             Please enroll in this course to access documents
//           </p>
//           <button onClick={handleEnrollment} className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg">
//             Enroll Now
//           </button>
//         </div>
//       );
//     }

//     if (!course || !course.sections) return null;

//     const allDocuments = [];
    
//     if (course.sections) {
//       course.sections.forEach(section => {
//         if (section.pdfs && Array.isArray(section.pdfs)) {
//           section.pdfs.forEach(pdf => {
//             if (pdf && pdf.pdfUrl) {
//               allDocuments.push({
//                 ...pdf,
//                 section: section.title,
//                 type: 'pdf'
//               });
//             }
//           });
//         }
//       });
//     }

//     if (allDocuments.length === 0) {
//       return (
//         <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
//           <div className="text-6xl mb-4">📄</div>
//           <p className="text-gray-600 dark:text-gray-400 text-lg">No documents available</p>
//         </div>
//       );
//     }

//     return (
//       <div className="space-y-6">
//         <h2 className="text-2xl font-bold text-gray-900 dark:text-white">📄 Course Documents ({allDocuments.length})</h2>
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//           {allDocuments.map((doc, index) => {
//             const hasError = pdfErrors[index];
            
//             return (
//               <div key={index} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all duration-300">
//                 <div className="flex items-start gap-4 mb-4">
//                   <div className="text-3xl">📕</div>
//                   <div className="flex-1">
//                     <h3 className="font-semibold text-gray-900 dark:text-white">{doc.title}</h3>
//                     <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
//                       PDF Document
//                     </p>
//                     {doc.section && <p className="text-gray-500 dark:text-gray-400 text-sm">From: {doc.section}</p>}
//                     {doc.fileSize && <p className="text-gray-500 dark:text-gray-400 text-sm">Size: {doc.fileSize}</p>}
//                   </div>
//                 </div>
                
//                 {!hasError ? (
//                   <div className="mb-4 h-80 border border-gray-200 dark:border-gray-600 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700">
//                     <iframe
//                       src={`${getFileUrl(doc.pdfUrl)}#view=FitH`}
//                       className="w-full h-full"
//                       title={`PDF: ${doc.title}`}
//                       onError={() => {
//                         console.error("❌ PDF loading error for:", doc.pdfUrl);
//                         handlePdfError(index);
//                       }}
//                       onLoad={() => console.log("✅ PDF loaded successfully:", doc.title)}
//                     />
//                     <div className="text-center p-4 bg-gray-50 dark:bg-gray-600">
//                       <p className="text-sm text-gray-600 dark:text-gray-300">
//                         If PDF doesn't load, 
//                         <a 
//                           href={getFileUrl(doc.pdfUrl)} 
//                           target="_blank" 
//                           rel="noopener noreferrer"
//                           className="text-blue-600 dark:text-blue-400 underline ml-1"
//                         >
//                           open in new tab
//                         </a>
//                       </p>
//                     </div>
//                   </div>
//                 ) : (
//                   <div className="text-center py-8 bg-gray-50 dark:bg-gray-700/50 rounded-lg mb-4">
//                     <div className="text-4xl mb-2">📄</div>
//                     <p className="text-gray-600 dark:text-gray-400 mb-4">
//                       PDF cannot be displayed inline. Please download to view.
//                     </p>
//                     <a
//                       href={getFileUrl(doc.pdfUrl)}
//                       target="_blank"
//                       rel="noopener noreferrer"
//                       className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
//                     >
//                       <span>📥</span>
//                       Download PDF
//                     </a>
//                   </div>
//                 )}

//                 <div className="flex justify-center">
//                   <a
//                     href={getFileUrl(doc.pdfUrl)}
//                     target="_blank"
//                     rel="noopener noreferrer"
//                     className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
//                   >
//                     <span>📥</span>
//                     Download PDF
//                   </a>
//                 </div>
//               </div>
//             );
//           })}
//         </div>
//       </div>
//     );
//   };

//   const renderYouTubeVideos = () => {
//     if (!enrolled) {
//       return (
//         <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
//           <div className="text-6xl mb-4">🔒</div>
//           <p className="text-gray-600 dark:text-gray-400 text-lg mb-4">
//             Please enroll in this course to access YouTube videos
//           </p>
//           <button onClick={handleEnrollment} className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg">
//             Enroll Now
//           </button>
//         </div>
//       );
//     }

//     if (!course) return null;

//     let youtubeUrls = course.youtubeUrls || [];
    
//     if (course.youtubePlaylists && Array.isArray(course.youtubePlaylists)) {
//       course.youtubePlaylists.forEach(playlist => {
//         if (playlist.playlistUrl) {
//           youtubeUrls.push(playlist.playlistUrl);
//         }
//       });
//     }

//     const validYouTubeUrls = youtubeUrls.filter(url => url && isYouTubeUrl(url));

//     if (validYouTubeUrls.length === 0) {
//       return (
//         <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
//           <div className="text-6xl mb-4">🎬</div>
//           <p className="text-gray-600 dark:text-gray-400 text-lg">No YouTube videos available</p>
//         </div>
//       );
//     }

//     const playlists = validYouTubeUrls.filter(url => isPlaylistUrl(url));
//     const singleVideos = validYouTubeUrls.filter(url => !isPlaylistUrl(url));

//     return (
//       <div className="space-y-8">
//         <div className="bg-gradient-to-r from-red-600 to-pink-600 text-white rounded-xl p-6">
//           <h2 className="text-2xl font-bold mb-2">🎬 YouTube Videos</h2>
//           <p className="text-red-100">
//             Watch these videos directly in this page. No need to leave the application.
//           </p>
//         </div>

//         {playlists.length > 0 && (
//           <div>
//             <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
//               <span>📚</span> Playlists ({playlists.length})
//             </h3>
//             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//               {playlists.map((url, index) => {
//                 const embedUrl = getYouTubeEmbedUrl(url);
//                 return (
//                   <div key={index} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-xl transition-all duration-300">
//                     <div className="relative pt-[56.25%] bg-black">
//                       {embedUrl ? (
//                         <iframe
//                           src={embedUrl}
//                           title={`YouTube Playlist ${index + 1}`}
//                           className="absolute top-0 left-0 w-full h-full"
//                           frameBorder="0"
//                           allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
//                           allowFullScreen
//                         />
//                       ) : (
//                         <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center bg-gray-800 text-white">
//                           <p>Unable to load playlist</p>
//                         </div>
//                       )}
//                     </div>
//                     <div className="p-4 text-center">
//                       <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
//                         YouTube Playlist - All videos play sequentially
//                       </p>
//                       <a 
//                         href={url} 
//                         target="_blank" 
//                         rel="noopener noreferrer" 
//                         className="inline-block text-blue-600 dark:text-blue-400 hover:underline text-sm"
//                       >
//                         Open on YouTube ↗
//                       </a>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           </div>
//         )}

//         {singleVideos.length > 0 && (
//           <div>
//             <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
//               <span>▶️</span> Individual Videos ({singleVideos.length})
//             </h3>
//             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//               {singleVideos.map((url, index) => {
//                 const embedUrl = getYouTubeEmbedUrl(url);
//                 return (
//                   <div key={index} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-xl transition-all duration-300">
//                     <div className="relative pt-[56.25%] bg-black">
//                       {embedUrl ? (
//                         <iframe
//                           src={embedUrl}
//                           title={`YouTube Video ${index + 1}`}
//                           className="absolute top-0 left-0 w-full h-full"
//                           frameBorder="0"
//                           allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
//                           allowFullScreen
//                         />
//                       ) : (
//                         <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center bg-gray-800 text-white">
//                           <p>Unable to load video</p>
//                         </div>
//                       )}
//                     </div>
//                     <div className="p-4 text-center">
//                       <a 
//                         href={url} 
//                         target="_blank" 
//                         rel="noopener noreferrer" 
//                         className="text-blue-600 dark:text-blue-400 hover:underline text-sm"
//                       >
//                         Open on YouTube ↗
//                       </a>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           </div>
//         )}
//       </div>
//     );
//   };

//   // Loading state
//   if (loading) {
//     return (
//       <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-blue-900 flex items-center justify-center">
//         <div className="text-center">
//           <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
//           <p className="text-gray-600 dark:text-gray-400">Loading course details...</p>
//         </div>
//       </div>
//     );
//   }

//   // Error state
//   if (error || !course) {
//     return (
//       <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-blue-900 flex items-center justify-center">
//         <div className="text-center bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 max-w-md">
//           <div className="text-6xl mb-4">❌</div>
//           <p className="text-red-600 dark:text-red-400 text-lg mb-4">{error || "Course not found"}</p>
//           <button
//             onClick={() => navigate(-1)}
//             className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
//           >
//             Go Back to Courses
//           </button>
//         </div>
//       </div>
//     );
//   }

//   const seedCourse = isSeedCourse();
//   const hasLinks = hasExternalLinks();

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-blue-900">
//       {selectedImage && (
//         <ImageModal 
//           image={selectedImage} 
//           onClose={() => setSelectedImage(null)} 
//         />
//       )}

//       {showReadingPanel && selectedReadingLesson && (
//         <ReadingPanel 
//           lesson={selectedReadingLesson}
//           onClose={() => {
//             setShowReadingPanel(false);
//             setSelectedReadingLesson(null);
//           }}
//           enrolled={enrolled}
//         />
//       )}

//       {/* Writing Modal */}
// {showWritingPanel && selectedWritingExercise && (
//   <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
//     <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
//       <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800 z-10">
//         <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
//           ✍️ {selectedWritingExercise.title}
//         </h2>
//         <button onClick={handleCloseWritingPanel} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
//           ✕ Close
//         </button>
//       </div>
//       <div className="p-6">
//         <StudentWritingExercise
//           exercise={selectedWritingExercise}
//           courseId={course?._id || id}
//           onClose={handleCloseWritingPanel}
//           onSubmitted={() => {
//             // به روز رسانی لیست writingExercises
//             setWritingExercises(prev => prev.map(ex => 
//               (ex._id === selectedWritingExercise._id || ex.id === selectedWritingExercise.id)
//                 ? { ...ex, completed: true, lastAttempt: new Date() }
//                 : ex
//             ));
//           }}
//         />
//       </div>
//     </div>
//   </div>
// )}




//       {showCreateListeningForm && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
//           <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
//             <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800 z-10">
//               <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
//                 Create New Listening Lesson
//               </h2>
//               <button
//                 onClick={() => setShowCreateListeningForm(false)}
//                 className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
//               >
//                 ✕
//               </button>
//             </div>
//             <div className="p-6">
//               <ListeningProvider>
//                 <ListeningPanel
//                   courseId={course?._id || id}
//                   onLessonCreated={() => {
//                     fetchListeningLessons(course?._id || id);
//                     setShowCreateListeningForm(false);
//                   }}
//                 />
//               </ListeningProvider>
//             </div>
//           </div>
//         </div>
//       )}

//       {selectedListeningLesson && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
//           <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-6xl max-h-[90vh] overflow-y-auto">
//             <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800 z-10">
//               <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
//                 🎧 {selectedListeningLesson.title}
//               </h2>
//               <button
//                 onClick={() => setSelectedListeningLesson(null)}
//                 className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
//               >
//                 ✕
//               </button>
//             </div>
//             <div className="p-6">
//               <ListeningProvider>
//                 <ListeningPanel
//                   lessonId={selectedListeningLesson._id}
//                   courseId={course?._id || id}
//                 />
//               </ListeningProvider>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Header */}
//       <div className="bg-gradient-to-br from-blue-600 to-purple-700 text-white">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
//           <div className="max-w-3xl">
//             <h1 className="text-4xl font-bold mb-4">{course.title}</h1>
//             <p className="text-xl text-blue-100 mb-6">{course.description}</p>
            
//             <div className="flex flex-wrap gap-3 mb-6">
//               {course.level && (
//                 <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
//                   📘 Level: {course.level}
//                 </span>
//               )}
//               {course.duration && (
//                 <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
//                   ⏱️ {course.duration}
//                 </span>
//               )}
//               {seedCourse && (
//                 <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
//                   🌐 External Course
//                 </span>
//               )}
//               <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
//                 👥 {course.learners?.length || 0} Students
//               </span>
//               {hasSpeakingTopics && (
//                 <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
//                   🎤 {speakingTopics.length} Speaking Exercises
//                 </span>
//               )}
//               {hasWritingExercises && (
//                 <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
//                   ✍️ {writingExercises.length} Writing Exercises
//                 </span>
//               )}
//               {hasGrammarLessons && (
//                 <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
//                   📚 {grammarLessons.length} Grammar Lessons
//                 </span>
//               )}
//               {hasReadingLessons && (
//                 <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
//                   📖 {readingLessons.length} Reading Lessons
//                 </span>
//               )}
//               {hasListeningLessons && (
//                 <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
//                   🎧 {listeningLessons.length} Listening Lessons
//                 </span>
//               )}
//             </div>

//             <div className="flex flex-col sm:flex-row sm:items-center gap-4">
//               {!enrolled ? (
//                 <button
//                   onClick={handleEnrollment}
//                   disabled={enrollmentLoading}
//                   className="inline-flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
//                 >
//                   {enrollmentLoading ? (
//                     <>
//                       <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
//                       Enrolling...
//                     </>
//                   ) : (
//                     <>
//                       <span>🎓</span>
//                       Enroll in this Course
//                     </>
//                   )}
//                 </button>
//               ) : (
//                 <div className="flex flex-col sm:flex-row sm:items-center gap-4">
//                   <span className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold">✅ Enrolled</span>
//                   <button 
//                     className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition-all duration-300 hover:scale-105"
//                     onClick={() => setActiveTab('curriculum')}
//                   >
//                     Start Learning
//                   </button>
//                 </div>
//               )}
              
//               {course.isFree === false && course.price > 0 && (
//                 <div className="text-2xl font-bold text-yellow-300">
//                   ${course.price}
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>

//       {seedCourse ? (
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//           <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center">
//             <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">🌐 External Course</h3>
//             <p className="text-gray-600 dark:text-gray-400 mb-6">This course is hosted on an external platform. Click the button below to access it.</p>
//             {course.externalLinks && course.externalLinks.map((link, index) => (
//               <a
//                 key={index}
//                 href={link}
//                 target="_blank"
//                 rel="noopener noreferrer"
//                 className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-all duration-300 hover:scale-105"
//               >
//                 Open {getLinkType(link)} Course
//               </a>
//             ))}
//           </div>
//         </div>
//       ) : (
//         <>
//           {/* Navigation Tabs */}
//           <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10 shadow-sm">
//             <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//               <div className="flex overflow-x-auto scrollbar-hide">
//                 {/* Curriculum Tab - Always visible */}
//                 {hasCurriculum && (
//                   <button
//                     onClick={() => setActiveTab("curriculum")}
//                     className={`flex-shrink-0 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-all duration-300 ${
//                       activeTab === "curriculum" 
//                         ? "border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20" 
//                         : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
//                     }`}
//                   >
//                     📚 Curriculum
//                   </button>
//                 )}
                
//                 {/* Overview Tab - Always visible */}
//                 <button
//                   onClick={() => setActiveTab("overview")}
//                   className={`flex-shrink-0 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-all duration-300 ${
//                       activeTab === "overview" 
//                         ? "border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20" 
//                         : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
//                     }`}
//                 >
//                   👁️ Overview
//                 </button>
                
//                 {/* Videos Tab - Only if enrolled */}
//                 {enrolled && hasVideos && (
//                   <button
//                     onClick={() => setActiveTab("videos")}
//                     className={`flex-shrink-0 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-all duration-300 ${
//                       activeTab === "videos" 
//                         ? "border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20" 
//                         : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
//                     }`}
//                   >
//                     🎥 Videos
//                   </button>
//                 )}

//                 {/* Audio Tab - Only if enrolled */}
//                 {enrolled && hasAudio && (
//                   <button
//                     onClick={() => setActiveTab("audio")}
//                     className={`flex-shrink-0 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-all duration-300 ${
//                       activeTab === "audio" 
//                         ? "border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20" 
//                         : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
//                     }`}
//                   >
//                     🎵 Audio
//                   </button>
//                 )}
                
//                 {/* YouTube Tab - Only if enrolled */}
//                 {enrolled && hasYouTubeVideos && (
//                   <button
//                     onClick={() => setActiveTab("youtube")}
//                     className={`flex-shrink-0 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-all duration-300 ${
//                       activeTab === "youtube" 
//                         ? "border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20" 
//                         : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
//                     }`}
//                   >
//                     🎬 YouTube
//                   </button>
//                 )}
                
//                 {/* Documents Tab - Only if enrolled */}
//                 {enrolled && hasDocuments && (
//                   <button
//                     onClick={() => setActiveTab("documents")}
//                     className={`flex-shrink-0 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-all duration-300 ${
//                       activeTab === "documents" 
//                         ? "border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20" 
//                         : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
//                     }`}
//                   >
//                     📄 Documents
//                   </button>
//                 )}
                
//                 {/* External Links Tab - Always visible if has links */}
//                 {hasLinks && (
//                   <button
//                     onClick={() => setActiveTab("website")}
//                     className={`flex-shrink-0 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-all duration-300 ${
//                       activeTab === "website" 
//                         ? "border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20" 
//                         : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
//                     }`}
//                   >
//                     🌐 External Links
//                   </button>
//                 )}
                
//                 {/* Vocabulary Tab - Only if enrolled */}
//                 {enrolled && (
//                   <button
//                     onClick={() => setActiveTab("vocabulary")}
//                     className={`flex-shrink-0 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-all duration-300 ${
//                       activeTab === "vocabulary" 
//                         ? "border-purple-500 text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/20" 
//                         : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
//                     }`}
//                   >
//                     📖 Vocabulary
//                   </button>
//                 )}
                
//                 {/* Speaking Tab - Only if enrolled */}
//                 {enrolled && hasSpeakingTopics && (
//                   <button
//                     onClick={() => setActiveTab("speaking")}
//                     className={`flex-shrink-0 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-all duration-300 ${
//                       activeTab === "speaking" 
//                         ? "border-pink-500 text-pink-600 dark:text-pink-400 bg-pink-50 dark:bg-pink-900/20" 
//                         : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
//                     }`}
//                   >
//                     🎤 Speaking ({speakingTopics.length})
//                   </button>
//                 )}

//                 {/* Writing Tab - Only if enrolled */}
//                 {enrolled && hasWritingExercises && (
//                   <button
//                     onClick={() => setActiveTab("writing")}
//                     className={`flex-shrink-0 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-all duration-300 ${
//                       activeTab === "writing" 
//                         ? "border-orange-500 text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20" 
//                         : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
//                     }`}
//                   >
//                     ✍️ Writing Practice ({writingExercises.length})
//                   </button>
//                 )}

//                 {/* Grammar Tab - Only if enrolled */}
//                 {enrolled && hasGrammarLessons && (
//                   <button
//                     onClick={() => setActiveTab("grammar")}
//                     className={`flex-shrink-0 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-all duration-300 ${
//                       activeTab === "grammar" 
//                         ? "border-green-500 text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20" 
//                         : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
//                     }`}
//                   >
//                     📚 Grammar ({grammarLessons.length})
//                   </button>
//                 )}

//                 {/* Reading Tab - Only if enrolled */}
//                 {enrolled && hasReadingLessons && (
//                   <button
//                     onClick={() => setActiveTab("reading")}
//                     className={`flex-shrink-0 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-all duration-300 ${
//                       activeTab === "reading" 
//                         ? "border-indigo-500 text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20" 
//                         : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
//                     }`}
//                   >
//                     📖 Reading ({readingLessons.length})
//                   </button>
//                 )}

//                 {/* Listening Tab - Only if enrolled */}
//                 {enrolled && (
//                   <button
//                     onClick={() => setActiveTab("listening")}
//                     className={`flex-shrink-0 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-all duration-300 ${
//                       activeTab === "listening" 
//                         ? "border-teal-500 text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/20" 
//                         : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
//                     }`}
//                   >
//                     🎧 Listening ({listeningLessons.length})
//                   </button>
//                 )}
//               </div>
//             </div>
//           </div>

//           {/* Content Area */}
//           <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//             {/* Curriculum Tab */}
//             {activeTab === "curriculum" && (
//               enrolled ? renderCurriculumFull() : renderCurriculumPreview()
//             )}

//             {/* Overview Tab */}
//             {activeTab === "overview" && (
//               <div className="space-y-6">
//                 <h2 className="text-2xl font-bold text-gray-900 dark:text-white">📋 Course Overview</h2>
//                 <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//                   <div className="lg:col-span-2">
//                     <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
//                       <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">About This Course</h3>
//                       <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{course.description}</p>
//                     </div>
//                   </div>

//                   <div className="space-y-6">
//                     <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
//                       <h4 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
//                         <span>🎯</span>
//                         What You'll Learn
//                       </h4>
//                       <ul className="space-y-2">
//                         {course.whatYouWillLearn && course.whatYouWillLearn.map((objective, index) => (
//                           <li key={index} className="flex items-start gap-2 text-gray-600 dark:text-gray-400">
//                             <span className="text-green-500 mt-1">✓</span>
//                             {objective}
//                           </li>
//                         ))}
//                         {(!course.whatYouWillLearn || course.whatYouWillLearn.length === 0) && (
//                           <>
//                             <li className="flex items-start gap-2 text-gray-600 dark:text-gray-400">
//                               <span className="text-green-500 mt-1">✓</span>
//                               Master English language skills
//                             </li>
//                             <li className="flex items-start gap-2 text-gray-600 dark:text-gray-400">
//                               <span className="text-green-500 mt-1">✓</span>
//                               Improve communication abilities
//                             </li>
//                             <li className="flex items-start gap-2 text-gray-600 dark:text-gray-400">
//                               <span className="text-green-500 mt-1">✓</span>
//                               Build confidence in using English
//                             </li>
//                           </>
//                         )}
//                       </ul>
//                     </div>

//                     <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
//                       <h4 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
//                         <span>📊</span>
//                         Course Details
//                       </h4>
//                       <div className="space-y-3">
//                         <div className="flex justify-between">
//                           <span className="font-medium text-gray-700 dark:text-gray-300">Level:</span>
//                           <span className="text-gray-600 dark:text-gray-400">{course.level}</span>
//                         </div>
//                         <div className="flex justify-between">
//                           <span className="font-medium text-gray-700 dark:text-gray-300">Category:</span>
//                           <span className="text-gray-600 dark:text-gray-400">{course.category}</span>
//                         </div>
//                         <div className="flex justify-between">
//                           <span className="font-medium text-gray-700 dark:text-gray-300">Duration:</span>
//                           <span className="text-gray-600 dark:text-gray-400">{course.duration || 'N/A'}</span>
//                         </div>
//                         <div className="flex justify-between">
//                           <span className="font-medium text-gray-700 dark:text-gray-300">Price:</span>
//                           <span className="text-gray-600 dark:text-gray-400">
//                             {course.isFree ? 'Free' : `$${course.price}`}
//                           </span>
//                         </div>
//                         <div className="flex justify-between">
//                           <span className="font-medium text-gray-700 dark:text-gray-300">Content:</span>
//                           <span className="text-gray-600 dark:text-gray-400">
//                             {course.totalVideos || 0} videos, {course.totalPDFs || 0} documents, {speakingTopics.length} speaking, {writingExercises.length} writing, {grammarLessons.length} grammar, {readingLessons.length} reading, {listeningLessons.length} listening
//                           </span>
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* Videos Tab */}
//             {activeTab === "videos" && renderVideosTab()}

//             {/* Audio Tab */}
//             {activeTab === "audio" && renderAudioTab()}

//             {/* Vocabulary Tab */}
//             {activeTab === "vocabulary" && renderVocabularyTab()}

//             {/* YouTube Tab */}
//             {activeTab === "youtube" && renderYouTubeVideos()}

//             {/* Documents Tab */}
//             {activeTab === "documents" && renderDocumentsTab()}

//             {/* Speaking Tab */}
//             {activeTab === "speaking" && (
//               <div className="space-y-6">
//                 {!enrolled ? (
//                   <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
//                     <div className="text-6xl mb-4">🔒</div>
//                     <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
//                       Speaking Practice Locked
//                     </h3>
//                     <p className="text-gray-600 dark:text-gray-400 text-lg mb-6">
//                       Enroll in this course to unlock speaking practice exercises and improve your English speaking skills.
//                     </p>
//                     <button
//                       onClick={handleEnrollment}
//                       disabled={enrollmentLoading}
//                       className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
//                     >
//                       {enrollmentLoading ? 'Enrolling...' : 'Enroll Now to Practice Speaking'}
//                     </button>
//                   </div>
//                 ) : (
//                   <SpeakingProvider>
//                     <CourseSpeakingPanel 
//                       speakingTopics={speakingTopics}
//                       enrolled={enrolled}
//                     />
//                   </SpeakingProvider>
//                 )}
//               </div>
//             )}




// {/* ==================== WRITING TAB - COMPLETE WITH FULL EDUCATIONAL CONTENT ==================== */}
// {activeTab === "writing" && (
//   <div className="space-y-6">
//     {!enrolled ? (
//       <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
//         <div className="text-6xl mb-4">🔒</div>
//         <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
//           Writing Practice Locked
//         </h3>
//         <p className="text-gray-600 dark:text-gray-400 text-lg mb-6">
//           Enroll in this course to unlock writing practice exercises and improve your English writing skills.
//         </p>
//         <button
//           onClick={handleEnrollment}
//           disabled={enrollmentLoading}
//           className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
//         >
//           {enrollmentLoading ? 'Enrolling...' : 'Enroll Now to Practice Writing'}
//         </button>
//       </div>
//     ) : (
//       <WritingProvider>
//         <div className="space-y-6">
//           {/* Header Section */}
//           <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-xl p-6">
//             <h3 className="text-2xl font-bold mb-2">✍️ Writing Practice</h3>
//             <p className="text-orange-100">
//               Each lesson includes: step-by-step instruction, model text, useful vocabulary, structure guide, and writing task.
//             </p>
//           </div>

//           {/* Stats Section */}
//           <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
//             <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 text-center">
//               <div className="text-2xl mb-1">📝</div>
//               <div className="text-2xl font-bold text-gray-900 dark:text-white">{writingExercises.length}</div>
//               <div className="text-sm text-gray-500 dark:text-gray-400">Total Exercises</div>
//             </div>
//             <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 text-center">
//               <div className="text-2xl mb-1">✅</div>
//               <div className="text-2xl font-bold text-gray-900 dark:text-white">
//                 {writingExercises.filter(ex => ex.completed).length}
//               </div>
//               <div className="text-sm text-gray-500 dark:text-gray-400">Completed</div>
//             </div>
//             <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 text-center">
//               <div className="text-2xl mb-1">📈</div>
//               <div className="text-2xl font-bold text-gray-900 dark:text-white">
//                 {writingExercises.length > 0 
//                   ? Math.round((writingExercises.filter(ex => ex.completed).length / writingExercises.length) * 100)
//                   : 0}%
//               </div>
//               <div className="text-sm text-gray-500 dark:text-gray-400">Progress</div>
//             </div>
//           </div>

//           {/* Writing Exercises List with FULL Educational Content */}
//           {writingExercises.length === 0 ? (
//             <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
//               <div className="text-6xl mb-4">📝</div>
//               <p className="text-gray-600 dark:text-gray-400 text-lg mb-2">No writing exercises available for this course yet.</p>
//               <p className="text-gray-500 dark:text-gray-500 text-sm">
//                 {userRole === 'creator' 
//                   ? 'Use the "Build Writing Lesson" tab to create exercises for your students.'
//                   : 'Check back later for new writing exercises!'}
//               </p>
//             </div>
//           ) : (
//             <div className="grid grid-cols-1 gap-8">
//               {writingExercises.map((exercise, index) => (
//                 <div 
//                   key={exercise.id || exercise._id || index} 
//                   className={`bg-white dark:bg-gray-800 rounded-xl border overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 ${
//                     exercise.completed 
//                       ? 'border-green-300 dark:border-green-700' 
//                       : 'border-gray-200 dark:border-gray-700'
//                   }`}
//                 >
//                   {/* Header with Title and Metadata */}
//                   <div className={`p-6 border-b ${
//                     exercise.completed 
//                       ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
//                       : 'bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 border-gray-200 dark:border-gray-700'
//                   }`}>
//                     <div className="flex justify-between items-start flex-wrap gap-4">
//                       <div className="flex-1">
//                         <h4 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
//                           {exercise.title || `Writing Exercise ${index + 1}`}
//                         </h4>
//                         <div className="flex flex-wrap gap-2">
//                           <span className="px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 text-xs rounded-full">
//                             Level: {exercise.level || 'Intermediate'}
//                           </span>
//                           <span className="px-2 py-1 bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200 text-xs rounded-full">
//                             ⏱️ {exercise.duration || 30} min
//                           </span>
//                           <span className="px-2 py-1 bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200 text-xs rounded-full">
//                             📝 {exercise.wordLimit || 200} words
//                           </span>
//                           <span className="px-2 py-1 bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200 text-xs rounded-full">
//                             Difficulty: {exercise.difficulty || 'Medium'}
//                           </span>
//                           {exercise.textType && (
//                             <span className="px-2 py-1 bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200 text-xs rounded-full">
//                               Type: {exercise.textType}
//                             </span>
//                           )}
//                         </div>
//                       </div>
//                       {exercise.completed && (
//                         <span className="px-3 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded-full text-sm font-semibold flex items-center gap-1">
//                           <span>✅</span> Completed
//                         </span>
//                       )}
//                     </div>
//                   </div>

//                   {/* ========== FULL EDUCATIONAL CONTENT SECTION ========== */}
//                   <div className="p-6 space-y-6">
                    
//                     {/* Learning Objective */}
//                     {exercise.learningObjective && (
//                       <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-5 border-l-4 border-blue-500">
//                         <h5 className="font-semibold text-blue-800 dark:text-blue-300 text-lg mb-2 flex items-center gap-2">
//                           <span>🎯</span> Learning Objective
//                         </h5>
//                         <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
//                           {exercise.learningObjective}
//                         </p>
//                       </div>
//                     )}

//                     {/* Warm-Up Question */}
//                     {exercise.warmUpQuestion && (
//                       <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-5 border-l-4 border-yellow-500">
//                         <h5 className="font-semibold text-yellow-800 dark:text-yellow-300 text-lg mb-2 flex items-center gap-2">
//                           <span>🔥</span> Warm-Up Question
//                         </h5>
//                         <p className="text-gray-700 dark:text-gray-300 italic text-lg">
//                           "{exercise.warmUpQuestion}"
//                         </p>
//                         <p className="text-sm text-gray-500 dark:text-gray-400 mt-3">
//                           💡 Think about this question before you start writing
//                         </p>
//                       </div>
//                     )}

//                     {/* Model Text with Analysis */}
//                     {exercise.modelText && (
//                       <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-5 border border-gray-200 dark:border-gray-600">
//                         <div className="flex justify-between items-center mb-4">
//                           <h5 className="font-semibold text-gray-900 dark:text-white text-lg flex items-center gap-2">
//                             <span>📖</span> Model Text
//                           </h5>
//                           <span className="text-xs text-gray-500 dark:text-gray-400">Study this example</span>
//                         </div>
//                         <div className="bg-white dark:bg-gray-800 rounded-lg p-5 mb-3 shadow-sm">
//                           <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
//                             {exercise.modelText}
//                           </p>
//                         </div>
//                         {exercise.modelAnalysis && (
//                           <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
//                             <p className="text-sm text-blue-800 dark:text-blue-300">
//                               <span className="font-semibold">📝 Analysis:</span> {exercise.modelAnalysis}
//                             </p>
//                           </div>
//                         )}
//                       </div>
//                     )}

//                     {/* Useful Vocabulary */}
//                     {exercise.usefulVocabulary && exercise.usefulVocabulary.length > 0 && (
//                       <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-5 border border-purple-200 dark:border-purple-800">
//                         <h5 className="font-semibold text-purple-800 dark:text-purple-300 text-lg mb-4 flex items-center gap-2">
//                           <span>📚</span> Useful Vocabulary
//                         </h5>
//                         <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
//                           {exercise.usefulVocabulary.map((item, idx) => (
//                             <div key={idx} className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-purple-200 dark:border-purple-700 hover:shadow-md transition-all">
//                               <div className="font-medium text-purple-700 dark:text-purple-300">
//                                 {item.phrase || item.word}
//                               </div>
//                               {item.category && (
//                                 <span className="text-xs text-gray-500 dark:text-gray-400">({item.category})</span>
//                               )}
//                               {item.meaning && (
//                                 <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{item.meaning}</p>
//                               )}
//                             </div>
//                           ))}
//                         </div>
//                       </div>
//                     )}

//                     {/* Structure Template */}
//                     {exercise.structureTemplate && (
//                       <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-5 border border-green-200 dark:border-green-800">
//                         <h5 className="font-semibold text-green-800 dark:text-green-300 text-lg mb-3 flex items-center gap-2">
//                           <span>🏗️</span> Structure Template
//                         </h5>
//                         <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
//                           <pre className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap font-sans">
//                             {exercise.structureTemplate}
//                           </pre>
//                         </div>
//                       </div>
//                     )}

//                     {/* Controlled Practice */}
//                     {exercise.controlledPractice && (
//                       <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-5 border border-indigo-200 dark:border-indigo-800">
//                         <h5 className="font-semibold text-indigo-800 dark:text-indigo-300 text-lg mb-3 flex items-center gap-2">
//                           <span>✏️</span> Controlled Practice
//                         </h5>
//                         <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
//                           <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
//                             {exercise.controlledPractice}
//                           </p>
//                         </div>
//                       </div>
//                     )}

//                     {/* Main Writing Prompt */}
//                     <div className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-xl p-6 border-2 border-orange-300 dark:border-orange-700">
//                       <h5 className="font-bold text-orange-800 dark:text-orange-300 text-xl mb-3 flex items-center gap-2">
//                         <span>🎯</span> Your Writing Task
//                       </h5>
//                       <div className="bg-white dark:bg-gray-800 rounded-lg p-6 mb-4 shadow-sm">
//                         <p className="text-gray-800 dark:text-gray-200 text-lg leading-relaxed">
//                           {exercise.prompt || exercise.mainTaskTopic || 'No prompt provided'}
//                         </p>
//                       </div>
//                       <div className="flex flex-wrap gap-4 text-sm">
//                         <div className="flex items-center gap-2 bg-white dark:bg-gray-800 px-3 py-1 rounded-full shadow-sm">
//                           <span className="font-semibold">📝 Word Limit:</span>
//                           <span>{exercise.wordLimit || 200} words</span>
//                         </div>
//                         <div className="flex items-center gap-2 bg-white dark:bg-gray-800 px-3 py-1 rounded-full shadow-sm">
//                           <span className="font-semibold">⏱️ Time:</span>
//                           <span>{exercise.duration || 30} minutes</span>
//                         </div>
//                         <div className="flex items-center gap-2 bg-white dark:bg-gray-800 px-3 py-1 rounded-full shadow-sm">
//                           <span className="font-semibold">⭐ Difficulty:</span>
//                           <span className="capitalize">{exercise.difficulty || 'Medium'}</span>
//                         </div>
//                       </div>
//                     </div>

//                     {/* Hints */}
//                     {exercise.hints && exercise.hints.length > 0 && (
//                       <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-5 border border-yellow-200 dark:border-yellow-800">
//                         <h5 className="font-semibold text-yellow-800 dark:text-yellow-300 text-lg mb-3 flex items-center gap-2">
//                           <span>💡</span> Helpful Hints
//                         </h5>
//                         <ul className="space-y-2">
//                           {exercise.hints.map((hint, idx) => (
//                             <li key={idx} className="text-sm text-yellow-700 dark:text-yellow-300 flex items-start gap-2">
//                               <span className="text-yellow-500">•</span>
//                               <span>{hint}</span>
//                             </li>
//                           ))}
//                         </ul>
//                       </div>
//                     )}

//                     {/* Listening Content (if available) */}
//                     {exercise.listeningContent && (
//                       <div className="bg-teal-50 dark:bg-teal-900/20 rounded-xl p-5 border border-teal-200 dark:border-teal-800">
//                         <h5 className="font-semibold text-teal-800 dark:text-teal-300 text-lg mb-3 flex items-center gap-2">
//                           <span>🎧</span> Listening Content
//                         </h5>
//                         <p className="text-gray-700 dark:text-gray-300 italic mb-3">
//                           "{exercise.listeningContent}"
//                         </p>
//                         {exercise.audioUrl && (
//                           <audio controls className="w-full mt-2 rounded-lg">
//                             <source src={`${process.env.REACT_APP_API_URL || 'https://englishapp-bf4s.onrender.com'}${exercise.audioUrl}`} type="audio/mpeg" />
//                             Your browser does not support the audio tag.
//                           </audio>
//                         )}
//                       </div>
//                     )}

//                     {/* Self-Check Checklist */}
//                     {exercise.selfChecklist && exercise.selfChecklist.length > 0 && (
//                       <div className="bg-teal-50 dark:bg-teal-900/20 rounded-xl p-5 border border-teal-200 dark:border-teal-800">
//                         <h5 className="font-semibold text-teal-800 dark:text-teal-300 text-lg mb-4 flex items-center gap-2">
//                           <span>✅</span> Self-Check Checklist
//                         </h5>
//                         <div className="space-y-3">
//                           {exercise.selfChecklist.map((item, idx) => (
//                             <div key={idx} className="flex items-start gap-3">
//                               <input 
//                                 type="checkbox" 
//                                 className="mt-1 w-5 h-5 rounded border-gray-300 text-teal-600 focus:ring-teal-500" 
//                                 id={`check-${exercise.id}-${idx}`}
//                               />
//                               <label htmlFor={`check-${exercise.id}-${idx}`} className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed cursor-pointer">
//                                 {item.text || item}
//                               </label>
//                             </div>
//                           ))}
//                         </div>
//                       </div>
//                     )}

//                     {/* Common Mistakes to Avoid */}
//                     {exercise.commonMistakes && exercise.commonMistakes.length > 0 && (
//                       <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-5 border border-red-200 dark:border-red-800">
//                         <h5 className="font-semibold text-red-800 dark:text-red-300 text-lg mb-4 flex items-center gap-2">
//                           <span>⚠️</span> Common Mistakes to Avoid
//                         </h5>
//                         <div className="space-y-3">
//                           {exercise.commonMistakes.map((mistake, idx) => (
//                             <div key={idx} className="bg-white dark:bg-gray-800 rounded-lg p-3">
//                               <div className="flex items-center gap-3 flex-wrap">
//                                 <span className="text-red-600 dark:text-red-400 line-through">
//                                   ❌ {mistake.wrong}
//                                 </span>
//                                 <span className="text-gray-400">→</span>
//                                 <span className="text-green-600 dark:text-green-400 font-medium">
//                                   ✓ {mistake.correct}
//                                 </span>
//                               </div>
//                             </div>
//                           ))}
//                         </div>
//                       </div>
//                     )}

//                     {/* Key Points */}
//                     {exercise.keyPoints && exercise.keyPoints.length > 0 && (
//                       <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-5 border border-blue-200 dark:border-blue-800">
//                         <h5 className="font-semibold text-blue-800 dark:text-blue-300 text-lg mb-3 flex items-center gap-2">
//                           <span>🔑</span> Key Points to Remember
//                         </h5>
//                         <ul className="space-y-2">
//                           {exercise.keyPoints.map((point, idx) => (
//                             <li key={idx} className="text-sm text-blue-700 dark:text-blue-300 flex items-start gap-2">
//                               <span className="text-blue-500">▸</span>
//                               <span>{point}</span>
//                             </li>
//                           ))}
//                         </ul>
//                       </div>
//                     )}

//                     {/* Homework / Extension */}
//                     {exercise.homeworkTask && (
//                       <div className="bg-gray-100 dark:bg-gray-700/50 rounded-xl p-5 border border-gray-200 dark:border-gray-600">
//                         <h5 className="font-semibold text-gray-800 dark:text-gray-200 text-lg mb-3 flex items-center gap-2">
//                           <span>🏠</span> Homework / Extension
//                         </h5>
//                         <p className="text-gray-700 dark:text-gray-300">
//                           {exercise.homeworkTask}
//                         </p>
//                       </div>
//                     )}

//                     {/* Additional Resources */}
//                     {exercise.resources && exercise.resources.length > 0 && (
//                       <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-5 border border-indigo-200 dark:border-indigo-800">
//                         <h5 className="font-semibold text-indigo-800 dark:text-indigo-300 text-lg mb-3 flex items-center gap-2">
//                           <span>📎</span> Additional Resources
//                         </h5>
//                         <div className="space-y-2">
//                           {exercise.resources.map((resource, idx) => (
//                             <a 
//                               key={idx} 
//                               href={resource.url} 
//                               target="_blank" 
//                               rel="noopener noreferrer" 
//                               className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:underline text-sm p-2 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 rounded-lg transition-colors"
//                             >
//                               <span>🔗</span>
//                               {resource.title}
//                             </a>
//                           ))}
//                         </div>
//                       </div>
//                     )}

//                     {/* Action Buttons */}
//                     <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
//                       <button
//                         onClick={() => handleStartWriting(exercise)}
//                         className={`flex-1 px-6 py-3 rounded-lg transition-all duration-300 font-semibold ${
//                           exercise.completed
//                             ? 'bg-green-600 hover:bg-green-700 text-white'
//                             : 'bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white shadow-md hover:shadow-lg'
//                         }`}
//                       >
//                         {exercise.completed ? '🔄 Review & Practice Again' : '✍️ Start Writing Exercise'}
//                       </button>
                      
//                       {exercise.lastAttempt && (
//                         <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center justify-center px-4">
//                           Last attempt: {new Date(exercise.lastAttempt).toLocaleDateString()}
//                         </div>
//                       )}
//                     </div>

//                     {/* Section Info */}
//                     {exercise.sectionTitle && (
//                       <div className="text-xs text-gray-400 dark:text-gray-500 text-center pt-2">
//                         From section: {exercise.sectionTitle}
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>
//       </WritingProvider>
//     )}
//   </div>
// )}
         
         

//             {/* Grammar Tab */}
//             {activeTab === "grammar" && (
//               <div className="space-y-6">
//                 {!enrolled ? (
//                   <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
//                     <div className="text-6xl mb-4">🔒</div>
//                     <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
//                       Grammar Lessons Locked
//                     </h3>
//                     <p className="text-gray-600 dark:text-gray-400 text-lg mb-6">
//                       Enroll in this course to unlock grammar lessons and improve your English grammar skills.
//                     </p>
//                     <button
//                       onClick={handleEnrollment}
//                       disabled={enrollmentLoading}
//                       className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
//                     >
//                       {enrollmentLoading ? 'Enrolling...' : 'Enroll Now to Learn Grammar'}
//                     </button>
//                   </div>
//                 ) : (
//                   <CourseGrammarPanel 
//                     courseId={id}
//                     grammarLessons={grammarLessons}
//                     userId={userId}
//                   />
//                 )}
//               </div>
//             )}

//             {/* Reading Tab */}
//             {activeTab === "reading" && (
//               <div className="space-y-6">
//                 {!enrolled ? (
//                   <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
//                     <div className="text-6xl mb-4">🔒</div>
//                     <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
//                       Reading Lessons Locked
//                     </h3>
//                     <p className="text-gray-600 dark:text-gray-400 text-lg mb-6">
//                       Enroll in this course to unlock reading lessons and improve your English reading skills.
//                     </p>
//                     <button
//                       onClick={handleEnrollment}
//                       disabled={enrollmentLoading}
//                       className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
//                     >
//                       {enrollmentLoading ? 'Enrolling...' : 'Enroll Now to Read'}
//                     </button>
//                   </div>
//                 ) : (
//                   <ReadingProvider>
//                     <div className="space-y-6">
//                       <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl p-6">
//                         <h3 className="text-2xl font-bold mb-2">📖 Reading Practice</h3>
//                         <p className="text-blue-100">
//                           Improve your English reading skills with comprehensive lessons, vocabulary, and comprehension questions.
//                         </p>
//                       </div>

//                       {readingLessons.length === 0 ? (
//                         <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
//                           <div className="text-6xl mb-4">📖</div>
//                           <p className="text-gray-600 dark:text-gray-400 text-lg">
//                             No reading lessons available for this course yet.
//                           </p>
//                         </div>
//                       ) : (
//                         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//                           {readingLessons.map((lesson) => (
//                             <div key={lesson.id} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all duration-300">
//                               <div className="flex justify-between items-start mb-4">
//                                 <h4 className="text-xl font-bold text-gray-900 dark:text-white">
//                                   {lesson.title}
//                                 </h4>
//                                 <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
//                                   lesson.level === 'A1' ? 'bg-green-100 text-green-800' :
//                                   lesson.level === 'A2' ? 'bg-blue-100 text-blue-800' :
//                                   lesson.level === 'B1' ? 'bg-yellow-100 text-yellow-800' :
//                                   lesson.level === 'B2' ? 'bg-orange-100 text-orange-800' :
//                                   lesson.level === 'C1' ? 'bg-red-100 text-red-800' :
//                                   'bg-purple-100 text-purple-800'
//                                 }`}>
//                                   {lesson.level}
//                                 </span>
//                               </div>
                              
//                               <div className="mb-4">
//                                 <p className="text-gray-600 dark:text-gray-400 mb-3 line-clamp-3">
//                                   {lesson.content?.substring(0, 150)}...
//                                 </p>
                                
//                                 <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-3">
//                                   <span>⏱️ {lesson.estimatedReadTime} min read</span>
//                                   <span>📝 {lesson.wordCount} words</span>
//                                 </div>
//                               </div>

//                               <button
//                                 onClick={() => handleStartReading(lesson)}
//                                 className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
//                               >
//                                 Start Reading
//                               </button>
//                             </div>
//                           ))}
//                         </div>
//                       )}
//                     </div>
//                   </ReadingProvider>
//                 )}
//               </div>
//             )}







// {/* Listening Tab */}
// {activeTab === "listening" && (
//   <div className="space-y-6">
//     {!enrolled ? (
//       <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
//         <div className="text-6xl mb-4">🔒</div>
//         <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
//           Listening Lessons Locked
//         </h3>
//         <p className="text-gray-600 dark:text-gray-400 text-lg mb-6">
//           Enroll in this course to unlock listening lessons.
//         </p>
//         <button onClick={handleEnrollment} className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg">
//           Enroll Now
//         </button>
//       </div>
//     ) : (
//       <div className="space-y-6">
//         <div className="bg-gradient-to-r from-teal-600 to-green-600 text-white rounded-xl p-6">
//           <div className="flex justify-between items-center">
//             <div>
//               <h3 className="text-2xl font-bold mb-2">🎧 Listening Practice</h3>
//               <p className="text-teal-100">Improve your English listening skills with these comprehension exercises.</p>
//             </div>
//             {userRole === 'creator' && (
//               <button
//                 onClick={() => setShowCreateListeningForm(true)}
//                 className="px-4 py-2 bg-white text-teal-600 rounded-lg hover:bg-gray-100 transition font-semibold"
//               >
//                 + New Lesson
//               </button>
//             )}
//           </div>
//         </div>

//         {listeningLessons.length === 0 ? (
//           <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border">
//             <div className="text-6xl mb-4">🎧</div>
//             <p className="text-gray-600 text-lg">No listening lessons available for this course yet.</p>
//             {userRole === 'creator' && (
//               <button onClick={() => setShowCreateListeningForm(true)} className="mt-4 px-6 py-2 bg-teal-600 text-white rounded-lg">
//                 + Create First Listening Lesson
//               </button>
//             )}
//           </div>
//         ) : (
//           <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//             {listeningLessons.map((lesson, index) => {
//               // Use index as key if lesson doesn't have _id
//               const lessonKey = lesson._id || lesson.id || `lesson-${index}`;
//               return (
//                 <div key={lessonKey} className="bg-white dark:bg-gray-800 rounded-xl border p-6 hover:shadow-lg transition">
//                   <div className="flex justify-between items-start mb-4">
//                     <h4 className="text-xl font-bold text-gray-900 dark:text-white">{lesson.title}</h4>
//                     <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
//                       lesson.level === 'beginner' ? 'bg-green-100 text-green-800' :
//                       lesson.level === 'intermediate' ? 'bg-yellow-100 text-yellow-800' :
//                       'bg-red-100 text-red-800'
//                     }`}>
//                       {lesson.level || 'intermediate'}
//                     </span>
//                   </div>
                  
//                   <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
//                     {lesson.description || 'No description available'}
//                   </p>
                  
//                   <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-4">
//                     <span>⏱️ {Math.floor((lesson.duration || 0) / 60)} min</span>
//                     <span>📚 {lesson.vocabulary?.length || 0} words</span>
//                     <span>❓ {lesson.questions?.length || 0} questions</span>
//                   </div>

//                   <button
//                     onClick={() => {
//                       // Pass the entire lesson object to the modal
//                       setSelectedListeningLesson(lesson);
//                     }}
//                     className="w-full px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition font-medium"
//                   >
//                     Start Listening
//                   </button>
//                 </div>
//               );
//             })}
//           </div>
//         )}
//       </div>
//     )}
//   </div>
// )}

// {/* Listening Modal - Pass the lesson as prop, not lessonId */}
// {selectedListeningLesson && (
//   <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
//     <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-6xl max-h-[90vh] overflow-y-auto">
//       <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800 z-10">
//         <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
//           🎧 {selectedListeningLesson.title}
//         </h2>
//         <button
//           onClick={() => setSelectedListeningLesson(null)}
//           className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
//         >
//           ✕
//         </button>
//       </div>
//       <div className="p-6">
//         <ListeningProvider>
//           <ListeningPanel
//             lesson={selectedListeningLesson}
//             courseId={course?._id || id}
//             onLessonCreated={() => {
//               // Refresh the course data to get the new lesson
//               window.location.reload();
//             }}
//           />
//         </ListeningProvider>
//       </div>
//     </div>
//   </div>
// )}


           
//             {/* Website Tab */}
//             {activeTab === "website" && hasLinks && (
//               <div className="space-y-6">
//                 <h2 className="text-2xl font-bold text-gray-900 dark:text-white">🌐 External Course Links</h2>
//                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//                   {course.externalLinks.map((link, index) => (
//                     <div key={index} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all duration-300">
//                       <div className="flex items-start gap-4">
//                         <div className="text-3xl">
//                           {isYouTubeUrl(link) ? '🎬' : '🌐'}
//                         </div>
//                         <div className="flex-1">
//                           <h3 className="font-semibold text-gray-900 dark:text-white">{getLinkType(link)} Resource {index + 1}</h3>
//                           <p className="text-gray-500 dark:text-gray-400 text-sm break-all mt-1">{link}</p>
//                         </div>
//                       </div>
//                       <a
//                         href={link}
//                         target="_blank"
//                         rel="noopener noreferrer"
//                         className="block w-full text-center bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors font-medium mt-4"
//                       >
//                         Open Link
//                       </a>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}
//           </div>
//         </>
//       )}
//     </div>
//   );
// }







