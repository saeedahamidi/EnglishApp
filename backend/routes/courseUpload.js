//backend/routes/courseUpload.js

const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const router = express.Router();

// Route تست
router.get("/test", (req, res) => {
  res.json({ 
    success: true,
    message: "Course upload routes are working!",
    timestamp: new Date().toISOString()
  });
});

// آپلود فایل برای دوره
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const courseUploadDir = path.join(__dirname, "..", "uploads", "courses");
    if (!fs.existsSync(courseUploadDir)) {
      fs.mkdirSync(courseUploadDir, { recursive: true });
    }
    cb(null, courseUploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `course-${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({ storage });

router.post("/course/:courseId", upload.single("file"), async (req, res) => {
  try {
    const { courseId } = req.params;
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded"
      });
    }

    const fileInfo = {
      courseId: courseId,
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype,
      fileType: getFileType(req.file.mimetype),
      url: `/uploads/courses/${req.file.filename}`,
      uploadedAt: new Date().toISOString()
    };

    console.log("✅ Course file uploaded successfully:", fileInfo.filename);

    res.json({
      success: true,
      message: "Course file uploaded successfully",
      file: fileInfo
    });

  } catch (error) {
    console.error("❌ Course file upload error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during course file upload"
    });
  }
});

// تابع تشخیص نوع فایل
function getFileType(mimetype) {
  if (mimetype.startsWith('video/')) return 'video';
  if (mimetype.startsWith('audio/')) return 'audio';
  if (mimetype === 'application/pdf') return 'pdf';
  if (mimetype.startsWith('image/')) return 'image';
  return 'document';
}

module.exports = router;


