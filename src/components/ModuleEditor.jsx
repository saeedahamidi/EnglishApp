// components/ModuleEditor.jsx
import React, { useState } from 'react';

const ModuleEditor = ({ courseData, setCourseData, setCurrentStep }) => {
  const [selectedModule, setSelectedModule] = useState(0);

  const currentModule = courseData.modules[selectedModule];

  const addLesson = (moduleIndex, lessonType) => {
    const lessonTemplates = {
      grammar: {
        title: 'New Grammar Lesson',
        type: 'grammar',
        content: {
          theory: '',
          examples: [],
          practice: []
        }
      },
      reading: {
        title: 'New Reading Lesson',
        type: 'reading',
        content: {
          text: '',
          comprehension: [],
          vocabulary: []
        }
      },
      writing: {
        title: 'New Writing Lesson',
        type: 'writing',
        content: {
          topic: '',
          guidelines: '',
          examples: []
        }
      },
      listening: {
        title: 'New Listening Lesson',
        type: 'listening',
        content: {
          audio: null,
          transcript: '',
          questions: []
        }
      },
      speaking: {
        title: 'New Speaking Lesson',
        type: 'speaking',
        content: {
          topic: '',
          prompts: [],
          practice: []
        }
      },
      test: {
        title: 'New Test',
        type: 'test',
        content: {
          questions: [],
          timeLimit: 30,
          passingScore: 70
        }
      }
    };

    const newLesson = {
      id: Date.now(),
      ...lessonTemplates[lessonType],
      duration: 10,
      resources: [],
      exercises: []
    };

    const updatedModules = [...courseData.modules];
    updatedModules[moduleIndex].lessons.push(newLesson);
    
    setCourseData(prev => ({ ...prev, modules: updatedModules }));
  };

  const updateLesson = (moduleIndex, lessonIndex, field, value) => {
    const updatedModules = [...courseData.modules];
    updatedModules[moduleIndex].lessons[lessonIndex][field] = value;
    setCourseData(prev => ({ ...prev, modules: updatedModules }));
  };

  const LessonContentEditor = ({ lesson, onUpdate }) => {
    const renderContentEditor = () => {
      switch (lesson.type) {
        case 'grammar':
          return (
            <div className="grammar-editor">
              <h4>Grammar Rules</h4>
              <textarea
                value={lesson.content.theory}
                onChange={(e) => onUpdate('content', {
                  ...lesson.content,
                  theory: e.target.value
                })}
                placeholder="Explain the grammar rules..."
                rows="6"
              />
              
              <h5>Examples</h5>
              {lesson.content.examples.map((example, idx) => (
                <div key={idx} className="example-item">
                  <input
                    value={example}
                    onChange={(e) => {
                      const newExamples = [...lesson.content.examples];
                      newExamples[idx] = e.target.value;
                      onUpdate('content', {
                        ...lesson.content,
                        examples: newExamples
                      });
                    }}
                    placeholder="Example sentence"
                  />
                </div>
              ))}
            </div>
          );

        case 'reading':
          return (
            <div className="reading-editor">
              <h4>Reading Text</h4>
              <textarea
                value={lesson.content.text}
                onChange={(e) => onUpdate('content', {
                  ...lesson.content,
                  text: e.target.value
                })}
                placeholder="Paste reading text here..."
                rows="8"
              />
              
              <h5>Comprehension Questions</h5>
              {lesson.content.comprehension.map((question, idx) => (
                <div key={idx} className="question-item">
                  <input
                    value={question.question}
                    placeholder="Question"
                  />
                  <input
                    value={question.answer}
                    placeholder="Correct answer"
                  />
                </div>
              ))}
            </div>
          );

        // Add editors for other lesson types...

        default:
          return <div>Content editor for {lesson.type}</div>;
      }
    };

    return (
      <div className="lesson-content-editor">
        {renderContentEditor()}
      </div>
    );
  };

  if (!currentModule) {
    return (
      <div className="module-editor">
        <p>No modules added yet.</p>
        <button onClick={() => setCurrentStep(2)}>
          ← Back to Structure Builder
        </button>
      </div>
    );
  }

  return (
    <div className="module-editor">
      <div className="editor-header">
        <h2>✏️ Edit {currentModule.title}</h2>
        <div className="module-selector">
          {courseData.modules.map((module, index) => (
            <button
              key={module.id}
              onClick={() => setSelectedModule(index)}
              className={`module-tab ${selectedModule === index ? 'active' : ''}`}
            >
              {module.icon} {module.title}
            </button>
          ))}
        </div>
      </div>

      <div className="editor-content">
        {/* Module Settings */}
        <div className="module-settings">
          <input
            type="text"
            value={currentModule.title}
            onChange={(e) => {
              const updatedModules = [...courseData.modules];
              updatedModules[selectedModule].title = e.target.value;
              setCourseData(prev => ({ ...prev, modules: updatedModules }));
            }}
            className="module-title-input"
          />
          <textarea
            value={currentModule.description}
            onChange={(e) => {
              const updatedModules = [...courseData.modules];
              updatedModules[selectedModule].description = e.target.value;
              setCourseData(prev => ({ ...prev, modules: updatedModules }));
            }}
            placeholder="Module description..."
            rows="3"
          />
        </div>

        {/* Lessons List */}
        <div className="lessons-section">
          <div className="lessons-header">
            <h3>Lessons ({currentModule.lessons.length})</h3>
            <div className="lesson-actions">
              <button onClick={() => addLesson(selectedModule, currentModule.type)}>
                + Add Lesson
              </button>
            </div>
          </div>

          <div className="lessons-list">
            {currentModule.lessons.map((lesson, lessonIndex) => (
              <div key={lesson.id} className="lesson-editor">
                <div className="lesson-header">
                  <input
                    type="text"
                    value={lesson.title}
                    onChange={(e) => updateLesson(selectedModule, lessonIndex, 'title', e.target.value)}
                    className="lesson-title-input"
                  />
                  <select
                    value={lesson.duration}
                    onChange={(e) => updateLesson(selectedModule, lessonIndex, 'duration', parseInt(e.target.value))}
                  >
                    <option value={5}>5 min</option>
                    <option value={10}>10 min</option>
                    <option value={15}>15 min</option>
                    <option value={20}>20 min</option>
                    <option value={30}>30 min</option>
                  </select>
                </div>

                <LessonContentEditor
                  lesson={lesson}
                  onUpdate={(field, value) => updateLesson(selectedModule, lessonIndex, field, value)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="wizard-navigation">
        <button onClick={() => setCurrentStep(2)} className="nav-btn secondary">
          ← Back to Structure
        </button>
        <button onClick={() => setCurrentStep(4)} className="nav-btn primary">
          Next: Settings →
        </button>
      </div>
    </div>
  );
};

export default ModuleEditor;