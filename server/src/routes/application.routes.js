const express = require('express');
const router = express.Router();
const {
  applyForJob, getMyApplications, getApplication,
  getJobApplicants, updateApplicationStatus,
} = require('../controllers/application.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

router.post('/', protect, authorize('candidate'), applyForJob);
router.get('/me', protect, authorize('candidate'), getMyApplications);
router.get('/:id', protect, getApplication);
router.patch('/:id/status', protect, authorize('hr'), updateApplicationStatus);

module.exports = router;
