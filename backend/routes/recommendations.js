
//backend/routes/recommendations.js
const express = require("express");
const router = express.Router();
const UserAnswers = require("../models/UserAnswers");
const Course = require("../models/Course");

router.get("/recommend/:userId", async (req, res) => {
  const { userId } = req.params;

  try {
    const userAnswers = await UserAnswers.findOne({ userId });

    if (!userAnswers || !userAnswers.answers.length) {
      return res.status(404).json({ message: "No answers found for this user" });
    }

    // ✅ نرمال‌سازی پاسخ‌ها
    const answerMap = {
      "I'm a student": "School",
      "I'm working professionally": "Work",
      "I'm preparing for exams": "Exam",
      "I'm learning for travel or fun": "Fun",
      "Beginner": "Beginner",
      "Intermediate": "Intermediate",
      "Advanced": "Advanced",
      "For school or university": "School",
      "For career advancement": "Work",
      "For travel or relocation": "Fun",
      "Just for fun": "Fun",
      "Short videos": "Speaking",
      "Interactive quizzes": "Reading",
      "Reading and writing exercises": "Writing",
      "Speaking practice": "Speaking"
    };

    const normalizedAnswers = userAnswers.answers.map(ans => answerMap[ans] || ans);

    // ✅ اجرای کوئری با پاسخ‌های نرمال‌شده
    const recommendedCourses = await Course.find({
      subject: "English",
      $or: [
        { level: { $in: normalizedAnswers } },
        { target: { $in: normalizedAnswers } },
        { contentType: { $in: normalizedAnswers } }
      ]
    });

    // اگر هیچ کورسی پیدا نشد، همه کورس‌ها را نمایش بده
    if (!recommendedCourses.length) {
      const allCourses = await Course.find({ subject: "English" });
      return res.status(200).json(allCourses);
    }

    res.status(200).json(recommendedCourses);
  } catch (err) {
    console.error("Error fetching courses:", err);
    res.status(500).json({ message: "Server Error" });
  }
});

module.exports = router;