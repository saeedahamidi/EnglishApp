const express = require('express');
const router = express.Router();
const Certificate = require('../models/Certificate');
const Course = require('../models/Course');
const User = require('../models/User');

// Get user certificates
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const certificates = await Certificate.find({ user: userId })
      .populate('course', 'title description coverImage instructor duration')
      .sort({ issueDate: -1 });

    res.json({
      success: true,
      certificates
    });

  } catch (error) {
    console.error('❌ Get certificates error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching certificates'
    });
  }
});

// Generate certificate
router.post('/generate', async (req, res) => {
  try {
    const { userId, courseId } = req.body;

    // Check if user completed the course
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    const learner = course.learners.find(l => l.user.toString() === userId);
    if (!learner || !learner.completed) {
      return res.status(400).json({
        success: false,
        message: 'Course not completed yet'
      });
    }

    // Check if certificate already exists
    const existingCertificate = await Certificate.findOne({
      user: userId,
      course: courseId
    });

    if (existingCertificate) {
      return res.json({
        success: true,
        message: 'Certificate already exists',
        certificate: existingCertificate
      });
    }

    // Calculate grades (in a real app, this would be based on actual performance)
    const grades = {
      overall: Math.floor(Math.random() * 20) + 80, // 80-100
      attendance: Math.floor(Math.random() * 20) + 80,
      assignments: Math.floor(Math.random() * 20) + 80,
      tests: Math.floor(Math.random() * 20) + 80
    };

    // Create certificate
    const certificate = new Certificate({
      user: userId,
      course: courseId,
      grades,
      expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1 year from now
    });

    await certificate.save();

    res.json({
      success: true,
      message: 'Certificate generated successfully',
      certificate
    });

  } catch (error) {
    console.error('❌ Generate certificate error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating certificate'
    });
  }
});

// Verify certificate
router.get('/verify/:certificateId', async (req, res) => {
  try {
    const { certificateId } = req.params;

    const certificate = await Certificate.findOne({ certificateId })
      .populate('user', 'name email')
      .populate('course', 'title description instructor');

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found'
      });
    }

    const isValid = certificate.isValid();

    res.json({
      success: true,
      certificate,
      isValid,
      verificationDate: new Date()
    });

  } catch (error) {
    console.error('❌ Verify certificate error:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying certificate'
    });
  }
});

// Download certificate PDF
router.get('/download/:certificateId', async (req, res) => {
  try {
    const { certificateId } = req.params;

    const certificate = await Certificate.findOne({ certificateId })
      .populate('user', 'name')
      .populate('course', 'title instructor');

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found'
      });
    }

    // In a real app, you would generate a PDF here
    // For now, return certificate data
    res.json({
      success: true,
      certificate: {
        id: certificate.certificateId,
        studentName: certificate.user.name,
        courseName: certificate.course.title,
        issueDate: certificate.issueDate,
        grades: certificate.grades,
        instructor: certificate.course.instructor.name,
        verificationUrl: certificate.verificationUrl
      }
    });

  } catch (error) {
    console.error('❌ Download certificate error:', error);
    res.status(500).json({
      success: false,
      message: 'Error downloading certificate'
    });
  }
});

module.exports = router;