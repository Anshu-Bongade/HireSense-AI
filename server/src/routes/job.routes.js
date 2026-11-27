const express = require('express');
const router = express.Router();
const { getJobs, getJob, createJob, updateJob, updateJobStatus, deleteJob } = require('../controllers/job.controller');
const { protect, authorize } = require('../middleware/auth.middleware');
const { createJobValidator } = require('../validators/job.validator');

router.get('/', getJobs);
router.get('/:id', getJob);
router.post('/', protect, authorize('hr'), createJobValidator, createJob);
router.put('/:id', protect, authorize('hr'), updateJob);
router.patch('/:id/status', protect, authorize('hr'), updateJobStatus);
router.delete('/:id', protect, authorize('hr'), deleteJob);

module.exports = router;
