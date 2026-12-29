// src/pages/SettingsPage.jsx
import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const SettingsPage = () => {
  const { isDark, toggleTheme } = useTheme();
  const { user, token } = useAuth();
  
  const [settings, setSettings] = useState({
    language: 'english',
    timezone: 'UTC',
    dateFormat: 'MM/DD/YYYY',
    autoPlay: true,
    downloadQuality: 'high',
    closedCaptions: true,
    playbackSpeed: '1.0',
    darkMode: false,
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    newsletter: true,
    privacy: {
      profileVisibility: 'public',
      showEmail: false,
      showPhone: false,
      allowMessages: true
    }
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Fetch user settings
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const userId = user?.id || localStorage.getItem('userId');
        
        if (!userId) {
          console.log('No user ID found');
          setLoading(false);
          return;
        }

        console.log('⚙️ Fetching settings for user:', userId);

        const response = await fetch(`https://englishapp-bf4s.onrender.com/api/settings/${userId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();
          
          if (data.success) {
            console.log('✅ Settings data received:', data.settings);
            setSettings(prev => ({
              ...prev,
              ...data.settings,
              darkMode: data.settings.darkMode || isDark
            }));
          } else {
            console.error('❌ API error:', data.message);
          }
        } else {
          console.error('❌ Network error:', response.status);
        }
      } catch (error) {
        console.error('❌ Error fetching settings:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchSettings();
    } else {
      setLoading(false);
    }
  }, [user, token, isDark]);

  // Handle setting change
  const handleSettingChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
    
    // Auto-save for theme changes
    if (key === 'darkMode') {
      toggleTheme();
      saveSettings({ ...settings, darkMode: value });
    }
  };

  // Handle nested setting change
  const handleNestedChange = (parentKey, childKey, value) => {
    setSettings(prev => ({
      ...prev,
      [parentKey]: {
        ...prev[parentKey],
        [childKey]: value
      }
    }));
  };

  // Save settings to API
  const saveSettings = async (settingsToSave = null) => {
    try {
      setSaving(true);
      const userId = user?.id || localStorage.getItem('userId');
      const settingsData = settingsToSave || settings;
      
      console.log('💾 Saving settings:', settingsData);

      const response = await fetch(`https://englishapp-bf4s.onrender.com/api/settings/${userId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(settingsData)
      });

      const data = await response.json();
      
      if (data.success) {
        console.log('✅ Settings saved successfully');
        return true;
      } else {
        console.error('❌ Save failed:', data.message);
        return false;
      }
    } catch (error) {
      console.error('❌ Error saving settings:', error);
      return false;
    } finally {
      setSaving(false);
    }
  };

  // Reset settings
  const resetSettings = async () => {
    if (window.confirm('Are you sure you want to reset all settings to default?')) {
      try {
        const userId = user?.id || localStorage.getItem('userId');
        
        const response = await fetch(`https://englishapp-bf4s.onrender.com/api/settings/${userId}/reset`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        const data = await response.json();
        
        if (data.success) {
          setSettings({
            language: 'english',
            timezone: 'UTC',
            dateFormat: 'MM/DD/YYYY',
            autoPlay: true,
            downloadQuality: 'high',
            closedCaptions: true,
            playbackSpeed: '1.0',
            darkMode: isDark,
            emailNotifications: true,
            pushNotifications: true,
            smsNotifications: false,
            newsletter: true,
            privacy: {
              profileVisibility: 'public',
              showEmail: false,
              showPhone: false,
              allowMessages: true
            }
          });
          alert('Settings reset to defaults!');
        } else {
          alert(data.message || 'Failed to reset settings');
        }
      } catch (error) {
        console.error('❌ Reset settings error:', error);
        alert('Error resetting settings. Please try again.');
      }
    }
  };

  // Handle save all
  const handleSaveAll = async () => {
    const saved = await saveSettings();
    if (saved) {
      alert('All settings saved successfully!');
    } else {
      alert('Failed to save settings. Please try again.');
    }
  };

  // Export settings
  const exportSettings = () => {
    const dataStr = JSON.stringify(settings, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `settings-${user?.id || 'user'}-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  // Import settings
  const importSettings = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedSettings = JSON.parse(e.target.result);
        setSettings(prev => ({
          ...prev,
          ...importedSettings
        }));
        alert('Settings imported successfully! Click "Save All Changes" to apply.');
      } catch (error) {
        alert('Invalid settings file format.');
      }
    };
    reader.readAsText(file);
  };

  if (loading) {
    return (
      <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 ${isDark ? 'dark' : ''}`}>
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading settings...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 ${isDark ? 'dark' : ''}`}>
      <div className="max-w-4xl mx-auto px-4 py-8">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            ⚙️ Settings
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Customize your learning experience
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Settings Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <nav className="space-y-2">
                {[
                  { id: 'general', label: 'General', icon: '⚙️' },
                  { id: 'video', label: 'Video & Audio', icon: '🎬' },
                  { id: 'privacy', label: 'Privacy', icon: '🔒' },
                  { id: 'notifications', label: 'Notifications', icon: '🔔' },
                  { id: 'accessibility', label: 'Accessibility', icon: '♿' },
                  { id: 'advanced', label: 'Advanced', icon: '🔧' }
                ].map(item => (
                  <button
                    key={item.id}
                    className="w-full text-left px-4 py-3 rounded-lg transition-colors flex items-center space-x-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <span className="text-lg">{item.icon}</span>
                    <span className="font-medium">{item.label}</span>
                  </button>
                ))}
              </nav>

              {/* Quick Actions */}
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-600">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Quick Actions</h3>
                <div className="space-y-2">
                  <button
                    onClick={resetSettings}
                    className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm flex items-center justify-center space-x-2"
                  >
                    <span>🔄</span>
                    <span>Reset to Defaults</span>
                  </button>
                  
                  <button 
                    onClick={exportSettings}
                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm flex items-center justify-center space-x-2"
                  >
                    <span>📤</span>
                    <span>Export Settings</span>
                  </button>
                  
                  <label className="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm flex items-center justify-center space-x-2 cursor-pointer">
                    <span>📥</span>
                    <span>Import Settings</span>
                    <input
                      type="file"
                      accept=".json"
                      className="hidden"
                      onChange={importSettings}
                    />
                  </label>
                </div>
              </div>
              
              {/* User Info */}
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-600">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Account Info</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  User ID: <span className="font-mono text-xs">{user?.id || 'N/A'}</span>
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Last updated: {new Date().toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>

          {/* Settings Content */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              
              {/* General Settings */}
              <div className="mb-8">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                  🌍 General Settings
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Language
                    </label>
                    <select
                      value={settings.language}
                      onChange={(e) => handleSettingChange('language', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    >
                      <option value="english">English</option>
                      <option value="spanish">Spanish</option>
                      <option value="french">French</option>
                      <option value="german">German</option>
                      <option value="arabic">Arabic</option>
                      <option value="persian">Persian</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Timezone
                    </label>
                    <select
                      value={settings.timezone}
                      onChange={(e) => handleSettingChange('timezone', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    >
                      <option value="UTC">UTC</option>
                      <option value="EST">Eastern Time (EST)</option>
                      <option value="PST">Pacific Time (PST)</option>
                      <option value="CET">Central European Time (CET)</option>
                      <option value="IST">India Standard Time (IST)</option>
                      <option value="IRST">Iran Standard Time (IRST)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Date Format
                    </label>
                    <select
                      value={settings.dateFormat}
                      onChange={(e) => handleSettingChange('dateFormat', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    >
                      <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                      <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                      <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                      <option value="YYYY/MM/DD">YYYY/MM/DD</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Video & Audio Settings */}
              <div className="mb-8">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                  🎬 Video & Audio Settings
                </h3>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Auto-play Videos
                      </label>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Automatically play next video in course
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={settings.autoPlay}
                        onChange={(e) => handleSettingChange('autoPlay', e.target.checked)}
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  <div className="flex justify-between items-center">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Closed Captions
                      </label>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Show subtitles for video content
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={settings.closedCaptions}
                        onChange={(e) => handleSettingChange('closedCaptions', e.target.checked)}
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Download Quality
                    </label>
                    <select
                      value={settings.downloadQuality}
                      onChange={(e) => handleSettingChange('downloadQuality', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    >
                      <option value="low">Low (480p)</option>
                      <option value="medium">Medium (720p)</option>
                      <option value="high">High (1080p)</option>
                      <option value="ultra">Ultra (4K)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Playback Speed
                    </label>
                    <select
                      value={settings.playbackSpeed}
                      onChange={(e) => handleSettingChange('playbackSpeed', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    >
                      <option value="0.5">0.5x</option>
                      <option value="0.75">0.75x</option>
                      <option value="1.0">1.0x (Normal)</option>
                      <option value="1.25">1.25x</option>
                      <option value="1.5">1.5x</option>
                      <option value="2.0">2.0x</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Privacy Settings */}
              <div className="mb-8">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                  🔒 Privacy Settings
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Profile Visibility
                    </label>
                    <select
                      value={settings.privacy.profileVisibility}
                      onChange={(e) => handleNestedChange('privacy', 'profileVisibility', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    >
                      <option value="public">Public</option>
                      <option value="private">Private</option>
                      <option value="friends">Friends Only</option>
                    </select>
                  </div>

                  <div className="flex justify-between items-center">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Show Email Address
                      </label>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Allow others to see your email
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={settings.privacy.showEmail}
                        onChange={(e) => handleNestedChange('privacy', 'showEmail', e.target.checked)}
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  <div className="flex justify-between items-center">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Allow Messages
                      </label>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Allow other users to message you
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={settings.privacy.allowMessages}
                        onChange={(e) => handleNestedChange('privacy', 'allowMessages', e.target.checked)}
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                </div>
              </div>

              {/* Theme Settings */}
              <div className="mb-8">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                  🎨 Appearance
                </h3>
                
                <div className="flex justify-between items-center p-4 border border-gray-200 dark:border-gray-600 rounded-lg">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Dark Mode
                    </label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Switch between light and dark themes
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={settings.darkMode}
                      onChange={(e) => handleSettingChange('darkMode', e.target.checked)}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>

              {/* Notification Settings */}
              <div className="mb-8">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                  🔔 Notifications
                </h3>
                
                <div className="space-y-4">
                  {[
                    { key: 'emailNotifications', label: 'Email Notifications', description: 'Receive course updates via email' },
                    { key: 'pushNotifications', label: 'Push Notifications', description: 'Get instant notifications on your device' },
                    { key: 'smsNotifications', label: 'SMS Alerts', description: 'Important alerts via text message' },
                    { key: 'newsletter', label: 'Newsletter', description: 'Receive updates and offers' }
                  ].map((notif) => (
                    <div key={notif.key} className="flex justify-between items-center p-4 border border-gray-200 dark:border-gray-600 rounded-lg">
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white">{notif.label}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{notif.description}</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          className="sr-only peer" 
                          checked={settings[notif.key]}
                          onChange={(e) => handleSettingChange(notif.key, e.target.checked)}
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Save Button */}
              <div className="flex justify-end space-x-4">
                <button
                  onClick={resetSettings}
                  className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold"
                >
                  Reset All
                </button>
                <button 
                  onClick={handleSaveAll}
                  disabled={saving}
                  className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold flex items-center space-x-2"
                >
                  {saving ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>💾 Save All Changes</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;

// // src/pages/SettingsPage.jsx
// import React, { useState } from 'react';
// import { useTheme } from '../context/ThemeContext';

// const SettingsPage = () => {
//   const { isDark, toggleTheme } = useTheme();
  
//   const [settings, setSettings] = useState({
//     language: 'english',
//     timezone: 'UTC',
//     dateFormat: 'MM/DD/YYYY',
//     autoPlay: true,
//     downloadQuality: 'high',
//     closedCaptions: true,
//     playbackSpeed: '1.0'
//   });

//   const handleSettingChange = (key, value) => {
//     setSettings(prev => ({
//       ...prev,
//       [key]: value
//     }));
//   };

//   const resetSettings = () => {
//     setSettings({
//       language: 'english',
//       timezone: 'UTC',
//       dateFormat: 'MM/DD/YYYY',
//       autoPlay: true,
//       downloadQuality: 'high',
//       closedCaptions: true,
//       playbackSpeed: '1.0'
//     });
//     alert('Settings reset to defaults!');
//   };

//   return (
//     <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 ${isDark ? 'dark' : ''}`}>
//       <div className="max-w-4xl mx-auto px-4 py-8">
        
//         {/* Header */}
//         <div className="mb-8">
//           <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
//             ⚙️ Settings
//           </h1>
//           <p className="text-gray-600 dark:text-gray-400">
//             Customize your learning experience
//           </p>
//         </div>

//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
//           {/* Settings Navigation */}
//           <div className="lg:col-span-1">
//             <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
//               <nav className="space-y-2">
//                 {[
//                   { id: 'general', label: 'General', icon: '⚙️' },
//                   { id: 'video', label: 'Video & Audio', icon: '🎬' },
//                   { id: 'privacy', label: 'Privacy', icon: '🔒' },
//                   { id: 'accessibility', label: 'Accessibility', icon: '♿' },
//                   { id: 'advanced', label: 'Advanced', icon: '🔧' }
//                 ].map(item => (
//                   <button
//                     key={item.id}
//                     className="w-full text-left px-4 py-3 rounded-lg transition-colors flex items-center space-x-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
//                   >
//                     <span className="text-lg">{item.icon}</span>
//                     <span className="font-medium">{item.label}</span>
//                   </button>
//                 ))}
//               </nav>

//               {/* Quick Actions */}
//               <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-600">
//                 <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Quick Actions</h3>
//                 <div className="space-y-2">
//                   <button
//                     onClick={resetSettings}
//                     className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
//                   >
//                     Reset to Defaults
//                   </button>
//                   <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm">
//                     Export Settings
//                   </button>
//                   <button className="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm">
//                     Import Settings
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Settings Content */}
//           <div className="lg:col-span-2">
//             <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              
//               {/* General Settings */}
//               <div className="mb-8">
//                 <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
//                   🌍 General Settings
//                 </h3>
                
