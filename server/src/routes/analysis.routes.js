const express = require('express');
const router = express.Router();
const { analyzeResume, getAnalysis, getAnalysisByJob } = require('../controllers/analysis.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

router.post('/analyze', protect, authorize('candidate'), analyzeResume);
router.get('/job/:jobId', protect, authorize('candidate'), getAnalysisByJob);
router.get('/:id', protect, getAnalysis);

module.exports = router;
