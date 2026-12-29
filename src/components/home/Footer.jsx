// src/components/home/Footer.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faEnvelope, 
  faPhone, 
  faMapMarkerAlt,
  faGraduationCap,
  faChalkboardTeacher,
  faCertificate,
  faQuestionCircle,
  faGlobe,
  faBook,
  faUserGraduate,
  faComments,
  faBullhorn,
  faPenNib,
  faHeadphonesAlt
} from '@fortawesome/free-solid-svg-icons';

const Footer = () => {
  const socialIcons = [
    { name: 'Facebook', icon: faGlobe, color: 'hover:bg-blue-600' },
    { name: 'Twitter', icon: faComments, color: 'hover:bg-blue-400' },
    { name: 'Instagram', icon: faBullhorn, color: 'hover:bg-pink-600' },
    { name: 'LinkedIn', icon: faUserGraduate, color: 'hover:bg-blue-700' },
    { name: 'YouTube', icon: faHeadphonesAlt, color: 'hover:bg-red-600' }
  ];

  return (
    <footer className="bg-gray-900 text-gray-300 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Company Info */}
          <div>
            <div className="flex items-center mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center mr-3">
                <span className="text-white font-bold text-xl">E</span>
              </div>
              <span className="text-2xl font-bold text-white">Easy Learn</span>
            </div>
            <p className="mb-6 leading-relaxed">
              Empowering global communication through innovative English education. 
              Join our mission to make English learning accessible, effective, and enjoyable.
            </p>
            <div className="flex space-x-4">
              {socialIcons.map((social, index) => (
                <a 
                  key={index}
                  href="#" 
                  className={`w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center ${social.color} text-white transition-colors duration-300`}
                  title={social.name}
                >
                  <FontAwesomeIcon icon={social.icon} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white text-lg font-bold mb-6">Quick Links</h3>
            <ul className="space-y-3">
              {[
                { icon: faGraduationCap, text: 'All Courses', href: '/courses' },
                { icon: faChalkboardTeacher, text: 'Become Instructor', href: '/instructor-apply' },
                { icon: faCertificate, text: 'Certifications', href: '/certifications' },
                { icon: faQuestionCircle, text: 'FAQ', href: '/faq' },
                { icon: faBook, text: 'Blog', href: '/blog' },
                { icon: faPenNib, text: 'Resources', href: '/resources' }
              ].map((link, index) => (
                <li key={index}>
                  <Link 
                    to={link.href} 
                    className="flex items-center hover:text-white transition-colors duration-200 py-1"
                  >
                    <FontAwesomeIcon icon={link.icon} className="w-4 h-4 mr-3" />
                    <span>{link.text}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Programs */}
          <div>
            <h3 className="text-white text-lg font-bold mb-6">Our Programs</h3>
            <ul className="space-y-3">
              {[
                'Business English',
                'Academic English',
                'Conversation Practice',
                'IELTS Preparation',
                'TOEFL Preparation',
                'Grammar Mastery',
                'Pronunciation Training',
                'Writing Skills',
                'Kids English',
                'Corporate Training'
              ].map((program, index) => (
                <li key={index}>
                  <a href="#" className="hover:text-white transition-colors duration-200 py-1 block">
                    {program}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-white text-lg font-bold mb-6">Contact Us</h3>
            <ul className="space-y-4 mb-8">
              <li className="flex items-start">
                <FontAwesomeIcon icon={faEnvelope} className="w-5 h-5 mr-3 mt-1 flex-shrink-0" />
                <div>
                  <div className="font-medium">Email</div>
                  <div>support@easy-learn.com</div>
                </div>
              </li>
              <li className="flex items-start">
                <FontAwesomeIcon icon={faPhone} className="w-5 h-5 mr-3 mt-1 flex-shrink-0" />
                <div>
                  <div className="font-medium">Phone</div>
                  <div>+1 (555) 123-4567</div>
                </div>
              </li>
              <li className="flex items-start">
                <FontAwesomeIcon icon={faMapMarkerAlt} className="w-5 h-5 mr-3 mt-1 flex-shrink-0" />
                <div>
                  <div className="font-medium">Location</div>
                  <div>123 Learning St, Education City</div>
                </div>
              </li>
            </ul>
            
            <div className="p-4 bg-gray-800/50 rounded-lg">
              <h4 className="text-white font-bold mb-2">Newsletter</h4>
              <p className="text-sm mb-3">Get learning tips and updates</p>
              <div className="flex">
                <input 
                  type="email" 
                  placeholder="Your email" 
                  className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white placeholder-gray-400"
                />
                <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-r-lg hover:opacity-90 transition-opacity font-medium">
                  Subscribe
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-8 border-t border-gray-800 text-center">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="mb-4 md:mb-0">
              © 2024 Easy Learn English. All rights reserved.
            </p>
            <div className="flex flex-wrap justify-center gap-6 text-sm">
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-white transition-colors">Cookie Policy</a>
              <a href="#" className="hover:text-white transition-colors">Accessibility</a>
              <a href="#" className="hover:text-white transition-colors">Sitemap</a>
            </div>
          </div>
          
          <div className="mt-6 text-xs text-gray-500">
            <p>IELTS® is a registered trademark of the University of Cambridge ESOL, the British Council, and IDP Education Australia.</p>
            <p className="mt-1">TOEFL® is a registered trademark of Educational Testing Service (ETS). This website is not endorsed or approved by ETS.</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;