//                 <div className="space-y-4">
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
//                       Language
//                     </label>
//                     <select
//                       value={settings.language}
//                       onChange={(e) => handleSettingChange('language', e.target.value)}
//                       className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
//                     >
//                       <option value="english">English</option>
//                       <option value="spanish">Spanish</option>
//                       <option value="french">French</option>
//                       <option value="german">German</option>
//                       <option value="arabic">Arabic</option>
//                     </select>
//                   </div>

//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
//                       Timezone
//                     </label>
//                     <select
//                       value={settings.timezone}
//                       onChange={(e) => handleSettingChange('timezone', e.target.value)}
//                       className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
//                     >
//                       <option value="UTC">UTC</option>
//                       <option value="EST">Eastern Time (EST)</option>
//                       <option value="PST">Pacific Time (PST)</option>
//                       <option value="CET">Central European Time (CET)</option>
//                       <option value="IST">India Standard Time (IST)</option>
//                     </select>
//                   </div>

//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
//                       Date Format
//                     </label>
//                     <select
//                       value={settings.dateFormat}
//                       onChange={(e) => handleSettingChange('dateFormat', e.target.value)}
//                       className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
//                     >
//                       <option value="MM/DD/YYYY">MM/DD/YYYY</option>
//                       <option value="DD/MM/YYYY">DD/MM/YYYY</option>
//                       <option value="YYYY-MM-DD">YYYY-MM-DD</option>
//                     </select>
//                   </div>
//                 </div>
//               </div>

//               {/* Video & Audio Settings */}
//               <div className="mb-8">
//                 <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
//                   🎬 Video & Audio Settings
//                 </h3>
                
//                 <div className="space-y-4">
//                   <div className="flex justify-between items-center">
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
//                         Auto-play Videos
//                       </label>
//                       <p className="text-sm text-gray-600 dark:text-gray-400">
//                         Automatically play next video in course
//                       </p>
//                     </div>
//                     <label className="relative inline-flex items-center cursor-pointer">
//                       <input 
//                         type="checkbox" 
//                         className="sr-only peer" 
//                         checked={settings.autoPlay}
//                         onChange={(e) => handleSettingChange('autoPlay', e.target.checked)}
//                       />
//                       <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
//                     </label>
//                   </div>

//                   <div className="flex justify-between items-center">
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
//                         Closed Captions
//                       </label>
//                       <p className="text-sm text-gray-600 dark:text-gray-400">
//                         Show subtitles for video content
//                       </p>
//                     </div>
//                     <label className="relative inline-flex items-center cursor-pointer">
//                       <input 
//                         type="checkbox" 
//                         className="sr-only peer" 
//                         checked={settings.closedCaptions}
//                         onChange={(e) => handleSettingChange('closedCaptions', e.target.checked)}
//                       />
//                       <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
//                     </label>
//                   </div>

//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
//                       Download Quality
//                     </label>
//                     <select
//                       value={settings.downloadQuality}
//                       onChange={(e) => handleSettingChange('downloadQuality', e.target.value)}
//                       className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
//                     >
//                       <option value="low">Low (480p)</option>
//                       <option value="medium">Medium (720p)</option>
//                       <option value="high">High (1080p)</option>
//                       <option value="ultra">Ultra (4K)</option>
//                     </select>
//                   </div>

//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
//                       Playback Speed
//                     </label>
//                     <select
//                       value={settings.playbackSpeed}
//                       onChange={(e) => handleSettingChange('playbackSpeed', e.target.value)}
//                       className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
//                     >
//                       <option value="0.5">0.5x</option>
//                       <option value="0.75">0.75x</option>
//                       <option value="1.0">1.0x (Normal)</option>
//                       <option value="1.25">1.25x</option>
//                       <option value="1.5">1.5x</option>
//                       <option value="2.0">2.0x</option>
//                     </select>
//                   </div>
//                 </div>
//               </div>

//               {/* Theme Settings */}
//               <div className="mb-8">
//                 <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
//                   🎨 Appearance
//                 </h3>
                
//                 <div className="flex justify-between items-center p-4 border border-gray-200 dark:border-gray-600 rounded-lg">
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
//                       Dark Mode
//                     </label>
//                     <p className="text-sm text-gray-600 dark:text-gray-400">
//                       Switch between light and dark themes
//                     </p>
//                   </div>
//                   <label className="relative inline-flex items-center cursor-pointer">
//                     <input 
//                       type="checkbox" 
//                       className="sr-only peer" 
//                       checked={isDark}
//                       onChange={toggleTheme}
//                     />
//                     <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
//                   </label>
//                 </div>
//               </div>

//               {/* Save Button */}
//               <div className="flex justify-end">
//                 <button className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold">
//                   Save All Changes
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default SettingsPage;