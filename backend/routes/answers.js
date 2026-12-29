
//backend/routes/answers.js
const express = require("express");
const router = express.Router();
const UserAnswers = require("../models/UserAnswers");
const Course = require("../models/Course");

// Route تست
router.get("/test", (req, res) => {
  res.json({ 
    success: true,
    message: "Answers routes are working!",
    timestamp: new Date().toISOString()
  });
});

// ذخیره پاسخ‌های کاربر - REAL DATABASE
router.post("/", async (req, res) => {
  try {
    const { userId, answers, questionType } = req.body;

    console.log("🟡 Saving user answers to database:", { 
      userId, 
      questionType, 
      answersCount: answers ? answers.length : 0 
    });

    if (!userId || !answers || !Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: "User ID and answers array are required"
      });
    }

    // تحلیل پاسخ‌ها
    const analysis = analyzeAnswers(answers, questionType);
    
    // یافتن دوره‌های پیشنهادی واقعی از دیتابیس
    const recommendedCourses = await getRecommendedCoursesFromDB(analysis);

    // ذخیره در دیتابیس
    let userAnswers = await UserAnswers.findOne({ userId });

    if (userAnswers) {
      // Update existing answers
      userAnswers.answers = answers;
      userAnswers.questionType = questionType || 'placement';
      userAnswers.analysis = analysis;
      userAnswers.updatedAt = new Date();
    } else {
      // Create new answers
      userAnswers = new UserAnswers({
        userId,
        answers,
        questionType: questionType || 'placement',
        analysis,
        submittedAt: new Date(),
        updatedAt: new Date()
      });
    }

    await userAnswers.save();
    
    console.log("✅ Answers saved to database successfully:", userAnswers._id);

    res.status(201).json({
      success: true,
      message: "Answers saved successfully",
      analysis: analysis,
      recommendedCourses: recommendedCourses,
      answerId: userAnswers._id
    });

  } catch (error) {
    console.error("❌ Save answers error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while saving answers",
      error: error.message
    });
  }
});

// دریافت پاسخ‌های کاربر از دیتابیس
router.get("/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    console.log("🟡 Fetching answers from database for user:", userId);

    const userAnswers = await UserAnswers.findOne({ userId });
    
    if (!userAnswers) {
      return res.status(404).json({
        success: false,
        message: "No answers found for this user"
      });
    }

    res.json({
      success: true,
      answers: userAnswers
    });

  } catch (error) {
    console.error("❌ Get user answers error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching user answers",
      error: error.message
    });
  }
});

// دریافت همه پاسخ‌های ذخیره شده (برای ادمین)
router.get("/", async (req, res) => {
  try {
    const allAnswers = await UserAnswers.find({})
      .populate('userId', 'name email')
      .sort({ submittedAt: -1 });

    res.json({
      success: true,
      count: allAnswers.length,
      answers: allAnswers
    });

  } catch (error) {
    console.error("❌ Get all answers error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching all answers"
    });
  }
});

// تابع تحلیل پاسخ‌ها - REAL ANALYSIS
function analyzeAnswers(answers, questionType) {
  let analysis = {
    level: "beginner",
    interests: [],
    strengths: [],
    weaknesses: [],
    learningStyle: "mixed",
    recommendedHoursPerWeek: 5,
    goal: "general"
  };

  // تحلیل بر اساس پاسخ‌های واقعی
  answers.forEach(answer => {
    // تحلیل سطح
    if (answer.includes("Beginner")) analysis.level = "beginner";
    if (answer.includes("Intermediate")) analysis.level = "intermediate";
    if (answer.includes("Advanced")) analysis.level = "advanced";
    
    // تحلیل علاقه‌مندی‌ها
    if (answer.includes("student") || answer.includes("school") || answer.includes("university")) {
      analysis.interests.push("academic");
      analysis.goal = "academic";
    }
    if (answer.includes("working") || answer.includes("career") || answer.includes("professional")) {
      analysis.interests.push("professional");
      analysis.goal = "career";
    }
    if (answer.includes("travel") || answer.includes("fun")) {
      analysis.interests.push("travel");
      analysis.goal = "conversation";
    }
    if (answer.includes("exam") || answer.includes("preparing")) {
      analysis.interests.push("exam_preparation");
      analysis.goal = "exam";
    }
    
    // تحلیل سبک یادگیری
    if (answer.includes("videos") || answer.includes("Speaking")) {
      analysis.learningStyle = "visual/audio";
    }
    if (answer.includes("quizzes") || answer.includes("Interactive")) {
      analysis.learningStyle = "interactive";
    }
    if (answer.includes("reading") || answer.includes("writing")) {
      analysis.learningStyle = "reading/writing";
    }
  });

  // حذف موارد تکراری
  analysis.interests = [...new Set(analysis.interests)];

  // تعیین ساعت مطالعه هفتگی
  if (analysis.level === "beginner") analysis.recommendedHoursPerWeek = 5;
  if (analysis.level === "intermediate") analysis.recommendedHoursPerWeek = 7;
  if (analysis.level === "advanced") analysis.recommendedHoursPerWeek = 10;

  return analysis;
}

