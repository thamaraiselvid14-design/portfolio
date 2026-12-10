const express = require('express');
const {
  createEvent,
  getEvents,
  deleteEvent,
} = require('../controllers/eventController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Apply auth protection middleware to all event routes
router.use(protect);

router.route('/')
  .get(getEvents)
  .post(authorize('admin'), createEvent);

router.route('/:id')
  .delete(authorize('admin'), deleteEvent);

module.exports = router;
