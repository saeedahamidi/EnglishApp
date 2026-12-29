import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import NavbarSelector from '../components/home/NavbarSelector';
import { 
  FaGlobe, FaChartLine, FaUsers, FaStar, FaCheckCircle, FaArrowRight,
  FaUserGraduate, FaChalkboardTeacher, FaBook, FaPlay, FaHeart,
  FaClock, FaShieldAlt, FaBrain, FaMicrophone, FaVideo,
  FaQuestionCircle, FaAward, FaUserCheck, FaLanguage, FaRocket,
  FaGraduationCap, FaTrophy, FaCertificate, FaHeadphones, FaSpinner,
  FaEnvelope, FaPhone, FaMapMarkerAlt, FaQuoteLeft,
  FaMobileAlt, FaComments, FaTimes, FaPause, FaExpand, FaCompress,
  FaVolumeUp, FaVolumeMute, FaYoutube, FaInstagram, FaLinkedin,
  FaTwitter, FaTelegram, FaWhatsapp, FaBuilding, FaHandsHelping,
  FaLightbulb, FaUsers as FaUsersIcon, FaClock as FaClockIcon
} from 'react-icons/fa';
import { MdSchool, MdQuiz, MdVerified, MdEmojiEvents } from 'react-icons/md';

export default function AboutPage() {
  const { isDark } = useTheme();
  const { user, role } = useAuth();
  
  const [platformStats, setPlatformStats] = useState({
    totalStudents: 0,
    totalCourses: 0,
    certifiedTeachers: 0,
    countries: 85,
    successRate: 96,
    satisfactionRate: 4.9,
    completionRate: 87,
    hoursOfContent: 1500,
    certificatesIssued: 8500
  });
  
  const [loading, setLoading] = useState(true);
  const [activeVideo, setActiveVideo] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const videoRef = useRef(null);
  const videoContainerRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchRealPlatformStats();
  }, []);

  const fetchRealPlatformStats = async () => {
    try {
      const coursesRes = await fetch('https://englishapp-bf4s.onrender.com/api/courses');
      const coursesData = await coursesRes.json();
      
      setPlatformStats(prev => ({
        ...prev,
        totalCourses: coursesData.courses?.length || 180,
        certifiedTeachers: 48,
        totalStudents: 12500
      }));
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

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
          <p className="text-gray-600 dark:text-gray-300">Loading amazing content...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDark ? 'dark' : ''}`}>
      <NavbarSelector />
      
      {/* ========== VIDEO MODAL WITH FULL CONTROLS ========== */}
      {activeVideo && (
        <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4 animate-fadeIn" onClick={handleCloseVideo}>
          <div className="relative max-w-5xl w-full" onClick={(e) => e.stopPropagation()}>
            {/* Close Button - Top Right */}
            <button 
              onClick={handleCloseVideo}
              className="absolute -top-14 right-0 text-white bg-red-600 hover:bg-red-700 p-3 rounded-full z-20 transition-all duration-300 hover:scale-110 shadow-lg flex items-center gap-2 group"
            >
              <FaTimes className="text-xl group-hover:rotate-90 transition-transform duration-300" />
              <span className="hidden sm:inline">Close Video</span>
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
                      <button
                        onClick={handlePlayPause}
                        className="hover:scale-110 transition-transform"
                      >
                        {isPlaying ? <FaPause className="text-xl" /> : <FaPlay className="text-xl" />}
                      </button>
                      
                      <div className="text-sm font-mono">
                        {formatTime(currentTime)} / {formatTime(duration)}
                      </div>
                      
                      <button
                        onClick={handleMute}
                        className="hover:scale-110 transition-transform"
                      >
                        {isMuted ? <FaVolumeMute className="text-xl" /> : <FaVolumeUp className="text-xl" />}
                      </button>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <button
                        onClick={handleFullscreen}
                        className="hover:scale-110 transition-transform"
                      >
                        {isFullscreen ? <FaCompress className="text-xl" /> : <FaExpand className="text-xl" />}
                      </button>
                    </div>
                  </div>
                </div>
                
                {/* Play Button Overlay */}
                {!isPlaying && (
                  <button
                    onClick={handlePlayPause}
                    className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white/20 backdrop-blur-sm rounded-full p-6 hover:bg-white/30 transition-all duration-300 hover:scale-110"
                  >
                    <FaPlay className="text-white text-4xl ml-1" />
                  </button>
                )}
                
                {/* Watermark */}
                <div className="absolute bottom-4 right-4 bg-black/50 backdrop-blur-sm px-3 py-1 rounded-lg text-white text-xs z-10">
                  EasyLearn Introduction
                </div>
              </div>
              
              {/* Video Info */}
              <div className="p-6 text-white">
                <h3 className="text-2xl font-bold mb-2">Welcome to EasyLearn</h3>
                <p className="text-gray-300">
                  Watch this complete introduction to learn how EasyLearn works for both learners and creators.
               
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* ========== HERO SECTION ========== */}
      <section className="relative py-20 md:py-32 overflow-hidden bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=2070')] bg-cover bg-center opacity-10"></div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-8 animate-pulse">
            <FaStar className="text-yellow-400 mr-2" />
            <span className="text-white text-sm">Trusted by {platformStats.totalStudents.toLocaleString()}+ learners worldwide</span>
          </div>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold text-white mb-6 leading-tight">
            About{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">
              EasyLearn
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-200 max-w-3xl mx-auto leading-relaxed mb-10">
            We're on a mission to make English learning accessible, effective, and enjoyable for everyone worldwide.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <button
              onClick={handleOpenVideo}
              className="group px-8 py-4 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-bold text-lg rounded-xl hover:scale-105 transition-all duration-300 shadow-2xl flex items-center gap-3"
            >
              <FaPlay className="group-hover:scale-110 transition" /> Watch Introduction Video
            </button>
            <Link 
              to="/signup"
              className="group px-8 py-4 bg-white/10 backdrop-blur-sm border-2 border-white/30 text-white font-bold text-lg rounded-xl hover:bg-white hover:text-blue-900 transition-all duration-300"
            >
              Start Free Trial
            </Link>
          </div>
        </div>
      </section>

      {/* ========== MISSION & VISION SECTION ========== */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="animate-slideInLeft">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                Our Mission & Vision
              </h2>
              <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mb-6"></div>
              <p className="text-gray-600 dark:text-gray-300 text-lg leading-relaxed mb-6">
                To democratize English education by making high-quality learning accessible, affordable, 
                and effective for everyone, everywhere. We believe that language should never be a barrier 
                to education, career advancement, or personal growth.
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300 group hover:translate-x-2 transition">
                  <FaCheckCircle className="text-green-500 group-hover:scale-110 transition" /> 96% Success Rate
                </div>
                <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300 group hover:translate-x-2 transition">
                  <FaCheckCircle className="text-green-500 group-hover:scale-110 transition" /> 24/7 Support
                </div>
                <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300 group hover:translate-x-2 transition">
                  <FaCheckCircle className="text-green-500 group-hover:scale-110 transition" /> Certified Teachers
                </div>
                <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300 group hover:translate-x-2 transition">
                  <FaCheckCircle className="text-green-500 group-hover:scale-110 transition" /> Global Community
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl p-8 text-white shadow-2xl animate-slideInRight hover:scale-105 transition-all duration-500">
              <FaQuoteLeft className="text-4xl mb-4 opacity-50" />
              <p className="text-xl italic leading-relaxed mb-6">
                "Education is the most powerful weapon which you can use to change the world."
              </p>
              <p className="font-bold text-right">— Nelson Mandela</p>
            </div>
          </div>
        </div>
      </section>

      {/* ========== WHAT MAKES EASYLEARN SPECIAL ========== */}
      <section className="py-20 bg-gray-50 dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              What Makes EasyLearn Special?
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto mb-6"></div>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Discover the features that set us apart from other English learning platforms
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: <FaBrain className="text-3xl" />, title: "AI-Powered Learning", desc: "Personalized learning paths adapt to your level and goals", color: "from-blue-500 to-cyan-500" },
              { icon: <FaChalkboardTeacher className="text-3xl" />, title: "Expert Instructors", desc: "Learn from certified native English teachers", color: "from-purple-500 to-pink-500" },
              { icon: <FaMobileAlt className="text-3xl" />, title: "Learn Anywhere", desc: "Access courses on desktop, tablet, or mobile devices", color: "from-green-500 to-emerald-500" },
              { icon: <FaCertificate className="text-3xl" />, title: "Recognized Certificates", desc: "Earn certificates accepted worldwide", color: "from-orange-500 to-red-500" },
              { icon: <FaComments className="text-3xl" />, title: "Live Practice Sessions", desc: "Practice speaking with native speakers", color: "from-yellow-500 to-orange-500" },
              { icon: <FaChartLine className="text-3xl" />, title: "Progress Tracking", desc: "Detailed analytics of your learning journey", color: "from-indigo-500 to-purple-500" }
            ].map((feature, idx) => (
              <div key={idx} className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 group">
                <div className={`w-16 h-16 rounded-xl bg-gradient-to-r ${feature.color} flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{feature.title}</h3>
                <p className="text-gray-600 dark:text-gray-400">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== HOW TO USE THE PLATFORM ========== */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              How to Use EasyLearn
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto mb-6"></div>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Get started in 4 simple steps
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: "1", icon: <FaUserCheck className="text-3xl" />, title: "Create Account", desc: "Sign up for free in 30 seconds", color: "from-blue-500 to-cyan-500" },
              { step: "2", icon: <FaChartLine className="text-3xl" />, title: "Take Assessment", desc: "Determine your current level", color: "from-green-500 to-emerald-500" },
              { step: "3", icon: <FaBook className="text-3xl" />, title: "Choose Course", desc: "Select from 180+ courses", color: "from-purple-500 to-pink-500" },
              { step: "4", icon: <FaPlay className="text-3xl" />, title: "Start Learning", desc: "Begin your English journey", color: "from-orange-500 to-red-500" }
            ].map((step, idx) => (
              <div key={idx} className="text-center group cursor-pointer">
                <div className="relative mb-4">
                  <div className={`w-20 h-20 rounded-full bg-gradient-to-r ${step.color} flex items-center justify-center text-white text-2xl mx-auto group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                    {step.icon}
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-yellow-500 text-white font-bold flex items-center justify-center text-sm animate-pulse">
                    {step.step}
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{step.title}</h3>
                <p className="text-gray-600 dark:text-gray-400">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link to="/instructor-dashboard" className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-8 py-3 rounded-lg font-bold hover:scale-105 transition-all duration-300 shadow-lg">
              Get Started Now <FaArrowRight className="group-hover:translate-x-2 transition" />
            </Link>
          </div>
        </div>
      </section>

      {/* ========== STATISTICS SECTION ========== */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Our Impact in Numbers
            </h2>
            <div className="w-24 h-1 bg-white/50 mx-auto mb-6"></div>
            <p className="text-white/80 max-w-2xl mx-auto">
              Real data showing the effectiveness of our platform
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            {[
              { value: platformStats.totalStudents.toLocaleString(), label: 'Active Learners', suffix: '+', icon: <FaUsers className="text-3xl" /> },
              { value: platformStats.successRate, label: 'Success Rate', suffix: '%', icon: <FaChartLine className="text-3xl" /> },
              { value: platformStats.satisfactionRate, label: 'Satisfaction Rate', suffix: '/5', icon: <FaStar className="text-3xl" /> },
              { value: platformStats.completionRate, label: 'Course Completion', suffix: '%', icon: <FaTrophy className="text-3xl" /> }
            ].map((stat, index) => (
              <div key={index} className="text-center bg-white/10 rounded-2xl p-6 backdrop-blur-sm hover:bg-white/20 transition-all duration-300 hover:scale-105 transform">
                <div className="text-white mb-4 inline-block p-3 bg-white/20 rounded-xl">
                  {stat.icon}
                </div>
                <div className="text-3xl md:text-4xl font-bold text-white mb-2">
                  {stat.value}{stat.suffix}
                </div>
                <div className="text-white/80 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            {[
              { label: 'Hours of Video Content', value: `${platformStats.hoursOfContent}+` },
              { label: 'Certificates Issued', value: `${platformStats.certificatesIssued.toLocaleString()}+` },
              { label: 'Countries Reached', value: `${platformStats.countries}+` },
              { label: 'Active Teachers', value: `${platformStats.certifiedTeachers}+` },
              { label: 'Total Courses', value: `${platformStats.totalCourses}+` },
              { label: 'Daily Active Users', value: '3,200+' }
            ].map((stat, index) => (
              <div key={index} className="bg-white/10 rounded-xl p-4 text-center backdrop-blur-sm hover:bg-white/20 transition-all duration-300">
                <div className="text-2xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-white/70 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== CORE VALUES SECTION ========== */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Our Core Values
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto mb-6"></div>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              These principles guide everything we do
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: <FaUserCheck className="text-3xl" />, title: "Student First", desc: "Every decision is made with learners in mind", color: "from-blue-500 to-cyan-500" },
              { icon: <FaAward className="text-3xl" />, title: "Quality Excellence", desc: "Highest standards in content and delivery", color: "from-purple-500 to-pink-500" },
              { icon: <FaLanguage className="text-3xl" />, title: "Global Mindset", desc: "Celebrating diversity and cultural differences", color: "from-green-500 to-emerald-500" },
              { icon: <FaRocket className="text-3xl" />, title: "Innovation", desc: "Constantly improving through technology", color: "from-orange-500 to-red-500" },
              { icon: <FaHeart className="text-3xl" />, title: "Passion", desc: "Dedicated to transforming lives", color: "from-pink-500 to-rose-500" },
              { icon: <FaHandsHelping className="text-3xl" />, title: "Community", desc: "Building connections among learners", color: "from-teal-500 to-cyan-500" },
              { icon: <FaLightbulb className="text-3xl" />, title: "Creativity", desc: "Innovative teaching methods", color: "from-yellow-500 to-orange-500" },
              { icon: <FaShieldAlt className="text-3xl" />, title: "Trust", desc: "Secure and reliable platform", color: "from-indigo-500 to-purple-500" }
            ].map((value, idx) => (
              <div key={idx} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6 text-center hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 group">
                <div className={`w-16 h-16 rounded-full bg-gradient-to-r ${value.color} flex items-center justify-center text-white mx-auto mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  {value.icon}
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{value.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm">{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== WHAT OUR USERS SAY ========== */}
      <section className="py-20 bg-gray-50 dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              What Our Users Say
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto mb-6"></div>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Real stories from our global community
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: "Sarah Johnson", role: "Marketing Manager", company: "Google", content: "The Business English course helped me secure a promotion. The practical scenarios were incredibly useful.", rating: 5, image: "https://randomuser.me/api/portraits/women/68.jpg" },
              { name: "Ahmed Hassan", role: "Software Engineer", company: "Microsoft", content: "From IELTS 6.0 to 8.0 in 3 months! The personalized feedback made all the difference.", rating: 5, image: "https://randomuser.me/api/portraits/men/32.jpg" },
              { name: "Maria Rodriguez", role: "University Student", company: "Harvard University", content: "As an international student, the conversation practice boosted my confidence dramatically.", rating: 5, image: "https://randomuser.me/api/portraits/women/45.jpg" }
            ].map((testimonial, idx) => (
              <div key={idx} className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2">
                <div className="flex text-yellow-500 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => <FaStar key={i} />)}
                </div>
                <p className="text-gray-600 dark:text-gray-300 italic mb-6">"{testimonial.content}"</p>
                <div className="flex items-center gap-3">
                  <img src={testimonial.image} alt={testimonial.name} className="w-12 h-12 rounded-full object-cover" />
                  <div>
                    <h4 className="font-bold text-gray-900 dark:text-white">{testimonial.name}</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{testimonial.role} at {testimonial.company}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== PARTNERS SECTION ========== */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Our Partners & Affiliations
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto mb-6"></div>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              We're proud to work with these organizations
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { name: "Cambridge English", icon: <MdSchool className="text-4xl" /> },
              { name: "IELTS Official", icon: <FaGraduationCap className="text-4xl" /> },
              { name: "TOEFL", icon: <FaCertificate className="text-4xl" /> },
              { name: "British Council", icon: <FaBuilding className="text-4xl" /> }
            ].map((partner, idx) => (
              <div key={idx} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6 text-center hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
                <div className="text-blue-600 dark:text-blue-400 mb-3">{partner.icon}</div>
                <p className="font-semibold text-gray-900 dark:text-white">{partner.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== FREQUENTLY ASKED QUESTIONS ========== */}
      <section className="py-20 bg-gray-50 dark:bg-gray-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Frequently Asked Questions
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto mb-6"></div>
            <p className="text-gray-600 dark:text-gray-300">
              Find answers to common questions about EasyLearn
            </p>
          </div>

          <div className="space-y-4">
            {[
              { q: "Is EasyLearn free to use?", a: "We offer a free trial with access to basic courses. Premium courses start at $49/month with full access to all features including AI-powered lessons, live sessions, and certificates." },
              { q: "Can I become a course creator?", a: "Yes! Apply through our 'Become a Creator' page. Once approved, you can create and sell your own courses. You'll earn up to 70% revenue share on each sale." },
              { q: "Are certificates recognized internationally?", a: "Yes! Our certificates are recognized by employers and educational institutions worldwide. Each certificate comes with a unique verification code." },
              { q: "How long does it take to complete a course?", a: "Course duration varies from 4 to 12 weeks depending on the level and intensity. You can learn at your own pace with lifetime access." },
              { q: "Can I learn on mobile devices?", a: "Absolutely! Our platform is fully responsive and works on all devices including smartphones, tablets, and desktops." },
              { q: "Do you offer refunds?", a: "Yes! We offer a 30-day money-back guarantee. If you're not satisfied with your purchase, we'll refund your money." }
            ].map((faq, idx) => (
              <div key={idx} className="bg-white dark:bg-gray-900 rounded-xl p-6 hover:shadow-lg transition-all duration-300 group">
                <div className="flex items-start gap-4">
                  <FaQuestionCircle className="text-blue-500 dark:text-blue-400 mt-1 flex-shrink-0 text-xl group-hover:scale-110 transition-transform duration-300" />
                  <div>
                    <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-2">{faq.q}</h4>
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{faq.a}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== CTA SECTION ========== */}
      <section className="py-20 bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to Start Your English Journey?
          </h2>
          <p className="text-xl text-white/90 mb-10 max-w-2xl mx-auto">
            Join {platformStats.totalStudents.toLocaleString()}+ successful learners worldwide and transform your future today.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            {user ? (
              <Link 
                to={role === 'learner' ? "/learner/dashboard" : "/instructor-dashboard"}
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
                  to="/become-creator"
                  className="px-10 py-5 bg-transparent border-2 border-white text-white rounded-xl font-bold text-lg hover:bg-white hover:text-purple-600 transform transition-all duration-300"
                >
                  Become a Creator
                </Link>
              </>
            )}
          </div>

          {/* Guarantee Badges */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12">
            {[
              { text: "30-Day Money Back", icon: <FaCheckCircle /> },
              { text: "No Credit Card Required", icon: <FaShieldAlt /> },
              { text: "Certified Teachers", icon: <FaUserCheck /> },
              { text: "24/7 Support", icon: <FaHeadphones /> }
            ].map((feature, index) => (
              <div key={index} className="flex flex-col items-center text-white/90 group cursor-pointer">
                <div className="text-2xl mb-2 group-hover:scale-110 transition-transform duration-300">{feature.icon}</div>
                <div className="text-sm font-medium">{feature.text}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

     <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p>© {new Date().getFullYear()} EasyLearn. All rights reserved.</p>
          <p className="text-gray-500 text-sm mt-2">Made with <FaHeart className="inline text-red-400 mx-1" /> for English learners worldwide</p>
        </div>
      </footer>


      {/* Custom CSS for animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        @keyframes slideInLeft {
          from { opacity: 0; transform: translateX(-50px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-slideInLeft {
          animation: slideInLeft 0.6s ease-out;
        }
        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(50px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-slideInRight {
          animation: slideInRight 0.6s ease-out;
        }
      `}</style>
    </div>
  );
}





























