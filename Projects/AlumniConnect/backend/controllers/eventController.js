const connectDB = require('../config/db');
const supabase = connectDB.supabase;

// Helper to map Supabase event data to Mongoose format expected by the frontend/controllers
const mapEvent = (evt) => {
  if (!evt) return null;
  return {
    _id: evt.id,
    id: evt.id,
    title: evt.title,
    description: evt.description,
    date: evt.event_date,
    cover_image_url: evt.cover_image_url || '',
    location: evt.location || '',
    link: evt.link || '',
    createdBy: evt.users ? {
      _id: evt.created_by,
      id: evt.created_by,
      name: `${evt.users.first_name || ''} ${evt.users.last_name || ''}`.trim(),
      email: evt.users.email,
    } : null,
  };
};

// @desc    Create a new event
// @route   POST /api/events
// @access  Private/Admin
exports.createEvent = async (req, res, next) => {
  try {
    const { title, description, date, cover_image_url, location, link } = req.body;

    if (!title || !description || !date) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a title, description, and date for the event',
      });
    }

    const { data: event, error } = await supabase
      .from('events')
      .insert({
        title,
        description,
        event_date: date,
        cover_image_url: cover_image_url || null,
        location: location || null,
        link: link || null,
        created_by: req.user.id,
      })
      .select('*, users(id, first_name, last_name, email)')
      .single();

    if (error) {
      return next(error);
    }

    res.status(201).json({
      success: true,
      data: mapEvent(event),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all events
// @route   GET /api/events
// @access  Private
exports.getEvents = async (req, res, next) => {
  try {
    const { data: events, error } = await supabase
      .from('events')
      .select('*, users(id, first_name, last_name, email)')
      .order('event_date', { ascending: true }); // Sort upcoming first

    if (error) {
      return next(error);
    }

    const mappedEvents = (events || []).map(mapEvent);

    res.status(200).json({
      success: true,
      count: mappedEvents.length,
      data: mappedEvents,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an event
// @route   DELETE /api/events/:id
// @access  Private/Admin
exports.deleteEvent = async (req, res, next) => {
  try {
    const { data: event, error: fetchError } = await supabase
      .from('events')
      .select('id')
      .eq('id', req.params.id)
      .maybeSingle();

    if (fetchError || !event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    const { error: deleteError } = await supabase
      .from('events')
      .delete()
      .eq('id', req.params.id);

    if (deleteError) {
      return next(deleteError);
    }

    res.status(200).json({
      success: true,
      message: 'Event deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
