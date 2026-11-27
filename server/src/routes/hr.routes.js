const express = require('express');
const router = express.Router();
const { getDashboardStats, getCandidateDashboardStats, getJobRanking, resumeChat } = require('../controllers/hr.controller');
const { getHRJobs } = require('../controllers/job.controller');
const { getJobApplicants } = require('../controllers/application.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

router.get('/dashboard/stats', protect, authorize('hr'), getDashboardStats);
router.get('/candidate/stats', protect, authorize('candidate'), getCandidateDashboardStats);
router.get('/jobs', protect, authorize('hr'), getHRJobs);
router.get('/jobs/:jobId/applicants', protect, authorize('hr'), getJobApplicants);
router.get('/jobs/:jobId/ranking', protect, authorize('hr'), getJobRanking);
router.post('/ai/resume-chat', protect, authorize('candidate'), resumeChat);

module.exports = router;
