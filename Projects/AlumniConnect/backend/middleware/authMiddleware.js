const jwt = require('jsonwebtoken');
const connectDB = require('../config/db');
const supabase = connectDB.supabase;

// Protect routes - validates JWT and sets req.user
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'super_secret_alumni_connect_key_12345'
      );

      // Get user from Supabase, excluding password_hash
      const { data: user, error } = await supabase
        .from('users')
        .select('id, email, role, first_name, last_name, avatar_url, is_verified, created_at, updated_at')
        .eq('id', decoded.id)
        .single();

      if (error || !user) {
        return res.status(401).json({
          success: false,
          message: 'Not authorized, user not found',
        });
      }

      // Map Supabase fields to the req.user object expected by the controllers
      req.user = {
        id: user.id,
        _id: user.id, // For backward compatibility
        name: `${user.first_name} ${user.last_name}`.trim(),
        email: user.email,
        role: user.role.toLowerCase(), // Map enum 'ADMIN'/'ALUMNI'/'STUDENT' to 'admin'/'alumni'/'student'
        is_verified: user.is_verified,
        avatar_url: user.avatar_url,
      };

      next();
    } catch (error) {
      console.error('Token verification error:', error.message);
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token failed',
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token provided',
    });
  }
};

// Restrict routes to specific user roles
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user ? req.user.role : 'unauthorized'}' is not authorized to access this route`,
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