// تابع پیشنهاد دوره‌ها از دیتابیس - REAL DATABASE
async function getRecommendedCoursesFromDB(analysis) {
  try {
    const query = {
      subject: "English"
    };

    // فیلتر بر اساس سطح
    if (analysis.level) {
      query.level = analysis.level.toLowerCase();
    }

    // فیلتر بر اساس هدف
    if (analysis.goal === "career" || analysis.interests.includes("professional")) {
      query.category = "Business";
    } else if (analysis.goal === "academic") {
      query.category = "Academic";
    } else if (analysis.goal === "exam") {
      query.category = "Exam Preparation";
    }

    console.log("🔍 Searching courses with query:", query);

    // جستجو در دیتابیس
    const courses = await Course.find(query).limit(10);

    // اگر دوره‌ای پیدا نشد، دوره‌های عمومی را برگردان
    if (courses.length === 0) {
      const generalCourses = await Course.find({ subject: "English" })
        .sort({ studentsEnrolled: -1 })
        .limit(6);
      return formatCourses(generalCourses, analysis);
    }

    return formatCourses(courses, analysis);

  } catch (error) {
    console.error("❌ Error getting recommended courses:", error);
    return [];
  }
}

// فرمت کردن دوره‌ها برای پاسخ
function formatCourses(courses, analysis) {
  return courses.map(course => {
    let matchScore = 0;
    
    // محاسبه امتیاز تطابق
    if (course.level && analysis.level && course.level.toLowerCase() === analysis.level.toLowerCase()) {
      matchScore += 40;
    }
    
    if (analysis.interests && analysis.interests.length > 0) {
      analysis.interests.forEach(interest => {
        if (course.title && course.title.toLowerCase().includes(interest.toLowerCase())) {
          matchScore += 20;
        }
        if (course.description && course.description.toLowerCase().includes(interest.toLowerCase())) {
          matchScore += 10;
        }
      });
    }
    
    if (analysis.goal === "career" && course.category === "Business") matchScore += 30;
    if (analysis.goal === "academic" && course.category === "Academic") matchScore += 30;
    if (analysis.goal === "exam" && course.category === "Exam Preparation") matchScore += 30;

    return {
      _id: course._id,
      title: course.title,
      description: course.description,
      level: course.level,
      category: course.category,
      duration: course.duration || "Self-paced",
      price: course.price || 0,
      isFree: course.price === 0 || course.isFree,
      matchScore: Math.min(100, matchScore),
      coverImage: course.coverImage,
      link: course.link,
      instructor: course.instructor
    };
  }).sort((a, b) => b.matchScore - a.matchScore);
}

module.exports = router;
// const express = require("express");
// const router = express.Router();

// // Route تست
// router.get("/test", (req, res) => {
//   res.json({ 
//     success: true,
//     message: "Answers routes are working!",
//     timestamp: new Date().toISOString()
//   });
// });

// // ذخیره پاسخ‌های کاربر
// router.post("/", async (req, res) => {
//   try {
//     const { userId, answers, questionType } = req.body;

//     console.log("🟡 Saving user answers:", { 
//       userId, 
//       questionType, 
//       answersCount: answers ? answers.length : 0 
//     });

//     if (!userId || !answers) {
//       return res.status(400).json({
//         success: false,
//         message: "User ID and answers are required"
//       });
//     }

//     // تحلیل پاسخ‌ها و پیشنهاد دوره
//     const analysis = analyzeAnswers(answers, questionType);
//     const recommendedCourses = getRecommendedCourses(analysis);

//     // ذخیره پاسخ‌ها
//     const answerRecord = {
//       answerId: "answer_" + Date.now(),
//       userId: userId,
//       answers: answers,
//       questionType: questionType,
//       analysis: analysis,
//       recommendedCourses: recommendedCourses,
//       submittedAt: new Date().toISOString()
//     };

//     console.log("✅ Answers saved successfully:", answerRecord.answerId);

//     res.status(201).json({
//       success: true,
//       message: "Answers saved successfully",
//       analysis: analysis,
//       recommendedCourses: recommendedCourses,
//       answerId: answerRecord.answerId
//     });

//   } catch (error) {
//     console.error("❌ Save answers error:", error);
//     res.status(500).json({
//       success: false,
//       message: "Server error while saving answers",
//       error: error.message
//     });
//   }
// });

// // تابع تحلیل پاسخ‌ها
// function analyzeAnswers(answers, questionType) {
//   let analysis = {
//     level: "beginner",
//     interests: [],
//     strengths: [],
//     weaknesses: [],
//     learningStyle: "visual",
//     recommendedHoursPerWeek: 5,
//     goal: "general"
//   };

