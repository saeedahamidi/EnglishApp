// src/pages/CertificatePage.jsx
import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useParams } from 'react-router-dom';

const CertificatePage = () => {
  const { isDark } = useTheme();
  const { certificateId } = useParams();
  
  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock certificate data - replace with API call
    const mockCertificate = {
      _id: certificateId,
      certificateId: `CERT-${certificateId}`,
      studentName: 'John Doe',
      courseTitle: 'English Grammar Mastery',
      issueDate: new Date('2024-01-15'),
      expiryDate: new Date('2026-01-15'),
      instructor: 'Sarah Johnson',
      grades: {
        overall: 85,
        attendance: 90,
        assignments: 88,
        tests: 82
      },
      verificationUrl: `https://english-learning-platform.com/verify/${certificateId}`,
      qrCode: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=' + certificateId
    };
    
    setTimeout(() => {
      setCertificate(mockCertificate);
      setLoading(false);
    }, 1000);
  }, [certificateId]);

  const downloadCertificate = () => {
    alert('Certificate download functionality will be implemented here');
    // In a real app, this would generate and download a PDF certificate
  };

  const shareCertificate = () => {
    if (navigator.share) {
      navigator.share({
        title: 'My English Learning Certificate',
        text: `I completed ${certificate.courseTitle} with ${certificate.grades.overall}% grade!`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Certificate link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 ${isDark ? 'dark' : ''}`}>
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading certificate...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!certificate) {
    return (
      <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 ${isDark ? 'dark' : ''}`}>
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center">
            <div className="text-6xl mb-4">❌</div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Certificate Not Found</h1>
            <p className="text-gray-600 dark:text-gray-400">The requested certificate could not be found.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 ${isDark ? 'dark' : ''}`}>
      <div className="max-w-4xl mx-auto px-4 py-8">
        
        {/* Certificate Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            📜 Certificate of Completion
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Verify and share your achievement
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Certificate Preview */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl border-2 border-gold p-8">
              {/* Certificate Design */}
              <div className="text-center border-4 border-blue-600 dark:border-blue-400 rounded-lg p-8 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
                
                {/* Certificate Header */}
                <div className="mb-8">
                  <div className="text-4xl mb-2">🎓</div>
                  <h2 className="text-2xl font-bold text-blue-900 dark:text-blue-100 mb-2">
                    English Learning Platform
                  </h2>
                  <p className="text-blue-700 dark:text-blue-300">Certificate of Completion</p>
                </div>

                {/* Certificate Body */}
                <div className="my-8">
                  <p className="text-gray-600 dark:text-gray-400 mb-2">This certifies that</p>
                  <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
                    {certificate.studentName}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    has successfully completed the course
                  </p>
                  <h4 className="text-xl font-semibold text-blue-800 dark:text-blue-200 mb-2">
                    {certificate.courseTitle}
                  </h4>
                  <p className="text-gray-600 dark:text-gray-400">
                    with an overall grade of <span className="font-bold text-green-600 dark:text-green-400">{certificate.grades.overall}%</span>
                  </p>
                </div>

                {/* Certificate Footer */}
                <div className="grid grid-cols-2 gap-4 mt-8 pt-6 border-t border-gray-300 dark:border-gray-600">
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {certificate.instructor}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Instructor</p>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {certificate.issueDate.toLocaleDateString()}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Date Issued</p>
                  </div>
                </div>

                {/* Certificate ID */}
                <div className="mt-6 text-sm text-gray-500 dark:text-gray-400">
                  Certificate ID: {certificate.certificateId}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4 mt-6">
              <button
                onClick={downloadCertificate}
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold flex items-center justify-center space-x-2"
              >
                <span>📥</span>
                <span>Download PDF</span>
              </button>
              <button
                onClick={shareCertificate}
                className="flex-1 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors font-semibold flex items-center justify-center space-x-2"
              >
                <span>📤</span>
                <span>Share</span>
              </button>
            </div>
          </div>

          {/* Certificate Details & Verification */}
          <div className="space-y-6">
            
            {/* Verification Panel */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                🔍 Verification
              </h3>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Status:</span>
                  <span className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-2 py-1 rounded text-sm font-medium">
                    ✅ Verified
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Issue Date:</span>
                  <span className="text-gray-900 dark:text-white">{certificate.issueDate.toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Expiry Date:</span>
                  <span className="text-gray-900 dark:text-white">{certificate.expiryDate.toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Certificate ID:</span>
                  <span className="text-gray-900 dark:text-white font-mono text-sm">{certificate.certificateId}</span>
                </div>
              </div>

              {/* QR Code */}
              <div className="mt-4 text-center">
                <img 
                  src={certificate.qrCode} 
                  alt="QR Code" 
                  className="mx-auto w-32 h-32 border border-gray-300 dark:border-gray-600 rounded-lg"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  Scan to verify certificate
                </p>
              </div>
            </div>

            {/* Grade Breakdown */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                📊 Grade Breakdown
              </h3>
              
              <div className="space-y-3">
                {Object.entries(certificate.grades).map(([key, value]) => (
                  <div key={key} className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-400 capitalize">
                      {key}:
                    </span>
                    <div className="flex items-center space-x-2">
                      <div className="w-20 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div 
                          className="bg-green-500 h-2 rounded-full"
                          style={{ width: `${value}%` }}
                        ></div>
                      </div>
                      <span className="text-gray-900 dark:text-white font-medium w-8">
                        {value}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
                <div className="flex justify-between font-semibold">
                  <span className="text-gray-900 dark:text-white">Overall Grade:</span>
                  <span className="text-blue-600 dark:text-blue-400">
                    {certificate.grades.overall}%
                  </span>
                </div>
              </div>
            </div>

            {/* Share Options */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                🌐 Share Achievement
              </h3>
              
              <div className="grid grid-cols-2 gap-3">
                <button className="p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2">
                  <span>📘</span>
                  <span className="text-sm">Facebook</span>
                </button>
                <button className="p-3 bg-blue-400 text-white rounded-lg hover:bg-blue-500 transition-colors flex items-center justify-center space-x-2">
                  <span>🐦</span>
                  <span className="text-sm">Twitter</span>
                </button>
                <button className="p-3 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition-colors flex items-center justify-center space-x-2">
                  <span>💼</span>
                  <span className="text-sm">LinkedIn</span>
                </button>
                <button className="p-3 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition-colors flex items-center justify-center space-x-2">
                  <span>📷</span>
                  <span className="text-sm">Instagram</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertificatePage;