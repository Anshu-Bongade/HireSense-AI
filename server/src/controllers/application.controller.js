const Application = require('../models/Application');
const Job = require('../models/Job');
const Resume = require('../models/Resume');
const ResumeAnalysis = require('../models/ResumeAnalysis');

exports.applyForJob = async (req, res) => {
  try {
    const { jobId, resumeId } = req.body;
    if (!jobId || !resumeId) return res.status(400).json({ success: false, message: 'jobId and resumeId are required' });

    const [job, resume] = await Promise.all([
      Job.findById(jobId),
      Resume.findOne({ _id: resumeId, candidateId: req.user._id }),
    ]);

    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (!job.isActive) return res.status(400).json({ success: false, message: 'This job is no longer accepting applications.' });
    if (!resume) return res.status(404).json({ success: false, message: 'Resume not found or does not belong to you.' });

    // Check deadline
    if (job.deadline && new Date() > new Date(job.deadline)) {
      return res.status(400).json({ success: false, message: 'Application deadline has passed.' });
    }

    // Check existing analysis for score
    const existingAnalysis = await ResumeAnalysis.findOne({
      candidateId: req.user._id,
      resumeId,
      jobId,
    }).sort({ createdAt: -1 });

    const application = await Application.create({
      candidateId: req.user._id,
      jobId,
      resumeId,
      resumeVersion: resume.documentVersion,
      compatibilityScore: existingAnalysis?.compatibilityScore || null,
      analysisId: existingAnalysis?._id || null,
      status: 'Applied',
      statusHistory: [{ status: 'Applied', note: 'Application submitted' }],
    });

    await application.populate([
      { path: 'jobId', select: 'title company location' },
      { path: 'resumeId', select: 'originalFileName' },
    ]);

    res.status(201).json({ success: true, message: 'Application submitted successfully!', data: { application } });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ success: false, message: 'You have already applied for this job.' });
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ candidateId: req.user._id })
      .populate('jobId', 'title company location employmentType isActive')
      .populate('resumeId', 'originalFileName')
      .sort({ appliedAt: -1 });

    res.json({ success: true, data: { applications } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getApplication = async (req, res) => {
  try {
    const application = await Application.findOne({ _id: req.params.id, candidateId: req.user._id })
      .populate('jobId')
      .populate('resumeId');
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
    res.json({ success: true, data: { application } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getJobApplicants = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (job.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied. This is not your job.' });
    }

    const applicants = await Application.find({ jobId: req.params.jobId })
      .populate('candidateId', 'name email')
      .populate('resumeId', 'originalFileName extractedSkills')
      .sort({ compatibilityScore: -1, appliedAt: -1 });

    res.json({ success: true, data: { applicants } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status, note } = req.body;
    const validStatuses = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const application = await Application.findById(req.params.id).populate('jobId');
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });

    // Verify HR owns the job
    if (application.jobId.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    application.status = status;
    application.statusHistory.push({ status, note: note || '' });
    await application.save();

    res.json({ success: true, message: 'Application status updated', data: { application } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
