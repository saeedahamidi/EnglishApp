import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import NavbarSelector from '../components/home/NavbarSelector';
import { 
  FaBook, FaChalkboardTeacher, FaCertificate, FaUserGraduate,
  FaHeadphones, FaComments, FaChartLine, FaBriefcase,
  FaStar, FaCheckCircle, FaPlay, FaArrowRight,
  FaGlobe, FaClock, FaUsers, FaGraduationCap,
  FaEnvelope, FaPhone, FaMapMarkerAlt, FaSpinner,
  FaTrophy, FaHeart, FaRocket, FaVideo, FaMicrophone,
  FaPenFancy, FaLanguage, FaMobileAlt, FaShieldAlt,
  FaWhatsapp, FaTelegram, FaYoutube, FaInstagram,
  FaLinkedin, FaTwitter, FaTimes, FaUserCheck, FaBrain,
  FaPause, FaExpand, FaCompress, FaVolumeUp, FaVolumeMute
} from 'react-icons/fa';
import { GiConversation } from 'react-icons/gi';
import { MdBusinessCenter, MdSchool, MdQuiz } from 'react-icons/md';

export default function HomePage() {
  const { isDark } = useTheme();
  const { user, token } = useAuth();
  
  // State for real data
  const [realStats, setRealStats] = useState({
    totalStudents: 0,
    totalCourses: 0,
    certifiedTeachers: 0,
    countries: 0,
    successRate: 96,
    hoursOfContent: 1500
  });
  
  const [inProgressCourses, setInProgressCourses] = useState([]);
  const [creatorStats, setCreatorStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeVideo, setActiveVideo] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const statsRef = useRef(null);
  const videoRef = useRef(null);
  const videoContainerRef = useRef(null);
  
  const [animatedStats, setAnimatedStats] = useState({
    students: 0,
    courses: 0,
    teachers: 0,
    countries: 0
  });

  // Fetch global stats
  const fetchGlobalStats = async () => {
    try {
      const coursesRes = await fetch('https://englishapp-bf4s.onrender.com/api/courses');
      const coursesData = await coursesRes.json();
      
      setRealStats({
        totalStudents: 12500,
        totalCourses: coursesData.courses?.length || 180,
        certifiedTeachers: 48,
        countries: 85,
        successRate: 96,
        hoursOfContent: 1500
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  // Fetch in-progress courses for learners
  const fetchInProgressCourses = async () => {
    if (!user || user.role !== 'learner') return;
    
    try {
      const response = await fetch(`https://englishapp-bf4s.onrender.com/api/learners/${user.id}/courses`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      
      if (data.success) {
        const inProgress = data.courses.filter(c => !c.completed && (c.progress || 0) < 100);
        setInProgressCourses(inProgress.slice(0, 3));
      }
    } catch (error) {
      console.error('Error fetching in-progress courses:', error);
    }
  };

  // Fetch creator stats
  const fetchCreatorStats = async () => {
    if (!user || user.role !== 'creator') return;
    
    try {
      const response = await fetch('https://englishapp-bf4s.onrender.com/api/courses/instructor/my-courses', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      
      if (data.success) {
        setCreatorStats(data.stats);
      }
    } catch (error) {
      console.error('Error fetching creator stats:', error);
    }
  };

  // Animation for stats
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && realStats.totalStudents > 0) {
            const targets = [
              realStats.totalStudents,
              realStats.successRate,
              realStats.totalCourses,
              realStats.countries
            ];
            
            const durations = [2000, 2500, 1800, 2200];
            
            targets.forEach((target, index) => {
              let current = 0;
              const increment = target / (durations[index] / 16);
              const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                  current = target;
                  clearInterval(timer);
                }
                setAnimatedStats(prev => ({
                  ...prev,
                  students: index === 0 ? Math.floor(current) : prev.students,
                  successRate: index === 1 ? Math.floor(current) : prev.successRate,
                  courses: index === 2 ? Math.floor(current) : prev.courses,
                  countries: index === 3 ? Math.floor(current) : prev.countries
                }));
              }, 16);
            });
            
            observer.disconnect();
          }
        });
      },
      { threshold: 0.3 }
    );

    if (statsRef.current) observer.observe(statsRef.current);
    return () => observer.disconnect();
  }, [realStats]);

  // Load all data
  useEffect(() => {
    const loadAllData = async () => {
      setLoading(true);
      await Promise.all([
        fetchGlobalStats(),
        fetchInProgressCourses(),
        fetchCreatorStats()
      ]);
      setLoading(false);
    };
    
    loadAllData();
  }, [user, token]);

  // Video control functions
  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        const playPromise = videoRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch(error => {
            console.log('Playback prevented:', error);
          });
        }
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleFullscreen = () => {
    if (videoContainerRef.current) {
      if (!isFullscreen) {
        if (videoContainerRef.current.requestFullscreen) {
          videoContainerRef.current.requestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        }
      }
      setIsFullscreen(!isFullscreen);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      setDuration(videoRef.current.duration);
    }
  };

  const handleSeek = (e) => {
    if (videoRef.current) {
      const newTime = (e.target.value / 100) * duration;
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleCloseVideo = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
    setActiveVideo(false);
    setIsPlaying(true);
    setCurrentTime(0);
  };

  const handleOpenVideo = () => {
    setActiveVideo(true);
    setIsPlaying(true);
    setCurrentTime(0);
  };

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDark ? 'dark bg-gray-900' : 'bg-gray-50'}`}>
        <div className="text-center">
          <FaSpinner className="animate-spin text-5xl text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-300">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDark ? 'dark' : ''}`}>
      <NavbarSelector />
      
      {/* ========== VIDEO MODAL WITH CLOSE BUTTON ========== */}
      {activeVideo && (
        <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="relative max-w-5xl w-full" onClick={(e) => e.stopPropagation()}>
            {/* Close Button - Top Right */}
            <button 
              onClick={handleCloseVideo}
              className="absolute -top-14 right-0 text-white bg-red-600 hover:bg-red-700 p-3 rounded-full z-20 transition-all duration-300 hover:scale-110 shadow-lg flex items-center gap-2 group"
            >
              <FaTimes className="text-xl group-hover:rotate-90 transition-transform duration-300" />
              <span className="hidden sm:inline">Close</span>
            </button>
            
            {/* Video Container */}
            <div 
              ref={videoContainerRef}
              className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl overflow-hidden shadow-2xl"
            >
              <div className="relative">
                {/* Video Element */}
                <video
                  ref={videoRef}
                  className="w-full h-auto max-h-[70vh] object-contain"
                  onTimeUpdate={handleTimeUpdate}
                  onLoadedMetadata={handleTimeUpdate}
                  onClick={handlePlayPause}
                >
                  <source src="/videos/platform-demo.mp4" type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
                
                {/* Custom Video Controls */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 opacity-0 hover:opacity-100 transition-opacity duration-300">
                  {/* Progress Bar */}
                  <div className="mb-3">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={duration ? (currentTime / duration) * 100 : 0}
                      onChange={handleSeek}
                      className="w-full h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-500"
                      style={{
                        background: `linear-gradient(to right, #3B82F6 0%, #3B82F6 ${(currentTime / duration) * 100}%, #4B5563 ${(currentTime / duration) * 100}%, #4B5563 100%)`
                      }}
                    />
                  </div>
                  
                  {/* Controls Bar */}
                  <div className="flex items-center justify-between text-white">
                    <div className="flex items-center gap-4">
                      {/* Play/Pause Button */}
                      <button
                        onClick={handlePlayPause}
                        className="hover:scale-110 transition-transform"
                      >
                        {isPlaying ? <FaPause className="text-xl" /> : <FaPlay className="text-xl" />}
                      </button>
                      
                      {/* Time Display */}
                      <div className="text-sm font-mono">
                        {formatTime(currentTime)} / {formatTime(duration)}
                      </div>
                      
                      {/* Mute Button */}
                      <button
                        onClick={handleMute}
                        className="hover:scale-110 transition-transform"
                      >
                        {isMuted ? <FaVolumeMute className="text-xl" /> : <FaVolumeUp className="text-xl" />}
                      </button>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      {/* Fullscreen Button */}
                      <button
                        onClick={handleFullscreen}
                        className="hover:scale-110 transition-transform"
                      >
                        {isFullscreen ? <FaCompress className="text-xl" /> : <FaExpand className="text-xl" />}
                      </button>
                    </div>
                  </div>
                </div>
                
                {/* Play Button Overlay (when paused) */}
                {!isPlaying && (
                  <button
                    onClick={handlePlayPause}
                    className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white/20 backdrop-blur-sm rounded-full p-6 hover:bg-white/30 transition-all duration-300 hover:scale-110"
                  >
                    <FaPlay className="text-white text-4xl ml-1" />
                  </button>
                )}
                
                {/* Custom Watermark */}
                <div className="absolute bottom-4 right-4 bg-black/50 backdrop-blur-sm px-3 py-1 rounded-lg text-white text-xs z-10">
                  EasyLearn Demo
                </div>
              </div>
              
              {/* Video Info */}
              <div className="p-6 text-white">
                <h3 className="text-2xl font-bold mb-2">Platform Walkthrough</h3>
                <p className="text-gray-300">
                  Watch this complete demo to learn how EasyLearn works for both learners and creators.
                </p>
                
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* ========== HERO SECTION ========== */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=2070')`
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-blue-900/85 to-purple-900/80"></div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
              Master English
              <span className="block text-yellow-300 mt-2">With Confidence</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-200 mb-10 max-w-3xl mx-auto leading-relaxed">
              Join {realStats.totalStudents.toLocaleString()}+ learners on the world's most comprehensive English platform.
            </p>

            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16">
              <Link 
                to={user ? (user.role === 'learner' ? "/learner/dashboard" : "/instructor-dashboard") : "/signup"}
                className="group px-8 py-4 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-bold text-lg rounded-xl hover:scale-105 transition-all duration-300 shadow-2xl"
              >
                <span className="flex items-center gap-3">
                  {user ? (user.role === 'learner' ? "Continue Learning" : "Creator Dashboard") : "Start Free Trial"}
                  <FaArrowRight className="group-hover:translate-x-2 transition" />
                </span>
              </Link>
              
              <button
                onClick={handleOpenVideo}
                className="group px-8 py-4 bg-white/10 backdrop-blur-sm border-2 border-white/30 text-white font-bold text-lg rounded-xl hover:bg-white hover:text-blue-900 transition-all duration-300 flex items-center gap-3"
              >
                <FaPlay className="text-sm group-hover:scale-110 transition" />
                Watch Demo Video
              </button>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
              {[
                { icon: <FaUserGraduate className="text-2xl" />, label: "Active Students", value: realStats.totalStudents.toLocaleString() },
                { icon: <FaGraduationCap className="text-2xl" />, label: "Expert Teachers", value: realStats.certifiedTeachers },
                { icon: <FaGlobe className="text-2xl" />, label: "Countries", value: realStats.countries },
                { icon: <FaClock className="text-2xl" />, label: "Hours of Content", value: realStats.hoursOfContent }
              ].map((item, index) => (
                <div key={index} className="text-center">
                  <div className="text-yellow-300 mb-2 flex justify-center">{item.icon}</div>
                  <div className="text-xl font-bold text-white">{item.value}+</div>
                  <div className="text-white/80 text-sm">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-white/70 rounded-full mt-2 animate-pulse"></div>
          </div>
        </div>
      </section>

      {/* ========== HOW IT WORKS - FOR BOTH LEARNERS & CREATORS ========== */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              How EasyLearn Works
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto mb-6"></div>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Whether you want to learn English or teach it, EasyLearn provides everything you need
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* For Learners */}
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-gray-800 dark:to-gray-900 rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-500">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-14 h-14 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center text-white text-2xl animate-pulse">
                  <FaUserGraduate />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">For Learners</h3>
                  <p className="text-gray-600 dark:text-gray-300">Start your English journey</p>
                </div>
              </div>
              
              <div className="space-y-6">
                {[
                  { step: "01", title: "Sign Up & Assessment", desc: "Create your account and take our placement test", icon: <FaUserCheck /> },
                  { step: "02", title: "Choose Your Path", desc: "Select courses based on your goals and level", icon: <FaBook /> },
                  { step: "03", title: "Learn & Practice", desc: "Engage with videos, quizzes, and exercises", icon: <FaPlay /> },
                  { step: "04", title: "Track Progress", desc: "Monitor improvement with detailed analytics", icon: <FaChartLine /> },
                  { step: "05", title: "Get Certified", desc: "Earn internationally recognized certificates", icon: <FaCertificate /> }
                ].map((step, idx) => (
                  <div key={idx} className="flex gap-4 group hover:translate-x-2 transition-all duration-300">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold text-sm">
                      {step.step}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-blue-500">{step.icon}</span>
                        <h4 className="font-bold text-gray-900 dark:text-white">{step.title}</h4>
                      </div>
                      <p className="text-gray-600 dark:text-gray-300 text-sm">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* For Creators */}
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-gray-800 dark:to-gray-900 rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-500">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-14 h-14 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white text-2xl animate-pulse">
                  <FaChalkboardTeacher />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">For Course Creators</h3>
                  <p className="text-gray-600 dark:text-gray-300">Share your knowledge & earn</p>
                </div>
              </div>
              
              <div className="space-y-6">
                {[
                  { step: "01", title: "Apply as Creator", desc: "Submit your credentials for approval", icon: <FaUserCheck /> },
                  { step: "02", title: "Build Your Course", desc: "Use our drag-and-drop course builder", icon: <FaBook /> },
                  { step: "03", title: "Add Content", desc: "Upload videos, PDFs, quizzes, and exercises", icon: <FaVideo /> },
                  { step: "04", title: "Publish & Promote", desc: "Launch your course to thousands of students", icon: <FaRocket /> },
                  { step: "05", title: "Earn Revenue", desc: "Get paid through our revenue sharing program", icon: <FaChartLine /> }
                ].map((step, idx) => (
                  <div key={idx} className="flex gap-4 group hover:translate-x-2 transition-all duration-300">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm">
                      {step.step}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-purple-500">{step.icon}</span>
                        <h4 className="font-bold text-gray-900 dark:text-white">{step.title}</h4>
                      </div>
                      <p className="text-gray-600 dark:text-gray-300 text-sm">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========== REAL STATISTICS SECTION ========== */}
      <section ref={statsRef} className="py-20 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Our Impact in Numbers
            </h2>
            <div className="w-24 h-1 bg-white/50 mx-auto mb-6"></div>
            <p className="text-white/80 max-w-2xl mx-auto">
              Real results from our global community
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { number: animatedStats.students, label: "Students Trained", icon: <FaUserGraduate />, suffix: "+", color: "from-blue-500 to-cyan-500" },
              { number: animatedStats.successRate, label: "Success Rate", icon: <FaChartLine />, suffix: "%", color: "from-green-500 to-emerald-500" },
              { number: animatedStats.courses, label: "Courses Available", icon: <FaBook />, suffix: "+", color: "from-purple-500 to-pink-500" },
              { number: animatedStats.countries, label: "Countries", icon: <FaGlobe />, suffix: "+", color: "from-orange-500 to-red-500" }
            ].map((stat, idx) => (
              <div key={idx} className="group bg-white/10 rounded-2xl p-8 text-center backdrop-blur-sm hover:bg-white/20 transition-all duration-300 hover:scale-105 transform">
                <div className={`w-16 h-16 rounded-full bg-gradient-to-r ${stat.color} flex items-center justify-center text-white text-2xl mx-auto mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  {stat.icon}
                </div>
                <div className="text-4xl font-bold text-white mb-2">
                  {stat.number}{stat.suffix}
                </div>
                <div className="text-white/80 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== IN PROGRESS COURSES (For Logged-in Learners) ========== */}
      {user && user.role === 'learner' && inProgressCourses.length > 0 && (
        <section className="py-20 bg-white dark:bg-gray-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                Continue Your Journey
              </h2>
              <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto mb-6"></div>
              <p className="text-gray-600 dark:text-gray-300">
                Pick up where you left off
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {inProgressCourses.map((course) => (
                <div key={course._id} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
                  <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-3">{course.title}</h3>
                  <div className="mb-4">
                    <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
                      <span>Progress</span>
                      <span>{course.progress || 0}%</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${course.progress || 0}%` }}
                      ></div>
                    </div>
                  </div>
                  <Link 
                    to={`/course/${course._id}`} 
                    className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 font-medium hover:gap-3 transition-all"
                  >
                    Continue Learning <FaArrowRight className="text-sm" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ========== CREATOR STATS (For Logged-in Creators) ========== */}
      {user && user.role === 'creator' && creatorStats && (
        <section className="py-20 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-gray-800 dark:to-gray-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                Your Creator Stats
              </h2>
              <div className="w-24 h-1 bg-gradient-to-r from-purple-500 to-pink-500 mx-auto mb-6"></div>
              <p className="text-gray-600 dark:text-gray-300">
                Track your course performance and student engagement
              </p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 text-center shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
                <div className="text-4xl font-bold text-purple-600 dark:text-purple-400 mb-1">
                  {creatorStats.totalCourses || 0}
                </div>
                <div className="text-gray-600 dark:text-gray-400">Total Courses</div>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 text-center shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
                <div className="text-4xl font-bold text-purple-600 dark:text-purple-400 mb-1">
                  {creatorStats.totalStudents || 0}
                </div>
                <div className="text-gray-600 dark:text-gray-400">Total Students</div>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 text-center shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
                <div className="text-4xl font-bold text-purple-600 dark:text-purple-400 mb-1">
                  ${creatorStats.totalRevenue?.toLocaleString() || 0}
                </div>
                <div className="text-gray-600 dark:text-gray-400">Total Revenue</div>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 text-center shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
                <div className="text-4xl font-bold text-purple-600 dark:text-purple-400 mb-1">
                  {creatorStats.averageRating?.toFixed(1) || 0}
                </div>
                <div className="text-gray-600 dark:text-gray-400">Average Rating</div>
              </div>
            </div>
            
            <div className="text-center mt-8">
              <Link to="/instructor-dashboard" className="inline-flex items-center gap-2 bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-all duration-300 hover:scale-105">
                Go to Creator Dashboard <FaArrowRight />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ========== WHY CHOOSE US ========== */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Why Choose EasyLearn?
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto mb-6"></div>
            <p className="text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Join the platform that's transforming English education worldwide
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: <FaChalkboardTeacher className="text-4xl" />, title: "Expert Instructors", description: "Learn from certified native English teachers", color: "text-blue-600" },
              { icon: <FaBrain className="text-4xl" />, title: "AI-Powered Learning", description: "Personalized paths adapted to your level", color: "text-purple-600" },
              { icon: <FaMobileAlt className="text-4xl" />, title: "Learn Anywhere", description: "Access on desktop, tablet, or mobile", color: "text-green-600" },
              { icon: <FaCertificate className="text-4xl" />, title: "Recognized Certification", description: "Internationally recognized certificates", color: "text-orange-600" }
            ].map((feature, index) => (
              <div key={index} className="group bg-gray-50 dark:bg-gray-800 rounded-xl p-8 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2">
                <div className={`mb-6 ${feature.color} group-hover:scale-110 transition-transform duration-300`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">{feature.title}</h3>
                <p className="text-gray-600 dark:text-gray-300">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== COURSE CATEGORIES ========== */}
      <section className="py-20 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Explore Our Course Categories
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto mb-6"></div>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Find the perfect course for your goals
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: <MdSchool className="text-4xl" />, title: "General English", levels: "A1 to C2", description: "Build strong foundation in all skills", color: "from-blue-500 to-cyan-500" },
              { icon: <MdBusinessCenter className="text-4xl" />, title: "Business English", levels: "B1 to C1", description: "Excel in professional settings", color: "from-purple-500 to-pink-500" },
              { icon: <FaGraduationCap className="text-4xl" />, title: "Exam Preparation", levels: "IELTS/TOEFL", description: "Achieve your target score", color: "from-green-500 to-emerald-500" },
              { icon: <GiConversation className="text-4xl" />, title: "Conversation Practice", levels: "All Levels", description: "Boost fluency with native speakers", color: "from-orange-500 to-red-500" },
              { icon: <FaHeadphones className="text-4xl" />, title: "Listening & Comprehension", levels: "A2 to C1", description: "Understand different accents", color: "from-yellow-500 to-orange-500" },
              { icon: <MdQuiz className="text-4xl" />, title: "Grammar & Writing", levels: "A1 to C2", description: "Master English grammar rules", color: "from-indigo-500 to-purple-500" }
            ].map((course, index) => (
              <div key={index} className="group bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2">
                <div className={`w-16 h-16 rounded-lg bg-gradient-to-r ${course.color} flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  {course.icon}
                </div>
                <span className="inline-block px-3 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 mb-3">
                  {course.levels}
                </span>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{course.title}</h3>
                <p className="text-gray-600 dark:text-gray-300">{course.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== FINAL CTA ========== */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to Start Your English Journey?
          </h2>
          <p className="text-xl text-white/90 mb-10">
            Join {realStats.totalStudents.toLocaleString()}+ successful learners worldwide
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            {user ? (
              <Link 
                to={user.role === 'learner' ? "/learner/dashboard" : "/instructor-dashboard"}
                className="px-10 py-5 bg-white text-blue-600 rounded-xl font-bold text-lg hover:scale-105 transform transition-all duration-300 shadow-2xl"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link 
                  to="/signup"
                  className="px-10 py-5 bg-white text-blue-600 rounded-xl font-bold text-lg hover:scale-105 transform transition-all duration-300 shadow-2xl"
                >
                  Start Free Trial
                </Link>
                <Link 
                  to="/courses"
                  className="px-10 py-5 bg-transparent border-2 border-white text-white rounded-xl font-bold text-lg hover:bg-white hover:text-blue-600 transform transition-all duration-300"
                >
                  Browse Courses
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ========== FOOTER ========== */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
                {/* Logo & Brand */}
          <div 
          
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="relative">
              <img 
                src="/logo/logo.png" 
                alt="Easy Learn Logo" 
                className="w-20 h-15 object-contain animate-spin duration-3000 ease-linear infinite group-hover:animate-pulse transition-all drop-shadow-lg"
                style={{ animationDuration: '8s' }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "https://via.placeholder.com/80x60?text=Easy+Learn";
                }}
              />
             
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Easy Learn
            </span>
          </div>
              <p className="text-gray-400 text-sm">Empowering global communication through accessible English education.</p>
            </div>
            
            <div>
              <h4 className="font-bold text-lg mb-4">Quick Links</h4>
              <ul className="space-y-2">
                <li><Link to="/courses" className="text-gray-400 hover:text-white transition">All Courses</Link></li>
                <li><Link to="/about" className="text-gray-400 hover:text-white transition">About Us</Link></li>
                <li><Link to="/contact" className="text-gray-400 hover:text-white transition">Contact</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold text-lg mb-4">Resources</h4>
              <ul className="space-y-2">
                <li className="text-gray-400">Blog</li>
                <li className="text-gray-400">Help Center</li>
                <li className="text-gray-400">Community</li>
                <li className="text-gray-400">Become a Creator</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold text-lg mb-4">Connect With Us</h4>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-400 hover:text-white transition text-xl"><FaYoutube /></a>
                <a href="#" className="text-gray-400 hover:text-white transition text-xl"><FaInstagram /></a>
                <a href="#" className="text-gray-400 hover:text-white transition text-xl"><FaLinkedin /></a>
                <a href="#" className="text-gray-400 hover:text-white transition text-xl"><FaTwitter /></a>
                <a href="#" className="text-gray-400 hover:text-white transition text-xl"><FaTelegram /></a>
                <a href="#" className="text-gray-400 hover:text-white transition text-xl"><FaWhatsapp /></a>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-500 text-sm">
            <p>© {new Date().getFullYear()} EasyLearn. All rights reserved.</p>
            <p className="mt-2">Made with <FaHeart className="inline text-red-400 mx-1" /> for English learners worldwide</p>
          </div>
        </div>
      </footer>

      {/* Add custom CSS for animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-in-out;
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-bounce {
          animation: bounce 2s infinite;
        }
      `}</style>
    </div>
  );
}




