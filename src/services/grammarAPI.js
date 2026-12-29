// src/services/grammarAPI.js

// Remove /api from BASE_URL - only protocol and host
const BASE_URL = process.env.REACT_APP_API_URL || 'https://englishapp-bf4s.onrender.com';

// Submit writing with LanguageTool API
export const submitWritingWithLanguageTool = async (courseId, exerciseId, submission) => {
    try {
        const token = localStorage.getItem('token');
        
        const url = `${BASE_URL}/api/courses/writing/submit-real`;
        console.log('Submitting to URL:', url);
        
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ courseId, exerciseId, submission })
        });
        
        const data = await response.json();
        
        if (!data.success) {
            throw new Error(data.message || 'Submission failed');
        }
        
        return {
            success: true,
            score: data.score,
            wordCount: data.wordCount,
            targetWordCount: data.targetWordCount,
            sentenceCount: data.sentenceCount,
            strengths: data.strengths || [],
            improvements: data.improvements || [],
            suggestions: data.suggestions || [],
            grammarErrors: data.grammarErrors || [],
            spellingErrors: data.spellingErrors || [],
            attemptNumber: data.attemptNumber,
            bestScore: data.bestScore
        };
        
    } catch (error) {
        console.error('LanguageTool error:', error);
        return { success: false, error: error.message };
    }
};

// Get writing progress for a student
export const getWritingProgress = async (courseId, exerciseId) => {
    try {
        const token = localStorage.getItem('token');
        
        const url = `${BASE_URL}/api/courses/writing/progress/${courseId}/${exerciseId}`;
        console.log('Fetching progress from URL:', url);
        
        const response = await fetch(url, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        // If 404, no progress yet - that's fine
        if (response.status === 404) {
            console.log('No progress found for this exercise yet');
            return { success: true, progress: null };
        }
        
        const data = await response.json();
        return { success: true, progress: data.progress };
    } catch (error) {
        console.error('Progress error:', error);
        return { success: true, progress: null };
    }
};

// Submit writing with GPT API (optional)
export const submitWritingWithGPT = async (courseId, exerciseId, submission) => {
    try {
        const token = localStorage.getItem('token');
        
        const response = await fetch(`${BASE_URL}/api/courses/writing/submit-with-gpt`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ courseId, exerciseId, submission })
        });
        
        const data = await response.json();
        
        if (!data.success) {
            throw new Error(data.message || 'Submission failed');
        }
        
        return {
            success: true,
            score: data.score,
            wordCount: data.wordCount,
            targetWordCount: data.targetWordCount,
            sentenceCount: data.sentenceCount,
            strengths: data.strengths || [],
            improvements: data.improvements || [],
            suggestions: data.suggestions || [],
            grammarErrors: data.grammarErrors || [],
            spellingErrors: data.spellingErrors || [],
            attemptNumber: data.attemptNumber,
            bestScore: data.bestScore
        };
        
    } catch (error) {
        console.error('GPT error:', error);
        return { success: false, error: error.message };
    }
};




