const path = require('path');
const fs = require('fs');
const axios = require('axios');
const FormData = require('form-data');
const Resume = require('../models/Resume');

exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded or invalid file type.' });

    // Delete old resume if exists
    const existingResume = await Resume.findOne({ candidateId: req.user._id });
    if (existingResume) {
      const oldPath = existingResume.secureFilePath;
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      await Resume.deleteOne({ _id: existingResume._id });
    }

    const resume = await Resume.create({
      candidateId: req.user._id,
      originalFileName: req.file.originalname,
      secureFilePath: req.file.path,
      documentVersion: existingResume ? existingResume.documentVersion + 1 : 1,
    });

    // Trigger AI service ingestion asynchronously
    setImmediate(async () => {
      try {
        const aiUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
        const form = new FormData();
        form.append('file', fs.createReadStream(req.file.path), req.file.originalname);
        form.append('candidate_id', req.user._id.toString());
        form.append('resume_id', resume._id.toString());

        const response = await axios.post(`${aiUrl}/api/v1/resume/ingest`, form, {
          headers: {
            ...form.getHeaders(),
            'X-Internal-Secret': process.env.AI_SERVICE_SECRET || '',
          },
          timeout: 60000,
        });

        if (response.data?.extracted_text) {
          await Resume.findByIdAndUpdate(resume._id, {
            extractedText: response.data.extracted_text,
            extractedSkills: response.data.extracted_skills || [],
            education: response.data.education || '',
            experience: response.data.experience || '',
            projects: response.data.projects || '',
            ingested: true,
          });
        }
      } catch (err) {
        console.error('AI ingestion failed (non-fatal):', err.message);
      }
    });

    res.status(201).json({ success: true, message: 'Resume uploaded successfully', data: { resume } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMyResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({ candidateId: req.user._id });
    if (!resume) return res.status(404).json({ success: false, message: 'No resume found. Please upload one.' });
    res.json({ success: true, data: { resume } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getResume = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) return res.status(404).json({ success: false, message: 'Resume not found' });

    // Allow candidate to get their own or HR to get applicant resumes
    res.json({ success: true, data: { resume } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, candidateId: req.user._id });
    if (!resume) return res.status(404).json({ success: false, message: 'Resume not found' });

    if (fs.existsSync(resume.secureFilePath)) fs.unlinkSync(resume.secureFilePath);
    await resume.deleteOne();
    res.json({ success: true, message: 'Resume deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.serveResumePDF = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) return res.status(404).json({ success: false, message: 'Resume not found' });

    // Candidate can view own; HR can view if applicant applied to their job
    if (req.user.role === 'candidate' && resume.candidateId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    if (!fs.existsSync(resume.secureFilePath)) {
      return res.status(404).json({ success: false, message: 'File not found on server' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${resume.originalFileName}"`);
    fs.createReadStream(resume.secureFilePath).pipe(res);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
