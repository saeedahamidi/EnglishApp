const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const router = express.Router();

// Route تست
router.get("/test", (req, res) => {
  res.json({ 
    success: true,
    message: "Upload routes are working!",
    timestamp: new Date().toISOString()
  });
});

// آپلود فایل عمومی
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, "..", "uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({ storage });

router.post("/", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded"
      });
    }

    const fileInfo = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype,
      url: `/uploads/${req.file.filename}`,
      uploadedAt: new Date().toISOString()
    };

    console.log("✅ File uploaded successfully:", fileInfo.filename);

    res.json({
      success: true,
      message: "File uploaded successfully",
      file: fileInfo
    });

  } catch (error) {
    console.error("❌ File upload error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during file upload"
    });
  }
});

module.exports = router;




