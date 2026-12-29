

// components/CourseCreationWizard.jsx
import React, { useState } from 'react';
import CourseBasicInfo from './CourseBasicInfo';
import CourseStructureBuilder from './CourseStructureBuilder';
import ModuleEditor from './ModuleEditor';
import CourseSettings from './CourseSettings';
import PreviewCourse from './PreviewCourse';

const CourseCreationWizard = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [courseData, setCourseData] = useState({
    // Step 1: Basic Information
    basicInfo: {
      title: '',
      description: '',
      thumbnail: null,
      level: 'B1',
      target: [],
      contentType: [],
      totalHours: 0,
      language: 'english'
    },
    
    // Step 2: Course Structure
    modules: [],
    
    // Step 3: Settings
    settings: {
      isFree: true,
      price: 0,
      isPublished: false,
      requiresApproval: false,
      darkMode: false,
      notifications: true
    }
  });

  const steps = [
    { number: 1, title: 'Basic Information', component: CourseBasicInfo },
    { number: 2, title: 'Course Structure', component: CourseStructureBuilder },
    { number: 3, title: 'Module Editor', component: ModuleEditor },
    { number: 4, title: 'Settings', component: CourseSettings },
    { number: 5, title: 'Preview', component: PreviewCourse }
  ];

  const CurrentComponent = steps[currentStep - 1].component;

  return (
    <div className="course-wizard">
      {/* Progress Header */}
      <div className="wizard-header">
        <h1>🎓 Create English Course</h1>
        <div className="progress-steps">
          {steps.map(step => (
            <div
              key={step.number}
              className={`step ${currentStep >= step.number ? 'active' : ''}`}
              onClick={() => currentStep > step.number && setCurrentStep(step.number)}
            >
              <div className="step-number">{step.number}</div>
              <div className="step-title">{step.title}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Current Step Content */}
      <div className="wizard-content">
        <CurrentComponent
          courseData={courseData}
          setCourseData={setCourseData}
          currentStep={currentStep}
          setCurrentStep={setCurrentStep}
        />
      </div>
    </div>
  );
};

export default CourseCreationWizard;