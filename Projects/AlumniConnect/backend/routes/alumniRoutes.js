const express = require('express');
const {
  getAlumni,
  getAlumniById,
  updateAlumni,
  deleteAlumni,
} = require('../controllers/alumniController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Apply auth protection middleware to all alumni routes
router.use(protect);

router.route('/')
  .get(getAlumni);

router.route('/:id')
  .get(getAlumniById)
  .put(updateAlumni)
  .delete(deleteAlumni);

module.exports = router;