//   // تحلیل ساده بر اساس پاسخ‌ها
//   if (answers && Array.isArray(answers)) {
//     answers.forEach(answer => {
//       if (answer.questionId === "level" || answer.question === "level") {
//         analysis.level = answer.answer || "beginner";
//       }
//       if (answer.questionId === "interests" || answer.question === "interests") {
//         analysis.interests = Array.isArray(answer.answer) ? answer.answer : [answer.answer];
//       }
//       if (answer.questionId === "learning_style" || answer.question === "learning_style") {
//         analysis.learningStyle = answer.answer || "visual";
//       }
//       if (answer.questionId === "goal" || answer.question === "goal") {
//         analysis.goal = answer.answer || "general";
//       }
//     });
//   }

//   return analysis;
// }

// // تابع پیشنهاد دوره‌ها بر اساس تحلیل
// function getRecommendedCourses(analysis) {
//   const allCourses = [
//     {
//       id: "1",
//       title: "Complete English Mastery - Beginner",
//       description: "Perfect for beginners starting their English journey",
//       level: "beginner",
//       category: "General English",
//       duration: "40 hours",
//       price: 99.99,
//       matchScore: 95,
//       reasons: ["Matches your beginner level", "Covers all basic skills"],
//       coverImage: "/uploads/course1.jpg"
//     },
//     {
//       id: "2", 
//       title: "Business English Professional",
//       description: "English for business communication and professional settings",
//       level: "intermediate", 
//       category: "Business English",
//       duration: "30 hours",
//       price: 149.99,
//       matchScore: 80,
//       reasons: ["Good for professional development"],
//       coverImage: "/uploads/course2.jpg"
//     },
//     {
//       id: "3",
//       title: "IELTS Preparation Course",
//       description: "Comprehensive preparation for IELTS exam",
//       level: "intermediate",
//       category: "Exam Preparation", 
//       duration: "60 hours",
//       price: 199.99,
//       matchScore: 70,
//       reasons: ["Great for academic goals"],
//       coverImage: "/uploads/course3.jpg"
//     },
//     {
//       id: "4",
//       title: "Conversational English Practice",
//       description: "Improve your speaking and listening skills",
//       level: "beginner",
//       category: "Speaking",
//       duration: "25 hours", 
//       price: 79.99,
//       matchScore: 90,
//       reasons: ["Focuses on speaking practice", "Matches your level"],
//       coverImage: "/uploads/course4.jpg"
//     }
//   ];

//   // فیلتر کردن دوره‌ها بر اساس تحلیل
//   let recommended = allCourses.filter(course => {
//     let score = 0;
    
//     // امتیاز بر اساس سطح
//     if (course.level === analysis.level) score += 40;
//     else if (Math.abs(["beginner", "intermediate", "advanced"].indexOf(course.level) - 
//                       ["beginner", "intermediate", "advanced"].indexOf(analysis.level)) === 1) score += 20;

//     // امتیاز بر اساس علاقه‌مندی‌ها
//     if (analysis.interests && analysis.interests.some(interest => 
//         course.title.toLowerCase().includes(interest.toLowerCase()) || 
//         course.description.toLowerCase().includes(interest.toLowerCase()) ||
//         course.category.toLowerCase().includes(interest.toLowerCase()))) {
//       score += 30;
//     }

//     // امتیاز بر اساس هدف
//     if (analysis.goal === "business" && course.category === "Business English") score += 20;
//     if (analysis.goal === "academic" && course.category === "Exam Preparation") score += 20;
//     if (analysis.goal === "conversation" && course.category === "Speaking") score += 20;

//     course.matchScore = score;
//     return score >= 50; // فقط دوره‌هایی با امتیاز بالای 50
//   });

//   // مرتب کردن بر اساس امتیاز
//   return recommended.sort((a, b) => b.matchScore - a.matchScore);
// }

// // دریافت پاسخ‌های کاربر
// router.get("/user/:userId", async (req, res) => {
//   try {
//     const { userId } = req.params;

//     console.log("🟡 Fetching answers for user:", userId);

//     // Mock data برای پاسخ‌های کاربر
//     const userAnswers = {
//       userId: userId,
//       answers: [
//         {
//           questionId: "level",
//           question: "What is your current English level?",
//           answer: "beginner"
//         },
//         {
//           questionId: "goal", 
//           question: "What is your main goal for learning English?",
//           answer: "career"
//         },
//         {
//           questionId: "interests",
//           question: "What areas are you most interested in?",
//           answer: ["speaking", "business"]
//         }
//       ],
//       submittedAt: new Date().toISOString()
//     };

//     res.json({
//       success: true,
//       answers: userAnswers
//     });

//   } catch (error) {
//     console.error("❌ Get user answers error:", error);
//     res.status(500).json({
//       success: false,
//       message: "Server error while fetching user answers"
//     });
//   }
// });

// module.exports = router;
