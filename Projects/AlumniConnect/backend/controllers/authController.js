const bcrypt = require('bcryptjs');
const generateToken = require('../utils/generateToken');
const connectDB = require('../config/db');
const supabase = connectDB.supabase;

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role, batch, department } = req.body;

    // Check if user already exists
    const { data: userExists, error: checkError } = await supabase
      .from('users')
      .select('id')
      .eq('email', email.toLowerCase())
      .maybeSingle();

    if (checkError) {
      return next(checkError);
    }

    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email address',
      });
    }

    // Validation for alumni
    const resolvedRole = role || 'student';
    if (resolvedRole === 'alumni') {
      if (!batch || !department) {
        return res.status(400).json({
          success: false,
          message: 'Alumni registration requires batch and department fields',
        });
      }
    }

    // Split name into first and last name
    const nameParts = (name || '').trim().split(' ');
    const first_name = nameParts[0] || 'User';
    const last_name = nameParts.slice(1).join(' ') || '';

    // Encrypt password
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    // Setup enum roles: student -> STUDENT, alumni -> ALUMNI, admin -> ADMIN
    const upperRole = resolvedRole.toUpperCase();

    // Students are auto-verified, alumni require admin approval
    const is_verified = (resolvedRole === 'student');

    // Create the user
    const { data: user, error: createError } = await supabase
      .from('users')
      .insert({
        email: email.toLowerCase(),
        password_hash,
        role: upperRole,
        first_name,
        last_name,
        is_verified
      })
      .select('*')
      .single();

    if (createError) {
      return next(createError);
    }

    // If role is alumni, create their initial profile card
    if (resolvedRole === 'alumni') {
      const { error: profileError } = await supabase
        .from('alumni_profiles')
        .insert({
          user_id: user.id,
          batch_year: parseInt(batch, 10) || new Date().getFullYear(),
          department,
          current_company: req.body.company || '',
          job_title: req.body.jobTitle || '',
          skills: [],
          linkedin_url: '',
          github_url: '',
          is_mentoring_available: false
        });

      if (profileError) {
        return next(profileError);
      }
    }

    // Generate token
    const token = generateToken(user.id, resolvedRole);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user.id,
        name: `${user.first_name} ${user.last_name}`.trim(),
        email: user.email,
        role: resolvedRole,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate email & password inputs
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an email and password',
      });
    }

    // Check for user
    const { data: user, error: fetchError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email.toLowerCase())
      .maybeSingle();

    if (fetchError) {
      return next(fetchError);
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid login credentials',
      });
    }

    // Check if password matches
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid login credentials',
      });
    }

    const resolvedRole = user.role.toLowerCase();

    // Generate token
    const token = generateToken(user.id, resolvedRole);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user.id,
        name: `${user.first_name} ${user.last_name}`.trim(),
        email: user.email,
        role: resolvedRole,
      },
    });
  } catch (error) {
    next(error);
  }
};
