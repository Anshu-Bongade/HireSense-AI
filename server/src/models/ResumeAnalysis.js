const mongoose = require('mongoose');

const evidenceSchema = new mongoose.Schema({
  claim: { type: String },
  source: { type: String },
  supporting_text: { type: String },
}, { _id: false });

const scoreBreakdownSchema = new mongoose.Schema({
  skillsScore: { type: Number, default: 0 },
  experienceScore: { type: Number, default: 0 },
  projectsScore: { type: Number, default: 0 },
  educationScore: { type: Number, default: 0 },
}, { _id: false });

const resumeAnalysisSchema = new mongoose.Schema({
  candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  resumeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', required: true },
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  compatibilityScore: { type: Number, default: 0 },
  scoreBreakdown: { type: scoreBreakdownSchema, default: {} },
  matchingSkills: [{ type: String }],
  missingSkills: [{ type: String }],
  relevantExperience: [{ type: String }],
  relevantProjects: [{ type: String }],
  strengths: [{ type: String }],
  improvementSuggestions: [{ type: String }],
  summary: { type: String, default: '' },
  evidence: [evidenceSchema],
  analysisVersion: { type: Number, default: 1 },
  aiAvailable: { type: Boolean, default: true },
}, { timestamps: true });

resumeAnalysisSchema.index({ candidateId: 1, resumeId: 1, jobId: 1 });

module.exports = mongoose.model('ResumeAnalysis', resumeAnalysisSchema);
