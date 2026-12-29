// src/components/CourseWritingPanel.jsx
import React, { useState, useEffect } from 'react';
import { useWriting } from '../context/WritingContext';
import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || "https://englishapp-bf4s.onrender.com";

const CourseWritingPanel = ({ onLessonCreated, onLessonDeleted, initialLessons = [], courseId }) => {
  const { addWritingLesson, loading, writingLessons: contextLessons } = useWriting();
  const [activeTab, setActiveTab] = useState('builder');
  const [lessonsList, setLessonsList] = useState(initialLessons);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  
  useEffect(() => {
    if (initialLessons.length > 0) {
      setLessonsList(initialLessons);
    }
  }, [initialLessons]);
  
  const [formData, setFormData] = useState({
    title: '',
    level: 'B1',
    duration: 30,
    learningObjective: '',
    warmUpQuestion: '',
    genre: 'Essay',
    textType: 'Argumentative Essay',
    modelText: '',
    modelAnalysis: '',
    usefulVocabulary: [],
    newVocabularyInput: '',
    vocabularyCategory: 'Introduction',
    structureTemplate: '',
    controlledPractice: '',
    mainTaskTopic: '',
    mainTaskScenario: '',
    mainTaskWordCount: '150-200',
    mainTaskTimeLimit: 25,
    selfChecklist: [],
    newChecklistItem: '',
    teacherModelAnswer: '',
    commonMistakes: [],
    newMistake: { wrong: '', correct: '' },
    homeworkTask: '',
    resources: [],
    newResource: { title: '', url: '' },
    prompt: '',
    wordLimit: 200
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const addVocabulary = () => {
    if (formData.newVocabularyInput.trim()) {
      setFormData(prev => ({
        ...prev,
        usefulVocabulary: [...prev.usefulVocabulary, {
          id: Date.now(),
          phrase: prev.newVocabularyInput,
          category: prev.vocabularyCategory
        }],
        newVocabularyInput: ''
      }));
    }
  };

  const removeVocabulary = (id) => {
    setFormData(prev => ({
      ...prev,
      usefulVocabulary: prev.usefulVocabulary.filter(item => item.id !== id)
    }));
  };

  const addChecklistItem = () => {
    if (formData.newChecklistItem.trim()) {
      setFormData(prev => ({
        ...prev,
        selfChecklist: [...prev.selfChecklist, {
          id: Date.now(),
          text: prev.newChecklistItem
        }],
        newChecklistItem: ''
      }));
    }
  };

  const removeChecklistItem = (id) => {
    setFormData(prev => ({
      ...prev,
      selfChecklist: prev.selfChecklist.filter(item => item.id !== id)
    }));
  };

  const addCommonMistake = () => {
    if (formData.newMistake.wrong.trim() && formData.newMistake.correct.trim()) {
      setFormData(prev => ({
        ...prev,
        commonMistakes: [...prev.commonMistakes, {
          id: Date.now(),
          wrong: prev.newMistake.wrong,
          correct: prev.newMistake.correct
        }],
        newMistake: { wrong: '', correct: '' }
      }));
    }
  };

  const removeCommonMistake = (id) => {
    setFormData(prev => ({
      ...prev,
      commonMistakes: prev.commonMistakes.filter(item => item.id !== id)
    }));
  };

  const addResource = () => {
    if (formData.newResource.title.trim() && formData.newResource.url.trim()) {
      setFormData(prev => ({
        ...prev,
        resources: [...prev.resources, {
          id: Date.now(),
          ...prev.newResource
        }],
        newResource: { title: '', url: '' }
      }));
    }
  };

  const removeResource = (id) => {
    setFormData(prev => ({
      ...prev,
      resources: prev.resources.filter(item => item.id !== id)
    }));
  };

  const handleCreateLesson = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!formData.title.trim()) {
      alert('❌ Please enter a lesson title');
      return;
    }
    
    if (!formData.prompt || !formData.prompt.trim()) {
      alert('❌ Please enter a writing prompt in the "Main Writing Task" section');
      return;
    }
    
    if (!formData.wordLimit || formData.wordLimit < 50) {
      alert('❌ Word limit must be at least 50');
      return;
    }
    
    const lessonData = {
      title: formData.title,
      level: formData.level,
      duration: formData.duration,
      learningObjective: formData.learningObjective || '',
      warmUpQuestion: formData.warmUpQuestion || '',
      textType: formData.textType || 'Argumentative Essay',
      modelText: formData.modelText || '',
      modelAnalysis: formData.modelAnalysis || '',
      usefulVocabulary: formData.usefulVocabulary || [],
      structureTemplate: formData.structureTemplate || '',
      controlledPractice: formData.controlledPractice || '',
      mainTaskTopic: formData.mainTaskTopic || '',
      mainTaskScenario: formData.mainTaskScenario || '',
      mainTaskWordCount: formData.mainTaskWordCount || '150-200',
      mainTaskTimeLimit: formData.mainTaskTimeLimit || 25,
      selfChecklist: formData.selfChecklist || [],
      teacherModelAnswer: formData.teacherModelAnswer || '',
      commonMistakes: formData.commonMistakes || [],
      homeworkTask: formData.homeworkTask || '',
      resources: formData.resources || [],
      prompt: formData.prompt,
      wordLimit: formData.wordLimit,
      difficulty: 'medium',
      hints: [],
      focus: formData.textType || 'writing',
      listeningContent: '',
      audioUrl: '',
      vocabulary: [],
      keyPoints: []
    };
    
    console.log('📝 Creating new lesson:', lessonData.title);
    setSaving(true);
    
    try {
      if (courseId) {
        const token = localStorage.getItem('token');
        const response = await axios.post(
          `${BASE_URL}/api/writing/lessons`,
          { ...lessonData, courseId: courseId },
          { headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } }
        );
        
        if (response.data.success) {
          const newLesson = {
            ...lessonData,
            id: response.data.lesson._id,
            _id: response.data.lesson._id,
            createdAt: new Date().toISOString()
          };
          setLessonsList([newLesson, ...lessonsList]);
          if (onLessonCreated) onLessonCreated(newLesson);
          alert(`✅ Writing Lesson "${lessonData.title}" created and saved successfully!`);
        } else {
          throw new Error(response.data.message || 'Failed to save lesson');
        }
      } else {
        const newLesson = { ...lessonData, id: Date.now(), createdAt: new Date().toISOString() };
        addWritingLesson(newLesson);
        setLessonsList([newLesson, ...lessonsList]);
        if (onLessonCreated) onLessonCreated(newLesson);
        alert(`✅ Writing Lesson "${lessonData.title}" created locally!`);
      }
      
      // Reset form
      setFormData({
        title: '', level: 'B1', duration: 30, learningObjective: '', warmUpQuestion: '',
        genre: 'Essay', textType: 'Argumentative Essay', modelText: '', modelAnalysis: '',
        usefulVocabulary: [], newVocabularyInput: '', vocabularyCategory: 'Introduction',
        structureTemplate: '', controlledPractice: '', mainTaskTopic: '', mainTaskScenario: '',
        mainTaskWordCount: '150-200', mainTaskTimeLimit: 25, selfChecklist: [], newChecklistItem: '',
        teacherModelAnswer: '', commonMistakes: [], newMistake: { wrong: '', correct: '' },
        homeworkTask: '', resources: [], newResource: { title: '', url: '' }, prompt: '', wordLimit: 200
      });
      setActiveTab('lessons');
    } catch (error) {
      console.error('❌ Error saving writing lesson:', error);
      alert(`Error saving lesson: ${error.response?.data?.message || error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteLesson = async (id) => {
    if (window.confirm('Are you sure you want to delete this lesson?')) {
      try {
        if (id && id.length > 20) {
          const token = localStorage.getItem('token');
          await axios.delete(`${BASE_URL}/api/writing/lessons/${id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
        }
        setLessonsList(lessonsList.filter(lesson => lesson.id !== id && lesson._id !== id));
        if (onLessonDeleted) onLessonDeleted(id);
        alert('✅ Lesson deleted successfully!');
      } catch (error) {
        console.error('❌ Error deleting lesson:', error);
        alert('Error deleting lesson');
      }
    }
  };

  const handleViewLesson = (lesson) => {
    setSelectedLesson(lesson);
    setShowModal(true);
  };

  const Modal = ({ lesson, onClose }) => {
    const [showModelAnswer, setShowModelAnswer] = useState(false);
    if (!lesson) return null;
    
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
        <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{lesson.title}</h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">✕ Close</button>
          </div>
          <div className="p-6 space-y-4">
            <div><strong>Level:</strong> {lesson.level}</div>
            <div><strong>Duration:</strong> {lesson.duration} min</div>
            <div><strong>Text Type:</strong> {lesson.textType}</div>
            <div><strong>Word Limit:</strong> {lesson.wordLimit}</div>
            <div><strong>Prompt:</strong> {lesson.prompt}</div>
            {lesson.learningObjective && <div><strong>Learning Objective:</strong> {lesson.learningObjective}</div>}
            {lesson.warmUpQuestion && <div><strong>Warm-Up:</strong> {lesson.warmUpQuestion}</div>}
            {lesson.modelText && <div><strong>Model Text:</strong> <pre className="whitespace-pre-wrap mt-1 p-2 bg-gray-100 rounded">{lesson.modelText}</pre></div>}
            
            {/* Model Answer Section */}
            <div className="border-t pt-4 mt-4">
              <button
                onClick={() => setShowModelAnswer(!showModelAnswer)}
                className="text-blue-600 dark:text-blue-400 text-sm flex items-center gap-1 hover:underline"
              >
                <span>📖</span>
                {showModelAnswer ? 'Hide Model Answer' : 'Show Model Answer'}
              </button>
              
              {showModelAnswer && lesson.teacherModelAnswer && (
                <div className="mt-3 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">⭐</span>
                    <h5 className="font-semibold text-green-800 dark:text-green-300">Model Answer</h5>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                    {lesson.teacherModelAnswer}
                  </p>
                  <div className="mt-2 text-xs text-green-600 dark:text-green-400">
                    💡 Study this example to improve your writing structure and vocabulary.
                  </div>
                </div>
              )}
              
              {showModelAnswer && !lesson.teacherModelAnswer && (
                <div className="mt-3 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                  <p className="text-yellow-700 text-sm">⚠️ No model answer available for this lesson yet.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full">
      {showModal && <Modal lesson={selectedLesson} onClose={() => { setShowModal(false); setSelectedLesson(null); }} />}
      
      <div className="flex border-b border-gray-200 mb-8">
        <button
          type="button"
          onClick={() => setActiveTab('builder')}
          className={`px-6 py-3 font-semibold transition-colors ${activeTab === 'builder' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600 hover:text-blue-600'}`}
        >
          ✍️ Build Writing Lesson
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('lessons')}
          className={`px-6 py-3 font-semibold transition-colors ${activeTab === 'lessons' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600 hover:text-blue-600'}`}
        >
          📚 My Lessons ({lessonsList.length})
        </button>
      </div>

      {activeTab === 'builder' && (
        <div className="space-y-8">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
            <p className="text-yellow-800 text-sm font-semibold">⚠️ Required Fields:</p>
            <p className="text-yellow-700 text-xs">- Lesson Title (required)</p>
            <p className="text-yellow-700 text-xs">- Writing Prompt in "Main Writing Task" section (required)</p>
            <p className="text-yellow-700 text-xs">- Word Limit (minimum 50)</p>
            <p className="text-yellow-700 text-xs">- Model Answer (optional but recommended)</p>
          </div>

          {/* Basic Information */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">📋 Basic Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Lesson Title <span className="text-red-500">*</span></label>
                <input type="text" name="title" value={formData.title} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="e.g., Writing a Formal Complaint Letter" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Level</label>
                <select name="level" value={formData.level} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md">
                  <option value="A1">A1 (Beginner)</option>
                  <option value="A2">A2 (Elementary)</option>
                  <option value="B1">B1 (Intermediate)</option>
                  <option value="B2">B2 (Upper Intermediate)</option>
                  <option value="C1">C1 (Advanced)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Duration (minutes)</label>
                <input type="number" name="duration" value={formData.duration} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Genre/Text Type</label>
                <input type="text" name="textType" value={formData.textType} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Learning Objective</label>
                <textarea name="learningObjective" value={formData.learningObjective} onChange={handleChange} rows="2" className="w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
            </div>
          </div>

          {/* Warm-Up Question */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">🔥 Warm-Up Question</h2>
            <textarea name="warmUpQuestion" value={formData.warmUpQuestion} onChange={handleChange} rows="2" className="w-full px-3 py-2 border border-gray-300 rounded-md" />
          </div>

          {/* Model Text & Analysis */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">📖 Model Text & Analysis</h2>
            <textarea name="modelText" value={formData.modelText} onChange={handleChange} rows="6" className="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="Paste model text here..." />
            <textarea name="modelAnalysis" value={formData.modelAnalysis} onChange={handleChange} rows="4" className="w-full px-3 py-2 border border-gray-300 rounded-md mt-2" placeholder="Model analysis..." />
          </div>

          {/* Useful Vocabulary */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">📚 Useful Vocabulary</h2>
            <div className="flex gap-2 mb-4">
              <select value={formData.vocabularyCategory} onChange={(e) => setFormData(prev => ({ ...prev, vocabularyCategory: e.target.value }))} className="px-3 py-2 border rounded-md">
                <option value="Introduction">Introduction</option>
                <option value="Giving Opinion">Giving Opinion</option>
                <option value="Giving Examples">Giving Examples</option>
                <option value="Linking Words">Linking Words</option>
                <option value="Conclusion">Conclusion</option>
              </select>
              <input type="text" value={formData.newVocabularyInput} onChange={(e) => setFormData(prev => ({ ...prev, newVocabularyInput: e.target.value }))} placeholder="Enter a useful phrase..." className="flex-1 px-3 py-2 border rounded-md" />
              <button type="button" onClick={addVocabulary} className="px-4 py-2 bg-blue-600 text-white rounded-md">Add</button>
            </div>
            {formData.usefulVocabulary.map((item) => (
              <div key={item.id} className="flex justify-between bg-gray-50 p-2 rounded mb-1">
                <span>[{item.category}] {item.phrase}</span>
                <button type="button" onClick={() => removeVocabulary(item.id)} className="text-red-600">Remove</button>
              </div>
            ))}
          </div>

          {/* Structure Template */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">🏗️ Structure Template</h2>
            <textarea name="structureTemplate" value={formData.structureTemplate} onChange={handleChange} rows="6" className="w-full px-3 py-2 border border-gray-300 rounded-md" />
          </div>

          {/* Controlled Practice */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">✏️ Controlled Practice</h2>
            <textarea name="controlledPractice" value={formData.controlledPractice} onChange={handleChange} rows="4" className="w-full px-3 py-2 border border-gray-300 rounded-md" />
          </div>

          {/* Main Writing Task */}
          <div className="bg-white rounded-lg shadow-md p-6 border-2 border-orange-300">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">🎯 Main Writing Task <span className="text-red-500 text-sm">(Required)</span></h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Topic</label>
                <input type="text" name="mainTaskTopic" value={formData.mainTaskTopic} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Writing Prompt / Scenario <span className="text-red-500">*</span></label>
                <textarea name="prompt" value={formData.prompt} onChange={handleChange} rows="4" className="w-full px-3 py-2 border-2 border-orange-300 rounded-md focus:border-red-500" placeholder="Write a detailed scenario for the writing task..." required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Word Count <span className="text-red-500">*</span></label>
                  <input type="number" name="wordLimit" value={formData.wordLimit} onChange={handleChange} min="50" className="w-full px-3 py-2 border-2 border-orange-300 rounded-md" />
                  <p className="text-xs text-gray-500">Minimum 50 words</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Time Limit (minutes)</label>
                  <input type="number" name="mainTaskTimeLimit" value={formData.mainTaskTimeLimit} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                </div>
              </div>
            </div>
          </div>

          {/* Teacher's Model Answer - NEW */}
          <div className="bg-white rounded-lg shadow-md p-6 border-2 border-green-300">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">⭐ Teacher's Model Answer <span className="text-green-600 text-sm">(Recommended)</span></h2>
            <p className="text-sm text-gray-500 mb-3">Provide a sample answer that students can study after completing their writing.</p>
            <textarea name="teacherModelAnswer" value={formData.teacherModelAnswer} onChange={handleChange} rows="8" className="w-full px-3 py-2 border border-green-300 rounded-md focus:border-green-500" placeholder="Write a model answer for this writing task..." />
            <p className="text-xs text-gray-400 mt-2">💡 A good model answer helps students understand expected structure, vocabulary, and tone.</p>
          </div>

          {/* Self Checklist */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">✅ Self-Check Checklist</h2>
            <div className="flex gap-2 mb-4">
              <input type="text" value={formData.newChecklistItem} onChange={(e) => setFormData(prev => ({ ...prev, newChecklistItem: e.target.value }))} placeholder="Checklist item..." className="flex-1 px-3 py-2 border rounded-md" />
              <button type="button" onClick={addChecklistItem} className="px-4 py-2 bg-blue-600 text-white rounded-md">Add</button>
            </div>
            {formData.selfChecklist.map((item) => (
              <div key={item.id} className="flex justify-between bg-gray-50 p-2 rounded mb-1">
                <span>☐ {item.text}</span>
                <button type="button" onClick={() => removeChecklistItem(item.id)} className="text-red-600">Remove</button>
              </div>
            ))}
          </div>

          {/* Common Mistakes */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">⚠️ Common Mistakes</h2>
            <div className="flex gap-2 mb-4">
              <input type="text" value={formData.newMistake.wrong} onChange={(e) => setFormData(prev => ({ ...prev, newMistake: { ...prev.newMistake, wrong: e.target.value } }))} placeholder="Wrong version..." className="flex-1 px-3 py-2 border rounded-md" />
              <input type="text" value={formData.newMistake.correct} onChange={(e) => setFormData(prev => ({ ...prev, newMistake: { ...prev.newMistake, correct: e.target.value } }))} placeholder="Correct version..." className="flex-1 px-3 py-2 border rounded-md" />
              <button type="button" onClick={addCommonMistake} className="px-4 py-2 bg-blue-600 text-white rounded-md">Add</button>
            </div>
            {formData.commonMistakes.map((mistake) => (
              <div key={mistake.id} className="flex justify-between bg-red-50 p-2 rounded mb-1">
                <span>❌ {mistake.wrong} → ✓ {mistake.correct}</span>
                <button type="button" onClick={() => removeCommonMistake(mistake.id)} className="text-red-600">Remove</button>
              </div>
            ))}
          </div>

          {/* Homework */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">🏠 Homework / Extension</h2>
            <textarea name="homeworkTask" value={formData.homeworkTask} onChange={handleChange} rows="3" className="w-full px-3 py-2 border border-gray-300 rounded-md" />
          </div>

          {/* Resources */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">📎 Additional Resources</h2>
            <div className="flex gap-2 mb-4">
              <input type="text" value={formData.newResource.title} onChange={(e) => setFormData(prev => ({ ...prev, newResource: { ...prev.newResource, title: e.target.value } }))} placeholder="Resource title" className="flex-1 px-3 py-2 border rounded-md" />
              <input type="url" value={formData.newResource.url} onChange={(e) => setFormData(prev => ({ ...prev, newResource: { ...prev.newResource, url: e.target.value } }))} placeholder="URL" className="flex-1 px-3 py-2 border rounded-md" />
              <button type="button" onClick={addResource} className="px-4 py-2 bg-blue-600 text-white rounded-md">Add</button>
            </div>
            {formData.resources.map((resource) => (
              <div key={resource.id} className="flex justify-between bg-gray-50 p-2 rounded mb-1">
                <a href={resource.url} target="_blank" rel="noopener noreferrer" className="text-blue-600">📄 {resource.title}</a>
                <button type="button" onClick={() => removeResource(resource.id)} className="text-red-600">Remove</button>
              </div>
            ))}
          </div>

          {/* Submit Button */}
          <div className="sticky bottom-4 bg-white rounded-lg shadow-lg p-4 flex justify-end gap-4">
            <button type="button" onClick={() => {
              setFormData({
                title: '', level: 'B1', duration: 30, learningObjective: '', warmUpQuestion: '',
                genre: 'Essay', textType: 'Argumentative Essay', modelText: '', modelAnalysis: '',
                usefulVocabulary: [], newVocabularyInput: '', vocabularyCategory: 'Introduction',
                structureTemplate: '', controlledPractice: '', mainTaskTopic: '', mainTaskScenario: '',
                mainTaskWordCount: '150-200', mainTaskTimeLimit: 25, selfChecklist: [], newChecklistItem: '',
                teacherModelAnswer: '', commonMistakes: [], newMistake: { wrong: '', correct: '' },
                homeworkTask: '', resources: [], newResource: { title: '', url: '' }, prompt: '', wordLimit: 200
              });
            }} className="px-6 py-3 bg-gray-600 text-white rounded-lg">Clear Form</button>
            <button type="button" onClick={handleCreateLesson} disabled={saving} className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
              {saving ? 'Saving...' : '✨ Create Writing Lesson'}
            </button>
          </div>
        </div>
      )}

      {activeTab === 'lessons' && (
        <div className="space-y-4">
          {lessonsList.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-12 text-center">
              <p className="text-gray-500 text-lg">No writing lessons created yet.</p>
              <p className="text-gray-400">Go to the Builder tab to create your first lesson!</p>
            </div>
          ) : (
            lessonsList.map((lesson) => (
              <div key={lesson.id || lesson._id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-800">{lesson.title}</h3>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">Level: {lesson.level}</span>
                      <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">{lesson.textType}</span>
                      <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs rounded">{lesson.duration} min</span>
                      {lesson.teacherModelAnswer && (
                        <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded flex items-center gap-1">
                          <span>⭐</span> Model Answer
                        </span>
                      )}
                    </div>
                    <p className="text-gray-600 mt-2 text-sm line-clamp-2"><strong>Prompt:</strong> {lesson.prompt}</p>
                    <p className="text-gray-500 text-xs mt-1">Word Limit: {lesson.wordLimit} words</p>
                    <p className="text-gray-400 text-xs mt-1">Created: {new Date(lesson.createdAt || lesson.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => handleViewLesson(lesson)} className="px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-700 text-sm">View</button>
                    <button type="button" onClick={() => handleDeleteLesson(lesson.id || lesson._id)} className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm">Delete</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default CourseWritingPanel;



