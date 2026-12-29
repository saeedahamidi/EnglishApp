const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    console.log('🔐 Auth middleware - Token received:', token ? 'Yes (first 20 chars: ' + token.substring(0, 20) + '...)' : 'No');
    
    if (!token) {
      console.log('❌ No token provided');
      return res.status(401).json({
        success: false,
        message: 'No token provided, authorization denied'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('🔑 Decoded token:', decoded);
    
    // Get user ID from token (check both possible field names)
    const userId = decoded.userId || decoded.id || decoded._id;
    
    if (!userId) {
      console.log('❌ No user ID in token');
      return res.status(401).json({
        success: false,
        message: 'Invalid token structure'
      });
    }
    
    const user = await User.findById(userId).select('-password');
    
    if (!user) {
      console.log('❌ User not found for ID:', userId);
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    // Attach user to request
    req.user = {
      _id: user._id,
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    };
    
    console.log('✅ Auth successful for user:', req.user._id, 'Role:', req.user.role);
    next();
  } catch (error) {
    console.error('❌ Auth middleware error:', error.message);
    res.status(401).json({
      success: false,
      message: 'Token is not valid',
      error: error.message
    });
  }
};

module.exports = { auth };

