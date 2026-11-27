const { validationResult } = require('express-validator');
const Job = require('../models/Job');
const Application = require('../models/Application');

exports.getJobs = async (req, res) => {
  try {
    const { search, location, experience, skills, page = 1, limit = 10 } = req.query;
    const query = { isActive: true };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }
    if (location) query.location = { $regex: location, $options: 'i' };
    if (experience) query.experience = { $regex: experience, $options: 'i' };
    if (skills) {
      const skillList = skills.split(',').map(s => s.trim());
      query.requiredSkills = { $in: skillList.map(s => new RegExp(s, 'i')) };
    }

    const total = await Job.countDocuments(query);
    const jobs = await Job.find(query)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, data: { jobs, total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('createdBy', 'name email');
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    res.json({ success: true, data: { job } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createJob = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const job = await Job.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, message: 'Job created successfully', data: { job } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (job.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this job' });
    }

    Object.assign(job, req.body);
    await job.save();
    res.json({ success: true, message: 'Job updated successfully', data: { job } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateJobStatus = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (job.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    job.isActive = req.body.isActive !== undefined ? req.body.isActive : !job.isActive;
    await job.save();
    res.json({ success: true, message: `Job ${job.isActive ? 'activated' : 'deactivated'} successfully`, data: { job } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (job.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const appCount = await Application.countDocuments({ jobId: job._id });
    if (appCount > 0) {
      job.isActive = false;
      await job.save();
      return res.json({ success: true, message: 'Job has applications; deactivated instead of deleted', data: { job } });
    }

    await job.deleteOne();
    res.json({ success: true, message: 'Job deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getHRJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ createdBy: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: { jobs } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
