const express = require('express');
const router = express.Router();
const { uploadResume, getMyResume, getResume, deleteResume, serveResumePDF } = require('../controllers/resume.controller');
const { protect, authorize } = require('../middleware/auth.middleware');
const { uploadResume: multerUpload } = require('../middleware/upload.middleware');

router.post('/upload', protect, authorize('candidate'), (req, res, next) => {
  multerUpload(req, res, (err) => {
    if (err) return res.status(400).json({ success: false, message: err.message });
    next();
  });
}, uploadResume);

router.get('/me', protect, authorize('candidate'), getMyResume);
router.get('/:id', protect, getResume);
router.get('/:id/file', protect, serveResumePDF);
router.delete('/:id', protect, authorize('candidate'), deleteResume);

module.exports = router;
