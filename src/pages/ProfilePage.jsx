// src/pages/ProfilePage.jsx
import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const ProfilePage = () => {
  const { isDark } = useTheme();
  const { user, token } = useAuth();
  
  const [profileData, setProfileData] = useState(null);
  const [activeTab, setActiveTab] = useState('profile');
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    bio: '',
    country: '',
    language: '',
    timezone: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Fetch real profile data
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const userId = user?.id || localStorage.getItem('userId');
        
        if (!userId) {
          console.error('No user ID found');
          setLoading(false);
          return;
        }

        console.log('📱 Fetching profile for user:', userId);

        const response = await fetch(`https://englishapp-bf4s.onrender.com/api/profile/${userId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();
          
          if (data.success) {
            console.log('✅ Profile data received:', data.profile);
            setProfileData(data.profile);
            
            // Set form data for editing
            setFormData({
              name: data.profile.name || '',
              email: data.profile.email || '',
              phone: data.profile.phone || '',
              bio: data.profile.bio || '',
              country: data.profile.country || '',
              language: data.profile.language || 'English',
              timezone: data.profile.timezone || 'UTC'
            });
          } else {
            console.error('❌ API error:', data.message);
            createFallbackProfile();
          }
        } else {
          console.error('❌ Network error:', response.status);
          createFallbackProfile();
        }
      } catch (error) {
        console.error('❌ Error fetching profile:', error);
        createFallbackProfile();
      } finally {
        setLoading(false);
      }
    };

    // Fallback profile data
    const createFallbackProfile = () => {
      const fallbackProfile = {
        _id: user?.id || localStorage.getItem('userId'),
        name: user?.name || localStorage.getItem('userName') || 'User',
        email: user?.email || localStorage.getItem('userEmail') || '',
        role: user?.role || localStorage.getItem('userRole') || 'learner',
        profileImage: null,
        emailVerified: false,
        stats: {
          enrolledCourses: 0,
          completedCourses: 0,
          totalStudyTime: 0,
          averageProgress: 0,
          streak: 0
        },
        joinDate: new Date(),
        bio: '',
        phone: '',
        country: '',
        language: 'English',
        timezone: 'UTC',
        socialLinks: {},
        preferences: {}
      };
      
      setProfileData(fallbackProfile);
      setFormData({
        name: fallbackProfile.name,
        email: fallbackProfile.email,
        phone: fallbackProfile.phone,
        bio: fallbackProfile.bio,
        country: fallbackProfile.country,
        language: fallbackProfile.language,
        timezone: fallbackProfile.timezone
      });
    };

    if (user) {
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, [user, token]);

  // Handle save profile
  const handleSave = async () => {
    try {
      setSaving(true);
      const userId = user?.id || localStorage.getItem('userId');
      
      const response = await fetch(`https://englishapp-bf4s.onrender.com/api/profile/${userId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      
      if (data.success) {
        // Update local state
        setProfileData(prev => ({
          ...prev,
          ...formData
        }));
        
        // Update AuthContext user
        if (user) {
          // You might want to update user in context here
          console.log('✅ Profile updated successfully');
        }
        
        setEditing(false);
        alert('Profile updated successfully!');
      } else {
        alert(data.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('❌ Error updating profile:', error);
      alert('Error updating profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (profileData) {
      setFormData({
        name: profileData.name,
        email: profileData.email,
        phone: profileData.phone || '',
        bio: profileData.bio || '',
        country: profileData.country || '',
        language: profileData.language || 'English',
        timezone: profileData.timezone || 'UTC'
      });
    }
    setEditing(false);
  };

  // Handle password change
  const handlePasswordChange = async (currentPassword, newPassword) => {
    try {
      const userId = user?.id || localStorage.getItem('userId');
      
      const response = await fetch(`https://englishapp-bf4s.onrender.com/api/profile/${userId}/change-password`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });

      const data = await response.json();
      
      if (data.success) {
        alert('Password changed successfully!');
        return true;
      } else {
        alert(data.message || 'Failed to change password');
        return false;
      }
    } catch (error) {
      console.error('❌ Error changing password:', error);
      alert('Error changing password. Please try again.');
      return false;
    }
  };

  // Handle profile image upload
  const handleImageUpload = async (file) => {
    try {
      const formData = new FormData();
      formData.append('image', file);
      
      const userId = user?.id || localStorage.getItem('userId');
      
      const response = await fetch(`https://englishapp-bf4s.onrender.com/api/profile/${userId}/upload-image`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();
      
      if (data.success) {
        setProfileData(prev => ({
          ...prev,
          profileImage: data.profileImage
        }));
        alert('Profile image updated successfully!');
      } else {
        alert(data.message || 'Failed to upload image');
      }
    } catch (error) {
      console.error('❌ Error uploading image:', error);
      alert('Error uploading image. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 ${isDark ? 'dark' : ''}`}>
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 ${isDark ? 'dark' : ''}`}>
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Profile Not Found</h2>
            <p className="text-gray-600 dark:text-gray-400">Please log in to view your profile.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 ${isDark ? 'dark' : ''}`}>
      <div className="max-w-6xl mx-auto px-4 py-8">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            👤 User Profile
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your profile and account settings
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              {/* User Avatar & Basic Info */}
              <div className="text-center mb-6">
                <div className="relative w-24 h-24 mx-auto mb-4">
                  {profileData.profileImage ? (
                    <img
                      src={`https://englishapp-bf4s.onrender.com${profileData.profileImage}`}
                      alt={profileData.name}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                      {profileData.name.split(' ').map(n => n[0]).join('')}
                    </div>
                  )}
                  {editing && (
                    <button
                      onClick={() => document.getElementById('imageUpload').click()}
                      className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 transition-colors"
                    >
                      ✏️
                    </button>
                  )}
                  <input
                    id="imageUpload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files[0]) {
                        handleImageUpload(e.target.files[0]);
                      }
                    }}
                  />
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">{profileData.name}</h2>
                <p className="text-gray-600 dark:text-gray-400">{profileData.email}</p>
                <span className="inline-block mt-2 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-sm px-3 py-1 rounded-full">
                  {profileData.role}
                </span>
              </div>

              {/* Navigation */}
              <nav className="space-y-2">
                {[
                  { id: 'profile', label: 'Profile', icon: '👤' },
                  { id: 'security', label: 'Security', icon: '🔒' },
                  { id: 'notifications', label: 'Notifications', icon: '🔔' },
                  { id: 'preferences', label: 'Preferences', icon: '⚙️' },
                  { id: 'billing', label: 'Billing', icon: '💳' }
                ].map(item => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full text-left px-4 py-3 rounded-lg transition-colors flex items-center space-x-3 ${
                      activeTab === item.id
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <span className="text-lg">{item.icon}</span>
                    <span className="font-medium">{item.label}</span>
                  </button>
                ))}
              </nav>

              {/* Stats */}
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-600">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Quick Stats</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Courses Completed:</span>
                    <span className="font-medium text-gray-900 dark:text-white">{profileData.stats?.completedCourses || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Study Time:</span>
                    <span className="font-medium text-gray-900 dark:text-white">{profileData.stats?.totalStudyTime || 0}h</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Current Streak:</span>
                    <span className="font-medium text-green-600 dark:text-green-400">{profileData.stats?.streak || 0} days</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Average Progress:</span>
                    <span className="font-medium text-blue-600 dark:text-blue-400">{profileData.stats?.averageProgress || 0}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            
            {activeTab === 'profile' && (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Personal Information
                  </h3>
                  {!editing ? (
                    <button
                      onClick={() => setEditing(true)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Edit Profile
                    </button>
                  ) : (
                    <div className="flex space-x-2">
                      <button
                        onClick={handleSave}
                        disabled={saving}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
                      >
                        {saving ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            <span>Saving...</span>
                          </>
                        ) : (
                          <span>Save Changes</span>
                        )}
                      </button>
                      <button
                        onClick={handleCancel}
                        className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Full Name
                    </label>
                    {editing ? (
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                      />
                    ) : (
                      <p className="text-gray-900 dark:text-white">{profileData.name}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email Address
                    </label>
                    {editing ? (
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        disabled // معمولاً ایمیل قابل تغییر نیست
                      />
                    ) : (
                      <p className="text-gray-900 dark:text-white">{profileData.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Phone Number
                    </label>
                    {editing ? (
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                      />
                    ) : (
                      <p className="text-gray-900 dark:text-white">{profileData.phone || 'Not provided'}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Country
                    </label>
                    {editing ? (
                      <input
                        type="text"
                        value={formData.country}
                        onChange={(e) => setFormData({...formData, country: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                      />
                    ) : (
                      <p className="text-gray-900 dark:text-white">{profileData.country || 'Not provided'}</p>
                    )}
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Bio
                    </label>
                    {editing ? (
                      <textarea
                        value={formData.bio}
                        onChange={(e) => setFormData({...formData, bio: e.target.value})}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        placeholder="Tell us about yourself..."
                      />
                    ) : (
                      <p className="text-gray-900 dark:text-white">{profileData.bio || 'No bio yet'}</p>
                    )}
                  </div>
                </div>

                {/* Additional Info */}
                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-600">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Additional Information</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600 dark:text-gray-400">Member Since</p>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {new Date(profileData.joinDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600 dark:text-gray-400">Language</p>
                      <p className="font-medium text-gray-900 dark:text-white">{profileData.language || 'English'}</p>
                    </div>
                    <div>
                      <p className="text-gray-600 dark:text-gray-400">Timezone</p>
                      <p className="font-medium text-gray-900 dark:text-white">{profileData.timezone || 'UTC'}</p>
                    </div>
                    <div>
                      <p className="text-gray-600 dark:text-gray-400">User ID</p>
                      <p className="font-medium text-gray-900 dark:text-white font-mono text-xs">{profileData._id}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                  🔒 Security Settings
                </h3>
                <div className="space-y-6">
                  <div className="flex justify-between items-center p-4 border border-gray-200 dark:border-gray-600 rounded-lg">
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">Password</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Change your account password</p>
                    </div>
                    <button 
                      onClick={() => {
                        const currentPassword = prompt('Enter current password:');
                        const newPassword = prompt('Enter new password:');
                        const confirmPassword = prompt('Confirm new password:');
                        
                        if (newPassword !== confirmPassword) {
                          alert('Passwords do not match!');
                          return;
                        }
                        
                        if (newPassword.length < 6) {
                          alert('Password must be at least 6 characters!');
                          return;
                        }
                        
                        handlePasswordChange(currentPassword, newPassword);
                      }}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Change Password
                    </button>
                  </div>

                  <div className="flex justify-between items-center p-4 border border-gray-200 dark:border-gray-600 rounded-lg">
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">Two-Factor Authentication</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Add an extra layer of security</p>
                    </div>
                    <button className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors">
                      Enable 2FA
                    </button>
                  </div>

                  <div className="flex justify-between items-center p-4 border border-gray-200 dark:border-gray-600 rounded-lg">
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">Login Activity</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">View recent login attempts</p>
                    </div>
                    <button className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors">
                      View Activity
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* سایر تب‌ها (Notifications, Preferences, Billing) */}
            {/* کدهای موجود را حفظ کنید، فقط API calls اضافه کنید */}
            
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;

