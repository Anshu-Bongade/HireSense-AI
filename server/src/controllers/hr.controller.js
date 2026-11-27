const Job = require('../models/Job');
const Application = require('../models/Application');
const User = require('../models/User');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const axios = require('axios');

exports.getDashboardStats = async (req, res) => {
  try {
    const hrJobs = await Job.find({ createdBy: req.user._id });
    const jobIds = hrJobs.map(j => j._id);

    const [totalApplicants, shortlisted, recentApplications, statusCounts] = await Promise.all([
      Application.countDocuments({ jobId: { $in: jobIds } }),
      Application.countDocuments({ jobId: { $in: jobIds }, status: 'Shortlisted' }),
      Application.find({ jobId: { $in: jobIds } })
        .populate('candidateId', 'name email')
        .populate('jobId', 'title company')
        .sort({ appliedAt: -1 })
        .limit(5),
      Application.aggregate([
        { $match: { jobId: { $in: jobIds } } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    res.json({
      success: true,
      data: {
        totalJobs: hrJobs.length,
        activeJobs: hrJobs.filter(j => j.isActive).length,
        totalApplicants,
        shortlisted,
        recentApplications,
        statusCounts,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getCandidateDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;
    const [total, underReview, shortlisted, rejected] = await Promise.all([
      Application.countDocuments({ candidateId: userId }),
      Application.countDocuments({ candidateId: userId, status: 'Under Review' }),
      Application.countDocuments({ candidateId: userId, status: 'Shortlisted' }),
      Application.countDocuments({ candidateId: userId, status: 'Rejected' }),
    ]);

    const recentJobs = await require('../models/Job').find({ isActive: true }).sort({ createdAt: -1 }).limit(5);

    res.json({
      success: true,
      data: { total, underReview, shortlisted, rejected, recentJobs },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getJobRanking = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (job.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const applicants = await Application.find({ jobId: req.params.jobId })
      .populate('candidateId', 'name email')
      .populate('resumeId', 'extractedSkills originalFileName')
      .sort({ compatibilityScore: -1 });

    // Enrich with analysis if available
    const enriched = await Promise.all(applicants.map(async (app) => {
      const analysis = app.analysisId
        ? await ResumeAnalysis.findById(app.analysisId)
        : null;
      return {
        applicationId: app._id,
        candidate: app.candidateId,
        resumeId: app.resumeId?._id,
        resumeFileName: app.resumeId?.originalFileName,
        status: app.status,
        appliedAt: app.appliedAt,
        compatibilityScore: app.compatibilityScore,
        matchingSkills: analysis?.matchingSkills || [],
        missingSkills: analysis?.missingSkills || [],
        summary: analysis?.summary || '',
      };
    }));

    res.json({ success: true, data: { ranking: enriched } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.resumeChat = async (req, res) => {
  try {
    const { resumeId, message, history } = req.body;
    if (!resumeId || !message) return res.status(400).json({ success: false, message: 'resumeId and message are required' });

    const aiUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
    const response = await axios.post(
      `${aiUrl}/api/v1/resume/chat`,
      {
        candidate_id: req.user._id.toString(),
        resume_id: resumeId.toString(),
        message,
        history: history || [],
      },
      {
        headers: { 'X-Internal-Secret': process.env.AI_SERVICE_SECRET || '' },
        timeout: 60000,
      }
    );

    res.json({ success: true, data: response.data });
  } catch (err) {
    if (err.response?.data) {
      return res.status(err.response.status || 500).json({ success: false, message: err.response.data.detail || err.message });
    }
    res.status(503).json({ success: false, message: 'AI service unavailable. Please try again later.' });
  }
};
