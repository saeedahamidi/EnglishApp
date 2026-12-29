import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const BASE_URL = "https://englishapp-bf4s.onrender.com";

export default function EditCoursePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState('basic');
  const [originalCourse, setOriginalCourse] = useState(null);
  
  // State برای تمام بخش‌های دوره
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    shortDescription: "",
    price: "",
    category: "English",
    level: "beginner",
    duration: "40 hours",
    whatYouWillLearn: [],
    requirements: [],
    targetAudience: []
  });
  
  const [youtubeUrls, setYoutubeUrls] = useState([]);
  const [sections, setSections] = useState([]);
  const [speakingTopics, setSpeakingTopics] = useState([]);
  const [writingExercises, setWritingExercises] = useState([]);
  const [grammarLessons, setGrammarLessons] = useState([]);
  const [readingLessons, setReadingLessons] = useState([]);
  const [listeningLessons, setListeningLessons] = useState([]);
  const [files, setFiles] = useState({
    coverImage: null
  });
  
  // بارگذاری اطلاعات دوره
  const fetchCourse = async () => {
    try {
      setLoading(true);
      console.log("🟡 Fetching course with ID:", id);
      
      const res = await axios.get(`${BASE_URL}/api/courses/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const course = res.data.course || res.data;
      console.log("✅ Course loaded:", course.title);
      console.log("📚 Sections:", course.sections?.length);
      
      setOriginalCourse(course);
      
      // پر کردن فرم پایه
      setFormData({
        title: course.title || "",
        description: course.description || "",
        shortDescription: course.shortDescription || "",
        price: course.price || "",
        category: course.category || "English",
        level: course.level || "beginner",
        duration: course.duration || "40 hours",
        whatYouWillLearn: course.whatYouWillLearn || [],
        requirements: course.requirements || [],
        targetAudience: course.targetAudience || []
      });
      
      setYoutubeUrls(course.youtubeUrls || []);
      setSections(course.sections || []);
      
      // استخراج Speaking Topics از Sections
      const allSpeakingTopics = [];
      const allWritingExercises = [];
      const allGrammarLessons = [];
      const allReadingLessons = [];
      const allListeningLessons = [];
      
      if (course.sections && course.sections.length > 0) {
        course.sections.forEach(section => {
          if (section.speakingTopics && section.speakingTopics.length > 0) {
            allSpeakingTopics.push(...section.speakingTopics);
          }
          if (section.writingExercises && section.writingExercises.length > 0) {
            allWritingExercises.push(...section.writingExercises);
          }
          if (section.grammarLessons && section.grammarLessons.length > 0) {
            allGrammarLessons.push(...section.grammarLessons);
          }
          if (section.readingLessons && section.readingLessons.length > 0) {
            allReadingLessons.push(...section.readingLessons);
          }
          if (section.listeningLessons && section.listeningLessons.length > 0) {
            allListeningLessons.push(...section.listeningLessons);
          }
        });
      }
      
      console.log("📊 Extracted content:");
      console.log("  - Speaking:", allSpeakingTopics.length);
      console.log("  - Writing:", allWritingExercises.length);
      console.log("  - Grammar:", allGrammarLessons.length);
      console.log("  - Reading:", allReadingLessons.length);
      console.log("  - Listening:", allListeningLessons.length);
      
      setSpeakingTopics(allSpeakingTopics);
      setWritingExercises(allWritingExercises);
      setGrammarLessons(allGrammarLessons);
      setReadingLessons(allReadingLessons);
      setListeningLessons(allListeningLessons);
      
      setLoading(false);
    } catch (err) {
      console.error("❌ Error loading course:", err);
      setMessage(`Error: ${err.response?.data?.message || err.message}`);
      setLoading(false);
    }
  };
  
  useEffect(() => {
    if (id && token) {
      fetchCourse();
    }
  }, [id, token]);
  
  // ========== UPDATE HANDLERS ==========
  const handleBasicChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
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
      [field]: [...prev[field], ""]
    }));
  };
  
  const removeArrayField = (field, index) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };
  
  // ========== SECTION HANDLERS ==========
  const addSection = () => {
    setSections(prev => [...prev, {
      title: "New Section",
      description: "",
      sectionType: "grammar",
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
    }]);
  };
  
  const removeSection = (index) => {
    setSections(prev => prev.filter((_, i) => i !== index));
  };
  
  const updateSection = (sectionIndex, field, value) => {
    setSections(prev => prev.map((section, i) => 
      i === sectionIndex ? { ...section, [field]: value } : section
    ));
  };
  
  // ========== Speaking Topics HANDLERS ==========
  const addSpeakingTopic = () => {
    setSpeakingTopics(prev => [...prev, {
      title: "",
      question: "",
      duration: 120,
      level: "beginner",
      prompt: "",
      vocabulary: [],
      tips: []
    }]);
  };
  
  const updateSpeakingTopic = (index, field, value) => {
    setSpeakingTopics(prev => prev.map((topic, i) => 
      i === index ? { ...topic, [field]: value } : topic
    ));
  };
  
  const removeSpeakingTopic = (index) => {
    setSpeakingTopics(prev => prev.filter((_, i) => i !== index));
  };
  
  // ========== Writing Exercises HANDLERS ==========
  const addWritingExercise = () => {
    setWritingExercises(prev => [...prev, {
      title: "",
      prompt: "",
      wordLimit: 200,
      hints: [],
      difficulty: "medium",
      duration: 30
    }]);
  };
  
  const updateWritingExercise = (index, field, value) => {
    setWritingExercises(prev => prev.map((ex, i) => 
      i === index ? { ...ex, [field]: value } : ex
    ));
  };
  
  const removeWritingExercise = (index) => {
    setWritingExercises(prev => prev.filter((_, i) => i !== index));
  };
  
  // ========== Grammar Lessons HANDLERS ==========
  const addGrammarLesson = () => {
    setGrammarLessons(prev => [...prev, {
      title: "",
      slug: "",
      description: "",
      level: "A1",
      estimatedDuration: 15,
      sections: []
    }]);
  };
  
  const updateGrammarLesson = (index, field, value) => {
    setGrammarLessons(prev => prev.map((lesson, i) => 
      i === index ? { ...lesson, [field]: value } : lesson
    ));
  };
  
  const removeGrammarLesson = (index) => {
    setGrammarLessons(prev => prev.filter((_, i) => i !== index));
  };
  
  // ========== Reading Lessons HANDLERS ==========
  const addReadingLesson = () => {
    setReadingLessons(prev => [...prev, {
      title: "",
      content: "",
      translation: "",
      level: "A2",
      vocabulary: [],
      questions: []
    }]);
  };
  
  const updateReadingLesson = (index, field, value) => {
    setReadingLessons(prev => prev.map((lesson, i) => 
      i === index ? { ...lesson, [field]: value } : lesson
    ));
  };
  
  const removeReadingLesson = (index) => {
    setReadingLessons(prev => prev.filter((_, i) => i !== index));
  };
  
  // ========== Listening Lessons HANDLERS ==========
  const addListeningLesson = () => {
    setListeningLessons(prev => [...prev, {
      title: "",
      description: "",
      level: "intermediate",
      duration: 180,
      transcript: "",
      audioFile: null,
      audioFileName: "",
      vocabulary: [],
      questions: []
    }]);
  };
  
  const updateListeningLesson = (index, field, value) => {
    setListeningLessons(prev => prev.map((lesson, i) => 
      i === index ? { ...lesson, [field]: value } : lesson
    ));
  };
  
  const removeListeningLesson = (index) => {
    setListeningLessons(prev => prev.filter((_, i) => i !== index));
  };
  
  const handleListeningAudioUpload = (index, file) => {
    if (file && file.type.startsWith('audio/')) {
      setListeningLessons(prev => prev.map((lesson, i) => 
        i === index ? { ...lesson, audioFile: file, audioFileName: file.name } : lesson
      ));
    }
  };
  
  // ========== YOUTUBE URLS HANDLERS ==========
  const addYoutubeUrl = () => {
    setYoutubeUrls(prev => [...prev, ""]);
  };
  
  const updateYoutubeUrl = (index, value) => {
    setYoutubeUrls(prev => prev.map((url, i) => i === index ? value : url));
  };
  
  const removeYoutubeUrl = (index) => {
    setYoutubeUrls(prev => prev.filter((_, i) => i !== index));
  };
  
  // ========== SUBMIT - VERSION 2 ==========
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    
    try {
      console.log("🟡 Preparing update data...");
      
      const submitData = new FormData();
      
      // Basic Info - فقط فیلدهایی که تغییر کرده‌اند
      if (formData.title !== originalCourse?.title) {
        submitData.append('title', formData.title);
      }
      if (formData.description !== originalCourse?.description) {
        submitData.append('description', formData.description);
      }
      if (formData.shortDescription !== originalCourse?.shortDescription) {
        submitData.append('shortDescription', formData.shortDescription);
      }
      if (formData.price !== originalCourse?.price) {
        submitData.append('price', formData.price);
      }
      if (formData.category !== originalCourse?.category) {
        submitData.append('category', formData.category);
      }
      if (formData.level !== originalCourse?.level) {
        submitData.append('level', formData.level);
      }
      if (formData.duration !== originalCourse?.duration) {
        submitData.append('duration', formData.duration);
      }
      
      // Arrays - همیشه ارسال شوند (با JSON.stringify)
      submitData.append('whatYouWillLearn', JSON.stringify(formData.whatYouWillLearn.filter(i => i && i.trim())));
      submitData.append('requirements', JSON.stringify(formData.requirements.filter(i => i && i.trim())));
      submitData.append('targetAudience', JSON.stringify(formData.targetAudience.filter(i => i && i.trim())));
      submitData.append('youtubeUrls', JSON.stringify(youtubeUrls.filter(url => url && url.trim())));
      
      // ========== ساخت Sections برای ارسال ==========
      // اینجا ما یک ساختار جدید می‌سازیم که شامل تمام محتواهاست
      const mainSection = {
        title: "Course Content",
        description: "Main course sections",
        sectionType: "grammar",
        order: 0,
        videos: [],
        audios: [],
        pdfs: [],
        slides: [],
        vocabularies: [],
        speakingTopics: speakingTopics.filter(t => t && (t.title || t.question)),
        writingExercises: writingExercises.filter(ex => ex && (ex.title || ex.prompt)),
        grammarLessons: grammarLessons.filter(lesson => lesson && lesson.title),
        readingLessons: readingLessons.filter(lesson => lesson && lesson.title),
        listeningLessons: listeningLessons.filter(lesson => lesson && lesson.title).map(l => ({
          title: l.title,
          description: l.description,
          level: l.level,
          duration: l.duration,
          transcript: l.transcript,
          vocabulary: l.vocabulary || [],
          questions: l.questions || [],
          audioUrl: l.audioUrl || ""
        }))
      };
      
      // اضافه کردن sections اضافی (غیر از بخش اصلی)
      const extraSections = sections.filter(s => s.title !== "Course Content");
      const allSections = [mainSection, ...extraSections];
      
      submitData.append('sections', JSON.stringify(allSections));
      console.log("📚 Sections prepared:", allSections.length);
      console.log("  - Speaking topics:", mainSection.speakingTopics.length);
      console.log("  - Writing exercises:", mainSection.writingExercises.length);
      console.log("  - Grammar lessons:", mainSection.grammarLessons.length);
      console.log("  - Reading lessons:", mainSection.readingLessons.length);
      console.log("  - Listening lessons:", mainSection.listeningLessons.length);
      
      // ========== Listening Lessons with audio files ==========
      const listeningForSubmit = listeningLessons.filter(l => l && l.title).map(lesson => ({
        title: lesson.title,
        description: lesson.description,
        level: lesson.level,
        duration: lesson.duration,
        transcript: lesson.transcript,
        vocabulary: lesson.vocabulary || [],
        questions: lesson.questions || []
      }));
      submitData.append('listeningLessons', JSON.stringify(listeningForSubmit));
      
      // اضافه کردن فایل‌های صوتی listening lessons
      let audioAdded = 0;
      listeningLessons.forEach((lesson, idx) => {
        if (lesson.audioFile && lesson.audioFile instanceof File && lesson.audioFile.size > 0) {
          submitData.append(`listeningAudio_${idx}`, lesson.audioFile);
          audioAdded++;
          console.log(`🎧 Added audio ${idx}: ${lesson.audioFile.name}`);
        }
      });
      console.log(`🎧 Added ${audioAdded} audio files`);
      
      // Cover image
      if (files.coverImage && files.coverImage instanceof File) {
        submitData.append('coverImage', files.coverImage);
        console.log("📸 Added cover image:", files.coverImage.name);
      }
      
      console.log("🟡 Sending update request to server...");
      
      const response = await fetch(`${BASE_URL}/api/courses/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: submitData
      });
      
      const data = await response.json();
      console.log("🟡 Server response:", data);
      
      if (data.success) {
        setMessage("✅ Course updated successfully! All sections saved.");
        console.log("✅ Update successful!");
        setTimeout(() => {
          navigate('/creator/dashboard');
        }, 2000);
      } else {
        throw new Error(data.message || data.error || "Update failed");
      }
      
    } catch (err) {
      console.error("❌ Update error:", err);
      setMessage(`❌ Error: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };
  
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading course data...</p>
        </div>
      </div>
    );
  }
  
  // تب‌های ویرایش
  const tabs = [
    { id: 'basic', name: '📝 Basic Info' },
    { id: 'speaking', name: '🎤 Speaking' },
    { id: 'writing', name: '✍️ Writing' },
    { id: 'grammar', name: '📚 Grammar' },
    { id: 'reading', name: '📖 Reading' },
    { id: 'listening', name: '🎧 Listening' },
    { id: 'sections', name: '📁 Sections' }
  ];
  
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-6">
            <h1 className="text-3xl font-bold text-white">✏️ Edit Course</h1>
            <p className="text-blue-100 mt-2">{formData.title || "Untitled Course"}</p>
          </div>
          
          {/* تب‌ها */}
          <div className="flex flex-wrap gap-1 px-6 pt-6 border-b dark:border-gray-700">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-5 py-2.5 rounded-t-xl font-medium transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {tab.name}
              </button>
            ))}
          </div>
          
          <form onSubmit={handleSubmit} className="p-6">
            {/* Basic Info Tab */}
            {activeTab === 'basic' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-lg font-semibold mb-2">Course Title *</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleBasicChange}
                    className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-lg font-semibold mb-2">Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleBasicChange}
                    rows="5"
                    className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-semibold mb-2">Price ($)</label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleBasicChange}
                      className="w-full px-4 py-3 border rounded-xl dark:bg-gray-700"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-2">Category</label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleBasicChange}
                      className="w-full px-4 py-3 border rounded-xl dark:bg-gray-700"
                    >
                      <option value="English">English Language</option>
                      <option value="Business English">Business English</option>
                      <option value="IELTS Preparation">IELTS Preparation</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-2">Level</label>
                    <select
                      name="level"
                      value={formData.level}
                      onChange={handleBasicChange}
                      className="w-full px-4 py-3 border rounded-xl dark:bg-gray-700"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block font-semibold mb-2">What Students Will Learn</label>
                  {formData.whatYouWillLearn.map((item, idx) => (
                    <div key={idx} className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => handleArrayChange('whatYouWillLearn', idx, e.target.value)}
                        className="flex-1 px-4 py-2 border rounded-lg dark:bg-gray-700"
                      />
                      <button
                        type="button"
                        onClick={() => removeArrayField('whatYouWillLearn', idx)}
                        className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addArrayField('whatYouWillLearn')}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                  >
                    + Add Learning Outcome
                  </button>
                </div>
                
                <div>
                  <label className="block font-semibold mb-2">Cover Image</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFiles(prev => ({ ...prev, coverImage: e.target.files[0] }))}
                    className="w-full px-4 py-2 border rounded-xl dark:bg-gray-700"
                  />
                </div>
              </div>
            )}
            
            {/* Speaking Tab */}
            {activeTab === 'speaking' && (
              <div className="space-y-6">
                {speakingTopics.length === 0 && (
                  <p className="text-gray-500 text-center py-8">No speaking topics yet. Click the button below to add one.</p>
                )}
                {speakingTopics.map((topic, idx) => (
                  <div key={idx} className="border rounded-xl p-4 dark:border-gray-700">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold">Topic {idx + 1}</h3>
                      <button
                        type="button"
                        onClick={() => removeSpeakingTopic(idx)}
                        className="text-red-500 hover:text-red-700"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                      <input
                        type="text"
                        placeholder="Title"
                        value={topic.title || ""}
                        onChange={(e) => updateSpeakingTopic(idx, 'title', e.target.value)}
                        className="px-4 py-2 border rounded-lg dark:bg-gray-700"
                      />
                      <select
                        value={topic.level || "beginner"}
                        onChange={(e) => updateSpeakingTopic(idx, 'level', e.target.value)}
                        className="px-4 py-2 border rounded-lg dark:bg-gray-700"
                      >
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                      </select>
                    </div>
                    <textarea
                      placeholder="Question"
                      value={topic.question || ""}
                      onChange={(e) => updateSpeakingTopic(idx, 'question', e.target.value)}
                      rows="3"
                      className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700"
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addSpeakingTopic}
                  className="w-full py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700"
                >
                  + Add Speaking Topic
                </button>
              </div>
            )}
            
            {/* Writing Tab */}
            {activeTab === 'writing' && (
              <div className="space-y-6">
                {writingExercises.length === 0 && (
                  <p className="text-gray-500 text-center py-8">No writing exercises yet. Click the button below to add one.</p>
                )}
                {writingExercises.map((ex, idx) => (
                  <div key={idx} className="border rounded-xl p-4 dark:border-gray-700">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold">Exercise {idx + 1}</h3>
                      <button
                        type="button"
                        onClick={() => removeWritingExercise(idx)}
                        className="text-red-500 hover:text-red-700"
                      >
                        Remove
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="Title"
                      value={ex.title || ""}
                      onChange={(e) => updateWritingExercise(idx, 'title', e.target.value)}
                      className="w-full mb-3 px-4 py-2 border rounded-lg dark:bg-gray-700"
                    />
                    <textarea
                      placeholder="Prompt"
                      value={ex.prompt || ""}
                      onChange={(e) => updateWritingExercise(idx, 'prompt', e.target.value)}
                      rows="3"
                      className="w-full mb-3 px-4 py-2 border rounded-lg dark:bg-gray-700"
                    />
                    <input
                      type="number"
                      placeholder="Word Limit"
                      value={ex.wordLimit || 200}
                      onChange={(e) => updateWritingExercise(idx, 'wordLimit', parseInt(e.target.value))}
                      className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700"
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addWritingExercise}
                  className="w-full py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700"
                >
                  + Add Writing Exercise
                </button>
              </div>
            )}
            
            {/* Grammar Tab */}
            {activeTab === 'grammar' && (
              <div className="space-y-6">
                {grammarLessons.length === 0 && (
                  <p className="text-gray-500 text-center py-8">No grammar lessons yet. Click the button below to add one.</p>
                )}
                {grammarLessons.map((lesson, idx) => (
                  <div key={idx} className="border rounded-xl p-4 dark:border-gray-700">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold">Lesson {idx + 1}</h3>
                      <button
                        type="button"
                        onClick={() => removeGrammarLesson(idx)}
                        className="text-red-500 hover:text-red-700"
                      >
                        Remove
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="Title"
                      value={lesson.title || ""}
                      onChange={(e) => updateGrammarLesson(idx, 'title', e.target.value)}
                      className="w-full mb-3 px-4 py-2 border rounded-lg dark:bg-gray-700"
                    />
                    <textarea
                      placeholder="Description"
                      value={lesson.description || ""}
                      onChange={(e) => updateGrammarLesson(idx, 'description', e.target.value)}
                      rows="3"
                      className="w-full mb-3 px-4 py-2 border rounded-lg dark:bg-gray-700"
                    />
                    <select
                      value={lesson.level || "A1"}
                      onChange={(e) => updateGrammarLesson(idx, 'level', e.target.value)}
                      className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700"
                    >
                      <option value="A1">A1 - Beginner</option>
                      <option value="A2">A2 - Elementary</option>
                      <option value="B1">B1 - Intermediate</option>
                      <option value="B2">B2 - Upper Intermediate</option>
                    </select>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addGrammarLesson}
                  className="w-full py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700"
                >
                  + Add Grammar Lesson
                </button>
              </div>
            )}
            
            {/* Reading Tab */}
            {activeTab === 'reading' && (
              <div className="space-y-6">
                {readingLessons.length === 0 && (
                  <p className="text-gray-500 text-center py-8">No reading lessons yet. Click the button below to add one.</p>
                )}
                {readingLessons.map((lesson, idx) => (
                  <div key={idx} className="border rounded-xl p-4 dark:border-gray-700">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold">Lesson {idx + 1}</h3>
                      <button
                        type="button"
                        onClick={() => removeReadingLesson(idx)}
                        className="text-red-500 hover:text-red-700"
                      >
                        Remove
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="Title"
                      value={lesson.title || ""}
                      onChange={(e) => updateReadingLesson(idx, 'title', e.target.value)}
                      className="w-full mb-3 px-4 py-2 border rounded-lg dark:bg-gray-700"
                    />
                    <textarea
                      placeholder="Content"
                      value={lesson.content || ""}
                      onChange={(e) => updateReadingLesson(idx, 'content', e.target.value)}
                      rows="5"
                      className="w-full mb-3 px-4 py-2 border rounded-lg dark:bg-gray-700"
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addReadingLesson}
                  className="w-full py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700"
                >
                  + Add Reading Lesson
                </button>
              </div>
            )}
            
            {/* Listening Tab */}
            {activeTab === 'listening' && (
              <div className="space-y-6">
                {listeningLessons.length === 0 && (
                  <p className="text-gray-500 text-center py-8">No listening lessons yet. Click the button below to add one.</p>
                )}
                {listeningLessons.map((lesson, idx) => (
                  <div key={idx} className="border rounded-xl p-4 dark:border-gray-700">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold">Lesson {idx + 1}</h3>
                      <button
                        type="button"
                        onClick={() => removeListeningLesson(idx)}
                        className="text-red-500 hover:text-red-700"
                      >
                        Remove
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="Title"
                      value={lesson.title || ""}
                      onChange={(e) => updateListeningLesson(idx, 'title', e.target.value)}
                      className="w-full mb-3 px-4 py-2 border rounded-lg dark:bg-gray-700"
                    />
                    <textarea
                      placeholder="Description"
                      value={lesson.description || ""}
                      onChange={(e) => updateListeningLesson(idx, 'description', e.target.value)}
                      rows="2"
                      className="w-full mb-3 px-4 py-2 border rounded-lg dark:bg-gray-700"
                    />
                    <textarea
                      placeholder="Transcript"
                      value={lesson.transcript || ""}
                      onChange={(e) => updateListeningLesson(idx, 'transcript', e.target.value)}
                      rows="4"
                      className="w-full mb-3 px-4 py-2 border rounded-lg dark:bg-gray-700"
                    />
                    <div>
                      <label className="block text-sm font-medium mb-1">Audio File</label>
                      <input
                        type="file"
                        accept="audio/*"
                        onChange={(e) => handleListeningAudioUpload(idx, e.target.files[0])}
                        className="w-full"
                      />
                      {lesson.audioFileName && (
                        <p className="text-sm text-green-600 mt-1">Selected: {lesson.audioFileName}</p>
                      )}
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addListeningLesson}
                  className="w-full py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700"
                >
                  + Add Listening Lesson
                </button>
              </div>
            )}
            
            {/* Sections Tab */}
            {activeTab === 'sections' && (
              <div className="space-y-6">
                {sections.length === 0 && (
                  <p className="text-gray-500 text-center py-8">No custom sections yet.</p>
                )}
                {sections.map((section, idx) => (
                  <div key={idx} className="border rounded-xl p-4 dark:border-gray-700">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold">Section {idx + 1}</h3>
                      <button
                        type="button"
                        onClick={() => removeSection(idx)}
                        className="text-red-500 hover:text-red-700"
                      >
                        Remove
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="Section Title"
                      value={section.title || ""}
                      onChange={(e) => updateSection(idx, 'title', e.target.value)}
                      className="w-full mb-3 px-4 py-2 border rounded-lg dark:bg-gray-700"
                    />
                    <textarea
                      placeholder="Section Description"
                      value={section.description || ""}
                      onChange={(e) => updateSection(idx, 'description', e.target.value)}
                      rows="3"
                      className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700"
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addSection}
                  className="w-full py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700"
                >
                  + Add Custom Section
                </button>
              </div>
            )}
            
            {/* دکمه‌ها */}
            <div className="flex justify-between gap-4 mt-8 pt-6 border-t dark:border-gray-700">
              <button
                type="button"
                onClick={() => navigate('/creator/dashboard')}
                className="px-8 py-3 bg-gray-500 text-white rounded-xl hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-8 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save All Changes"}
              </button>
            </div>
            
            {message && (
              <div className={`mt-4 p-4 rounded-xl ${message.includes("✅") ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                {message}
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

// // src/pages/EditCoursePage.jsx
// import React, { useEffect, useState } from "react";
// import { useParams, useNavigate } from "react-router-dom";
// import axios from "axios";

// const BASE_URL = "https://englishapp-bf4s.onrender.com";

// export default function EditCoursePage() {
//   const { id } = useParams();
//   const navigate = useNavigate();
  
//   console.log("🟡🟡🟡 EditCoursePage COMPONENT IS RENDERING with ID:", id);

//   const [course, setCourse] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [formData, setFormData] = useState({
//     title: "",
//     description: "",
//     level: "",
//     target: "",
//     contentType: "",
//     externalLinks: "",
//     totalLessons: "",
//     totalHours: "",
//     price: "",
//     isFree: true,
//     learningObjectives: [""]
//   });
//   const [newFiles, setNewFiles] = useState({
//     videos: [],
//     images: [],
//     resources: [],
//     slides: [],
//     coverImage: null
//   });
//   const [message, setMessage] = useState("");
//   const [previewUrls, setPreviewUrls] = useState({
//     videos: [],
//     images: [],
//     resources: [],
//     slides: []
//   });

//   const fetchCourse = async () => {
//     try {
//       console.log("🟡 fetchCourse STARTED for ID:", id);
//       setLoading(true);
      
//       const token = localStorage.getItem('token');
//       console.log("🟡 Token exists:", !!token);
//       console.log("🟡 Token value:", token ? token.substring(0, 50) + "..." : "null");
      
//       console.log("🟡 Making GET request to:", `${BASE_URL}/api/courses/${id}`);
      
//       const res = await axios.get(`${BASE_URL}/api/courses/${id}`, {
//         headers: {
//           'Content-Type': 'application/json',
//           'Authorization': token ? `Bearer ${token}` : ''
//         }
//       });
      
//       console.log("🟡 Response status:", res.status);
//       console.log("🟡 Response data keys:", Object.keys(res.data));
      
//       const courseData = res.data.course || res.data;
      
//       if (!courseData) {
//         console.error("❌ No course data in response");
//         setMessage("❌ No course data received from server");
//         setLoading(false);
//         return;
//       }
      
//       console.log("✅ Course loaded successfully:", courseData.title);
//       console.log("✅ Course ID:", courseData._id);
//       setCourse(courseData);
      
//       setFormData({
//         title: courseData.title || "",
//         description: courseData.description || "",
//         level: courseData.level || "",
//         target: courseData.target || "",
//         contentType: courseData.contentType || "",
//         externalLinks: courseData.externalLinks || "",
//         totalLessons: courseData.totalLessons || "",
//         totalHours: courseData.totalHours || "",
//         price: courseData.price || "",
//         isFree: courseData.isFree !== undefined ? courseData.isFree : true,
//         learningObjectives: Array.isArray(courseData.learningObjectives) && courseData.learningObjectives.length > 0 
//           ? courseData.learningObjectives 
//           : [""]
//       });
      
//       setPreviewUrls({
//         videos: courseData.videos || [],
//         images: courseData.images || [],
//         resources: courseData.resources || [],
//         slides: courseData.slides || []
//       });
      
//       setLoading(false);
      
//     } catch (err) {
//       console.error("❌❌❌ ERROR in fetchCourse:", err.message);
//       console.error("❌ Full error:", err);
      
//       if (err.response) {
//         console.error("❌ Response status:", err.response.status);
//         console.error("❌ Response data:", err.response.data);
//       }
      
//       if (err.response?.status === 401) {
//         setMessage("❌ Authentication failed. Please login again.");
//         setTimeout(() => navigate('/login'), 2000);
//       } else if (err.response?.status === 404) {
//         setMessage(`❌ Course with ID "${id}" not found.`);
//       } else if (err.code === 'ERR_NETWORK') {
//         setMessage("❌ Cannot connect to server. Make sure backend is running on port 5000");
//       } else {
//         setMessage(`❌ Error: ${err.response?.data?.message || err.message}`);
//       }
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     console.log("🟡 useEffect triggered");
//     console.log("🟡 id from useParams:", id);
    
//     if (id && id.length > 0) {
//       console.log("🟡 ID is valid, calling fetchCourse...");
//       fetchCourse();
//     } else {
//       console.error("❌ No valid ID provided");
//       setMessage("❌ No course ID provided");
//       setLoading(false);
//     }
//   }, [id]);

//   // Rest of your component (handleInputChange, handleSubmit, etc. - keep as is)
//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({ ...prev, [name]: value }));
//   };

//   // ... (keep all other functions unchanged)

//   if (loading) {
//     return (
//       <div className="flex items-center justify-center min-h-screen">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
//           <p className="text-gray-600">Loading course details... ID: {id}</p>
//           {message && <p className="text-red-500 mt-2">{message}</p>}
//         </div>
//       </div>
//     );
//   }

//   if (!course && !loading) {
//     return (
//       <div className="flex items-center justify-center min-h-screen">
//         <div className="text-center max-w-md mx-auto p-8 bg-white rounded-2xl shadow-xl">
//           <div className="text-6xl mb-4">🔍</div>
//           <h2 className="text-2xl font-bold mb-2">Course Not Found</h2>
//           <p className="text-gray-600 mb-6">{message || "Course doesn't exist"}</p>
//           <button
//             onClick={() => navigate('/creator/dashboard')}
//             className="px-6 py-3 bg-blue-600 text-white rounded-lg"
//           >
//             Back to Dashboard
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
//       <div className="max-w-6xl mx-auto">
//         <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-xl">
//           <h1 className="text-3xl font-bold mb-6">Edit Course: {course?.title}</h1>
          
//           <form onSubmit={(e) => { e.preventDefault(); }} className="space-y-6">
//             <div>
//               <label className="block text-lg font-semibold mb-2">Course Title</label>
//               <input
//                 type="text"
//                 name="title"
//                 value={formData.title}
//                 onChange={handleInputChange}
//                 className="w-full px-4 py-2 border rounded-lg"
//               />
//             </div>
            
//             <div>
//               <label className="block text-lg font-semibold mb-2">Description</label>
//               <textarea
//                 name="description"
//                 value={formData.description}
//                 onChange={handleInputChange}
//                 rows="4"
//                 className="w-full px-4 py-2 border rounded-lg"
//               />
//             </div>
            
//             <div className="flex gap-4">
//               <button
//                 type="button"
//                 onClick={() => navigate('/creator/dashboard')}
//                 className="px-6 py-2 bg-gray-500 text-white rounded-lg"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="submit"
//                 className="px-6 py-2 bg-blue-600 text-white rounded-lg"
//               >
//                 Save Changes
//               </button>
//             </div>
//           </form>
          
//           {message && (
//             <div className={`mt-4 p-4 rounded-lg ${message.includes("✅") ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
//               {message}
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }









