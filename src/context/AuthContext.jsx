//src/context/AuthContext.jsx
import { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Helper function to normalize user object (handle both _id and id)
  const normalizeUser = (userData) => {
    if (!userData) return null;
    return {
      ...userData,
      id: userData._id || userData.id,
      _id: userData._id || userData.id
    };
  };

  // Check auth status on mount
  useEffect(() => {
    checkAuthStatus();
    
    // Listen for manual auth updates
    const handleAuthUpdate = (event) => {
      if (event.detail && event.detail.user && event.detail.token) {
        const normalizedUser = normalizeUser(event.detail.user);
        setUser(normalizedUser);
        setToken(event.detail.token);
        localStorage.setItem('token', event.detail.token);
        localStorage.setItem('userId', normalizedUser.id);
        localStorage.setItem('userRole', normalizedUser.role);
        localStorage.setItem('userName', normalizedUser.name);
        localStorage.setItem('userEmail', normalizedUser.email);
      }
    };
    
    window.addEventListener('authUpdate', handleAuthUpdate);
    return () => window.removeEventListener('authUpdate', handleAuthUpdate);
  }, []);

  const checkAuthStatus = async () => {
    const storedToken = localStorage.getItem('token');
    const storedUserId = localStorage.getItem('userId');
    
    console.log('🔍 Checking auth status...');
    console.log('🔍 Stored token exists:', !!storedToken);
    console.log('🔍 Stored userId:', storedUserId);
    
    if (storedToken && storedUserId) {
      try {
        console.log('🟡 Verifying token with backend...');
        
        const response = await fetch(`https://englishapp-bf4s.onrender.com/api/auth/me`, {
          headers: {
            'Authorization': `Bearer ${storedToken}`,
            'Content-Type': 'application/json'
          }
        });
        
        console.log('🟡 Auth check response status:', response.status);
        
        if (response.ok) {
          const data = await response.json();
          console.log('✅ Auth check successful:', data);
          
          if (data.user) {
            const normalizedUser = normalizeUser(data.user);
            setUser(normalizedUser);
            setToken(storedToken);
            console.log('✅ User restored:', normalizedUser);
          } else {
            console.warn('⚠️ No user data in response, logging out');
            logout();
          }
        } else {
          console.warn('⚠️ Auth check failed with status:', response.status);
          logout();
        }
      } catch (error) {
        console.error('❌ Auth check error:', error);
        logout();
      }
    } else {
      console.log('🔍 No stored auth data');
    }
    setLoading(false);
  };

  const login = async (email, password) => {
    try {
      console.log('🟡 Sending login request to:', 'https://englishapp-bf4s.onrender.com/api/auth/login');
      
      const response = await fetch('https://englishapp-bf4s.onrender.com/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      console.log('🔑 Login response:', data);

      if (data.success) {
        const normalizedUser = normalizeUser(data.user);
        
        // Store in localStorage
        localStorage.setItem('token', data.token);
        localStorage.setItem('userId', normalizedUser.id);
        localStorage.setItem('userRole', normalizedUser.role);
        localStorage.setItem('userName', normalizedUser.name);
        localStorage.setItem('userEmail', normalizedUser.email);
        
        // Update state
        setToken(data.token);
        setUser(normalizedUser);
        
        console.log('✅ Login successful, user:', normalizedUser);
        console.log('✅ User role:', normalizedUser.role);
        
        return { success: true, user: normalizedUser };
      } else {
        return { success: false, message: data.message };
      }
    } catch (error) {
      console.error('❌ Login network error:', error);
      return { success: false, message: 'Network error. Please check your connection.' };
    }
  };

  const loginWithResetCode = async (email, code) => {
    try {
      console.log('🟡 Sending reset code login request...');
      
      const response = await fetch('https://englishapp-bf4s.onrender.com/api/auth/verify-reset-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, code }),
      });

      const data = await response.json();
      console.log('🔑 Reset code login response:', data);

      if (data.success) {
        const normalizedUser = normalizeUser(data.user);
        
        // Store in localStorage
        localStorage.setItem('token', data.token);
        localStorage.setItem('userId', normalizedUser.id);
        localStorage.setItem('userRole', normalizedUser.role);
        localStorage.setItem('userName', normalizedUser.name);
        localStorage.setItem('userEmail', normalizedUser.email);
        
        // Update state
        setToken(data.token);
        setUser(normalizedUser);
        
        console.log('✅ Reset code login successful, user:', normalizedUser);
        console.log('✅ User role:', normalizedUser.role);
        
        return { success: true, user: normalizedUser };
      } else {
        return { success: false, message: data.message };
      }
    } catch (error) {
      console.error('❌ Reset code login error:', error);
      return { success: false, message: 'Network error. Please check your connection.' };
    }
  };

  const signup = async (userData) => {
    try {
      console.log('🟡 Sending signup request to:', 'https://englishapp-bf4s.onrender.com/api/auth/register');
      
      const response = await fetch('https://englishapp-bf4s.onrender.com/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      const data = await response.json();
      console.log('📝 Signup response:', data);

      if (data.success) {
        const normalizedUser = normalizeUser(data.user);
        
        // Store in localStorage
        localStorage.setItem('token', data.token);
        localStorage.setItem('userId', normalizedUser.id);
        localStorage.setItem('userRole', normalizedUser.role);
        localStorage.setItem('userName', normalizedUser.name);
        localStorage.setItem('userEmail', normalizedUser.email);
        
        // Update state
        setToken(data.token);
        setUser(normalizedUser);
        
        console.log('✅ Signup successful, user:', normalizedUser);
        
        return { success: true, user: normalizedUser };
      } else {
        return { success: false, message: data.message };
      }
    } catch (error) {
      console.error('❌ Signup network error:', error);
      return { success: false, message: 'Network error. Please check your connection.' };
    }
  };

  const logout = () => {
    console.log('🟡 Logging out...');
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    setToken(null);
    setUser(null);
    console.log('✅ Logged out successfully');
  };

  const updateAuthManually = (userData, userToken) => {
    const normalizedUser = normalizeUser(userData);
    setUser(normalizedUser);
    setToken(userToken);
    localStorage.setItem('token', userToken);
    localStorage.setItem('userId', normalizedUser.id);
    localStorage.setItem('userRole', normalizedUser.role);
    localStorage.setItem('userName', normalizedUser.name);
    localStorage.setItem('userEmail', normalizedUser.email);
    
    // Dispatch event for other components
    const event = new CustomEvent('authUpdate', {
      detail: { user: normalizedUser, token: userToken }
    });
    window.dispatchEvent(event);
    
    console.log('✅ Auth updated manually:', normalizedUser);
  };

  const value = {
    user,
    token,
    loading,
    login,
    loginWithResetCode,
    signup,
    logout,
    checkAuthStatus,
    updateAuthManually,
    isAuthenticated: !!token && !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}




