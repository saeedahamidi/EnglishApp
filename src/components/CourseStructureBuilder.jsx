// components/CourseStructureBuilder.jsx
import React from 'react';

const CourseStructureBuilder = ({ courseData, setCourseData, setCurrentStep }) => {
  const SKILL_TYPES = {
    GRAMMAR: {
      icon: '📚',
      name: 'Grammar',
      description: 'English grammar rules and structures',
      color: 'blue'
    },
    READING: {
      icon: '📖',
      name: 'Reading',
      description: 'Reading comprehension and analysis',
      color: 'green'
    },
    WRITING: {
      icon: '✍️',
      name: 'Writing',
      description: 'Writing skills and composition',
      color: 'purple'
    },
    LISTENING: {
      icon: '🎧',
      name: 'Listening',
      description: 'Listening comprehension practice',
      color: 'orange'
    },
    SPEAKING: {
      icon: '🎤',
      name: 'Speaking',
      description: 'Speaking and pronunciation practice',
      color: 'red'
    },
    TEST: {
      icon: '📝',
      name: 'Tests & Quizzes',
      description: 'Assessments and evaluations',
      color: 'yellow'
    },
    INTRODUCTION: {
      icon: '👋',
      name: 'Course Introduction',
      description: 'Welcome and course overview',
      color: 'gray'
    }
  };

  const addModule = (skillType) => {
    const newModule = {
      id: Date.now(),
      type: skillType,
      title: SKILL_TYPES[skillType].name,
      description: SKILL_TYPES[skillType].description,
      icon: SKILL_TYPES[skillType].icon,
      color: SKILL_TYPES[skillType].color,
      lessons: [],
      objectives: []
    };

    setCourseData(prev => ({
      ...prev,
      modules: [...prev.modules, newModule]
    }));
  };

  const removeModule = (moduleId) => {
    setCourseData(prev => ({
      ...prev,
      modules: prev.modules.filter(module => module.id !== moduleId)
    }));
  };

  return (
    <div className="structure-builder">
      <div className="builder-header">
        <h2>🏗️ Build Course Structure</h2>
        <p>Add all necessary sections for a complete English course</p>
      </div>

      <div className="skills-grid">
        {Object.entries(SKILL_TYPES).map(([key, skill]) => (
          <div
            key={key}
            className={`skill-card skill-${skill.color} ${
              courseData.modules.some(m => m.type === key) ? 'added' : ''
            }`}
            onClick={() => addModule(key)}
          >
            <div className="skill-icon">{skill.icon}</div>
            <div className="skill-info">
              <h3>{skill.name}</h3>
              <p>{skill.description}</p>
            </div>
            {courseData.modules.some(m => m.type === key) && (
              <div className="skill-added">✓ Added</div>
            )}
          </div>
        ))}
      </div>

      {/* Selected Modules */}
      <div className="selected-modules">
        <h3>Selected Sections ({courseData.modules.length})</h3>
        <div className="modules-list">
          {courseData.modules.map(module => (
            <div key={module.id} className={`module-preview module-${module.color}`}>
              <div className="module-header">
                <span className="module-icon">{module.icon}</span>
                <span className="module-title">{module.title}</span>
                <button
                  onClick={() => removeModule(module.id)}
                  className="remove-module-btn"
                >
                  ×
                </button>
              </div>
              <p className="module-description">{module.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="wizard-navigation">
        <button
          onClick={() => setCurrentStep(1)}
          className="nav-btn secondary"
        >
          ← Back
        </button>
        <button
          onClick={() => setCurrentStep(3)}
          disabled={courseData.modules.length === 0}
          className="nav-btn primary"
        >
          Next: Edit Modules →
        </button>
      </div>
    </div>
  );
};

export default CourseStructureBuilder;