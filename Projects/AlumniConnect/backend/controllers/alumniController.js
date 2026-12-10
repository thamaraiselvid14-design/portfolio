const connectDB = require('../config/db');
const supabase = connectDB.supabase;

// Helper to map Supabase alumni profile data to the model format expected by the frontend/controllers
const mapAlumniProfile = (profile) => {
  if (!profile) return null;
  return {
    _id: profile.id,
    id: profile.id,
    userId: profile.users ? {
      _id: profile.users.id || profile.user_id,
      id: profile.users.id || profile.user_id,
      name: `${profile.users.first_name || ''} ${profile.users.last_name || ''}`.trim(),
      email: profile.users.email,
      role: (profile.users.role || 'ALUMNI').toLowerCase(),
      avatar_url: profile.users.avatar_url,
    } : null,
    batch: String(profile.batch_year),
    department: profile.department,
    company: profile.current_company || '',
    jobTitle: profile.job_title || '',
    location: '', // Omitted in docs/architecture.md, returned empty to maintain API contract
    bio: '',      // Omitted in docs/architecture.md, returned empty to maintain API contract
    skills: profile.skills || [],
    linkedin_url: profile.linkedin_url || '',
    github_url: profile.github_url || '',
    is_mentoring_available: profile.is_mentoring_available || false,
  };
};

// @desc    Get all alumni profiles (with search and filters)
// @route   GET /api/alumni
// @access  Private
exports.getAlumni = async (req, res, next) => {
  try {
    const { batch, department, search } = req.query;

    // Build the query using users!inner to filter parent records based on child users fields if search is used
    let query = supabase
      .from('alumni_profiles')
      .select('*, users!inner(id, first_name, last_name, email, role, avatar_url)');

    if (batch) {
      query = query.eq('batch_year', parseInt(batch, 10));
    }

    if (department) {
      query = query.ilike('department', `%${department}%`);
    }

    if (search) {
      // Search matching users first_name/last_name, or company, or jobTitle
      const searchTerm = `%${search}%`;
      query = query.or(`current_company.ilike.${searchTerm},job_title.ilike.${searchTerm},users.first_name.ilike.${searchTerm},users.last_name.ilike.${searchTerm}`);
    }

    const { data: alumniList, error } = await query;

    if (error) {
      return next(error);
    }

    const mappedAlumni = (alumniList || []).map(mapAlumniProfile);

    res.status(200).json({
      success: true,
      count: mappedAlumni.length,
      data: mappedAlumni,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single alumni profile
// @route   GET /api/alumni/:id
// @access  Private
exports.getAlumniById = async (req, res, next) => {
  try {
    const { data: alumni, error } = await supabase
      .from('alumni_profiles')
      .select('*, users(id, first_name, last_name, email, role, avatar_url)')
      .eq('id', req.params.id)
      .maybeSingle();

    if (error || !alumni) {
      return res.status(404).json({
        success: false,
        message: 'Alumni profile not found',
      });
    }

    res.status(200).json({
      success: true,
      data: mapAlumniProfile(alumni),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update alumni profile
// @route   PUT /api/alumni/:id
// @access  Private
exports.updateAlumni = async (req, res, next) => {
  try {
    // 1. Find profile first to check authorization
    const { data: alumni, error: fetchError } = await supabase
      .from('alumni_profiles')
      .select('*')
      .eq('id', req.params.id)
      .maybeSingle();

    if (fetchError || !alumni) {
      return res.status(404).json({
        success: false,
        message: 'Alumni profile not found',
      });
    }

    // Ensure user is profile owner or admin
    if (alumni.user_id.toString() !== req.user.id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this profile',
      });
    }

    // 2. Map payload fields to PostgreSQL schema columns
    const updateData = {};
    if (req.body.batch !== undefined) updateData.batch_year = parseInt(req.body.batch, 10);
    if (req.body.department !== undefined) updateData.department = req.body.department;
    if (req.body.company !== undefined) updateData.current_company = req.body.company;
    if (req.body.jobTitle !== undefined) updateData.job_title = req.body.jobTitle;
    if (req.body.skills !== undefined) updateData.skills = req.body.skills;
    if (req.body.linkedin_url !== undefined) updateData.linkedin_url = req.body.linkedin_url;
    if (req.body.github_url !== undefined) updateData.github_url = req.body.github_url;
    if (req.body.is_mentoring_available !== undefined) {
      updateData.is_mentoring_available = req.body.is_mentoring_available;
    }

    // 3. Update profile
    const { data: updatedAlumni, error: updateError } = await supabase
      .from('alumni_profiles')
      .update(updateData)
      .eq('id', req.params.id)
      .select('*, users(id, first_name, last_name, email, role, avatar_url)')
      .single();

    if (updateError) {
      return next(updateError);
    }

    res.status(200).json({
      success: true,
      data: mapAlumniProfile(updatedAlumni),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete alumni profile
// @route   DELETE /api/alumni/:id
// @access  Private
exports.deleteAlumni = async (req, res, next) => {
  try {
    const { data: alumni, error: fetchError } = await supabase
      .from('alumni_profiles')
      .select('*')
      .eq('id', req.params.id)
      .maybeSingle();

    if (fetchError || !alumni) {
      return res.status(404).json({
        success: false,
        message: 'Alumni profile not found',
      });
    }

    // Ensure user is profile owner or admin
    if (alumni.user_id.toString() !== req.user.id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this profile',
      });
    }

    const { error: deleteError } = await supabase
      .from('alumni_profiles')
      .delete()
      .eq('id', req.params.id);

    if (deleteError) {
      return next(deleteError);
    }

    res.status(200).json({
      success: true,
      message: 'Alumni profile deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
