const mongoose = require("mongoose");
const Course = require("../models/Course");

mongoose.connect("mongodb://127.0.0.1:27017/amitdb", {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

const courses = [
  // === FREE COURSES ===
  {
    title: "English Grammar Fundamentals",
    description: "Master essential English grammar from basic to intermediate level with interactive lessons and exercises.",
    shortDescription: "Build strong grammar foundation with free lessons",
    level: "beginner",
    category: "Grammar",
    price: 0,
    instructor: {
      _id: "instructor_grammar",
      name: "Prof. Emily White",
      email: "emily@example.com"
    },
    coverImage: "/uploads/courses/grammar-fundamentals.jpg",
    externalLink: "https://learnenglish.britishcouncil.org/grammar",
    whatYouWillLearn: [
      "Basic sentence structure",
      "Tenses and verb forms",
      "Articles and prepositions",
      "Common grammar mistakes"
    ],
    requirements: ["Basic English knowledge"],
    targetAudience: ["Beginners", "ESL students"],
    isPublished: true,
    studentsEnrolled: 2100,
    rating: 4.8,
    subject: "English",
    duration: "6 weeks",
    isFree: true,
    sections: []
  },
  {
    title: "Conversational English Practice",
    description: "Improve speaking fluency through real-life conversations and pronunciation exercises.",
    shortDescription: "Speak English confidently in daily life",
    level: "beginner",
    category: "Speaking",
    price: 0,
    instructor: {
      _id: "instructor_conversation",
      name: "Lisa Rodriguez",
      email: "lisa@example.com"
    },
    coverImage: "/uploads/courses/conversational-english.jpg",
    externalLink: "https://www.bbc.co.uk/learningenglish/english/features/pronunciation",
    whatYouWillLearn: [
      "Everyday conversation phrases",
      "Pronunciation improvement",
      "Listening comprehension",
      "Cultural context understanding"
    ],
    requirements: ["Basic vocabulary"],
    targetAudience: ["Daily conversation learners", "Travelers"],
    isPublished: true,
    studentsEnrolled: 1560,
    rating: 4.5,
    subject: "English",
    duration: "8 weeks",
    isFree: true,
    sections: []
  },
  {
    title: "English Vocabulary Builder",
    description: "Expand your vocabulary with 1000+ essential words and phrases used in daily life and professional settings.",
    shortDescription: "Master 1000+ essential words",
    level: "beginner",
    category: "Vocabulary",
    price: 0,
    instructor: {
      _id: "instructor_vocab",
      name: "David Park",
      email: "david@example.com"
    },
    coverImage: "/uploads/courses/vocabulary-builder.jpg",
    externalLink: "https://www.vocabulary.com/",
    whatYouWillLearn: [
      "High-frequency words",
      "Idioms and expressions",
      "Word families",
      "Context usage"
    ],
    requirements: ["Basic English"],
    targetAudience: ["Vocabulary learners", "Test takers"],
    isPublished: true,
    studentsEnrolled: 1890,
    rating: 4.4,
    subject: "English",
    duration: "6 weeks",
    isFree: true,
    sections: []
  },
  {
    title: "English for Travel",
    description: "Essential English phrases and vocabulary for travelers. Learn how to communicate in airports, hotels, restaurants, and emergencies.",
    shortDescription: "Travel confidently with English",
    level: "beginner",
    category: "Travel English",
    price: 0,
    instructor: {
      _id: "instructor_travel",
      name: "Travel Expert Team",
      email: "travel@example.com"
    },
    coverImage: "/uploads/courses/travel-english.jpg",
    externalLink: "https://www.talkenglish.com/speaking/travel/travel.aspx",
    whatYouWillLearn: [
      "Airport and hotel conversations",
      "Restaurant ordering",
      "Directions and transportation",
      "Emergency phrases"
    ],
    requirements: ["Basic English", "Travel plans"],
    targetAudience: ["Travelers", "Tourists", "Backpackers"],
    isPublished: true,
    studentsEnrolled: 2310,
    rating: 4.5,
    subject: "English",
    duration: "4 weeks",
    isFree: true,
    sections: []
  },
  {
    title: "Basic English Pronunciation",
    description: "Learn correct pronunciation of English sounds, stress patterns, and intonation for clear communication.",
    shortDescription: "Improve your English pronunciation",
    level: "beginner",
    category: "Pronunciation",
    price: 0,
    instructor: {
      _id: "instructor_pronunciation",
      name: "Sarah Thompson",
      email: "sarah@example.com"
    },
    coverImage: "/uploads/courses/pronunciation.jpg",
    externalLink: "https://www.englishclub.com/pronunciation/",
    whatYouWillLearn: [
      "Vowel and consonant sounds",
      "Word stress patterns",
      "Sentence intonation",
      "Common pronunciation mistakes"
    ],
    requirements: ["Basic speaking ability"],
    targetAudience: ["Non-native speakers", "Beginners"],
    isPublished: true,
    studentsEnrolled: 1340,
    rating: 4.6,
    subject: "English",
    duration: "8 weeks",
    isFree: true,
    sections: []
  },
  // === PAID COURSES ===
  {
    title: "IELTS Speaking Mastery",
    description: "Comprehensive preparation for the IELTS Speaking section with mock tests, feedback, and exam strategies.",
    shortDescription: "Master IELTS Speaking with expert guidance",
    level: "intermediate",
    category: "Exam Preparation",
    price: 49.99,
    instructor: {
      _id: "instructor_ielts",
      name: "Dr. Sarah Johnson",
      email: "sarah@example.com"
    },
    coverImage: "/uploads/courses/ielts-speaking.jpg",
    externalLink: "https://ieltsliz.com/ielts-speaking/",
    whatYouWillLearn: [
      "Master IELTS speaking techniques",
      "Improve pronunciation and fluency",
      "Learn exam strategies",
      "Handle difficult questions confidently"
    ],
    requirements: ["Intermediate English level", "Basic understanding of IELTS"],
    targetAudience: ["IELTS candidates", "Students preparing for English exams"],
    isPublished: true,
    studentsEnrolled: 1250,
    rating: 4.7,
    subject: "English",
    duration: "8 weeks",
    isFree: false,
    sections: []
  },
  {
    title: "Business English for Professionals",
    description: "Develop professional communication skills for the workplace including emails, meetings, presentations, and negotiations.",
    shortDescription: "Excel in professional English communication",
    level: "advanced",
    category: "Business English",
    price: 59.99,
    instructor: {
      _id: "instructor_business",
      name: "Michael Chen",
      email: "michael@example.com"
    },
    coverImage: "/uploads/courses/business-english.jpg",
    externalLink: "https://www.cambridgeenglish.org/learning-english/business-english/",
    whatYouWillLearn: [
      "Professional email writing",
      "Meeting participation skills",
      "Presentation techniques",
      "Negotiation vocabulary"
    ],
    requirements: ["Upper-intermediate English", "Basic business knowledge"],
    targetAudience: ["Professionals", "Business students", "Corporate employees"],
    isPublished: true,
    studentsEnrolled: 890,
    rating: 4.6,
    subject: "English",
    duration: "10 weeks",
    isFree: false,
    sections: []
  },
  {
    title: "TOEFL Preparation Course",
    description: "Complete preparation for TOEFL iBT with practice tests, reading strategies, listening skills, and writing tasks.",
    shortDescription: "Ace your TOEFL exam",
    level: "intermediate",
    category: "Exam Preparation",
    price: 54.99,
    instructor: {
      _id: "instructor_toefl",
      name: "Dr. Robert Kim",
      email: "robert@example.com"
    },
    coverImage: "/uploads/courses/toefl-prep.jpg",
    externalLink: "https://www.ets.org/toefl/test-takers/ibt/prepare.html",
    whatYouWillLearn: [
      "TOEFL test structure",
      "Reading comprehension strategies",
      "Academic listening skills",
      "Integrated writing tasks"
    ],
    requirements: ["Intermediate English", "Academic vocabulary"],
    targetAudience: ["TOEFL test takers", "University applicants"],
    isPublished: true,
    studentsEnrolled: 980,
    rating: 4.7,
    subject: "English",
    duration: "12 weeks",
    isFree: false,
    sections: []
  },
  {
    title: "Academic Writing Masterclass",
    description: "Learn to write academic papers, essays, and reports effectively with proper structure, citation, and argument development.",
    shortDescription: "Excel in academic writing",
    level: "advanced",
    category: "Writing",
    price: 64.99,
    instructor: {
      _id: "instructor_academic",
      name: "Dr. James Wilson",
      email: "james@example.com"
    },
    coverImage: "/uploads/courses/academic-writing.jpg",
    externalLink: "https://owl.purdue.edu/owl/general_writing/academic_writing/index.html",
    whatYouWillLearn: [
      "Essay structure and organization",
      "Research paper writing",
      "Citation and referencing",
      "Argument development"
    ],
    requirements: ["Advanced English", "Academic background"],
    targetAudience: ["University students", "Researchers", "Academic writers"],
    isPublished: true,
    studentsEnrolled: 720,
    rating: 4.9,
    subject: "English",
    duration: "14 weeks",
    isFree: false,
    sections: []
  },
  {
    title: "Medical English for Healthcare",
    description: "Specialized English for medical professionals and students. Learn medical terminology, patient communication, and report writing.",
    shortDescription: "Communicate effectively in medical settings",
    level: "advanced",
    category: "Professional English",
    price: 69.99,
    instructor: {
      _id: "instructor_medical",
      name: "Dr. Maria Gonzalez",
      email: "maria@example.com"
    },
    coverImage: "/uploads/courses/medical-english.jpg",
    externalLink: "https://www.cambridgeenglish.org/learning-english/industries/healthcare/",
    whatYouWillLearn: [
      "Medical terminology",
      "Patient communication",
      "Medical report writing",
      "Professional presentations"
    ],
    requirements: ["Medical background", "Advanced English"],
    targetAudience: ["Doctors", "Nurses", "Medical students"],
    isPublished: true,
    studentsEnrolled: 540,
    rating: 4.8,
    subject: "English",
    duration: "10 weeks",
    isFree: false,
    sections: []
  },
  {
    title: "English Through Movies",
    description: "Learn English naturally by watching and analyzing movies. Improve listening comprehension and learn casual conversation patterns.",
    shortDescription: "Learn English with entertainment",
    level: "intermediate",
    category: "Entertainment",
    price: 29.99,
    instructor: {
      _id: "instructor_movies",
      name: "Alex Turner",
      email: "alex@example.com"
    },
    coverImage: "/uploads/courses/english-movies.jpg",
    externalLink: "https://www.fluentu.com/blog/english/learn-english-movies/",
    whatYouWillLearn: [
      "Casual conversation patterns",
      "Slang and idioms",
      "Cultural references",
      "Listening comprehension"
    ],
    requirements: ["Intermediate listening", "Interest in movies"],
    targetAudience: ["Movie lovers", "Casual learners", "Culture enthusiasts"],
    isPublished: true,
    studentsEnrolled: 1670,
    rating: 4.7,
    subject: "English",
    duration: "8 weeks",
    isFree: false,
    sections: []
  },
  {
    title: "Legal English for Lawyers",
    description: "Specialized English for legal professionals and law students. Master legal terminology, contract language, and courtroom communication.",
    shortDescription: "Master legal terminology and communication",
    level: "advanced",
    category: "Professional English",
    price: 74.99,
    instructor: {
      _id: "instructor_legal",
      name: "Atty. John Smith",
      email: "john@example.com"
    },
    coverImage: "/uploads/courses/legal-english.jpg",
    externalLink: "https://www.cambridgeenglish.org/learning-english/industries/law/",
    whatYouWillLearn: [
      "Legal terminology",
      "Contract language",
      "Courtroom communication",
      "Legal writing"
    ],
    requirements: ["Legal background", "Advanced English"],
    targetAudience: ["Lawyers", "Law students", "Legal professionals"],
    isPublished: true,
    studentsEnrolled: 420,
    rating: 4.9,
    subject: "English",
    duration: "12 weeks",
    isFree: false,
    sections: []
  }
];

// First, delete existing courses to avoid duplicates
Course.deleteMany({})
  .then(() => {
    console.log("✅ Cleared existing courses");
    return Course.insertMany(courses);
  })
  .then(() => {
    console.log(`✅ ${courses.length} courses seeded successfully`);
    console.log("📊 Course breakdown:");
    console.log(`   Free courses: ${courses.filter(c => c.isFree).length}`);
    console.log(`   Paid courses: ${courses.filter(c => !c.isFree).length}`);
    
    // Display all courses
    return Course.find({});
  })
  .then(allCourses => {
    console.log("\n📋 All seeded courses:");
    allCourses.forEach((course, index) => {
      console.log(`${index + 1}. ${course.title} - ${course.category} - $${course.price} - Free: ${course.isFree}`);
    });
    
    mongoose.disconnect();
    console.log("\n✅ Seeding completed successfully!");
    process.exit(0);
  })
  .catch((err) => {
    console.error("❌ Error seeding courses:", err);
    mongoose.disconnect();
    process.exit(1);
  });

// const mongoose = require("mongoose");
// const Course = require("../models/Course");

// mongoose.connect("mongodb://127.0.0.1:27017/amitdb");

// const courses = [
//   {
//     title: "IELTS Speaking Mastery",
//     description: "Preparation for the IELTS Speaking section",
//     level: "Intermediate",
//     target: "Exam",
//     contentType: "Speaking",
//     subject: "English",
//     link: "https://ieltsliz.com/ielts-speaking/"
//   },
//   {
//     title: "English Grammar and Style – edX",
//     description: "A course from the University of Queensland to improve grammar and writing",
//     level: "Intermediate",
//     target: "School",
//     contentType: "Writing",
//     subject: "English",
//     link: "https://www.edx.org/course/english-grammar-and-style"
//   },
//   {
//     title: "BBC Learning English – Workplace",
//     description: "Improve workplace English with BBC resources",
//     level: "Advanced",
//     target: "Work",
//     contentType: "Speaking",
//     subject: "English",
//     link: "https://www.bbc.co.uk/learningenglish"
//   },
//   {
//     title: "Duolingo English Basics",
//     description: "Interactive and fun lessons for beginners",
//     level: "Beginner",
//     target: "Fun",
//     contentType: "Reading",
//     subject: "English",
//     link: "https://www.duolingo.com"
//   },
//   {
//     title: "British Council – Live Online Classes",
//     description: "Live classes with professional instructors for learning English at any level",
//     level: "Advanced",
//     target: "Exam",
//     contentType: "Speaking",
//     subject: "English",
//     link: "https://learnenglish.britishcouncil.org/online-courses/live-online-classes"
//   },
//   {
//     title: "Smart English for Professionals – Great Learning",
//     description: "Professional English training for the workplace with certification",
//     level: "Intermediate",
//     target: "Work",
//     contentType: "Writing",
//     subject: "English",
//     link: "https://www.mygreatlearning.com/english/free-courses"
//   },
//   {
//     title: "English for Business and Career – edX",
//     description: "Specialized courses from top universities to improve business and communication skills",
//     level: "Advanced",
//     target: "Work",
//     contentType: "Writing",
//     subject: "English",
//     link: "https://www.edx.org/learn/english"
//   },
//   {
//     title: "Exploring English: Language and Culture – FutureLearn",
//     description: "Discover British culture and build basic English language skills",
//     level: "Beginner",
//     target: "Fun",
//     contentType: "Reading",
//     subject: "English",
//     link: "https://www.futurelearn.com/courses/exploring-english-language-and-culture"
//   },
//   {
//     title: "English for Beginners – Alison",
//     description: "Learn basic vocabulary, phrases, and grammar for beginners",
//     level: "Beginner",
//     target: "School",
//     contentType: "Writing",
//     subject: "English",
//     link: "https://alison.com/course/english-for-beginners-vocabulary-phrases-and-grammar"
//   },
//   {
//     title: "English for Beginners: Learn in 30 Days – Coursera",
//     description: "A fast-track course to learn English speaking and listening in 30 days",
//     level: "Beginner",
//     target: "Fun",
//     contentType: "Speaking",
//     subject: "English",
//     link: "https://www.coursera.org/learn/english-for-beginners"
//   }
// ];
// Course.insertMany(courses, { ordered: false })
//   .then(() => {
//     console.log("✅ All courses attempted to insert");
//     mongoose.disconnect();
//   })
//   .catch((err) => {
//     console.error("❌ Error inserting courses:", err);
//   });

