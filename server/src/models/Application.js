const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema({
  status: { type: String },
  changedAt: { type: Date, default: Date.now },
  note: { type: String, default: '' },
}, { _id: false });

const applicationSchema = new mongoose.Schema({
  candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  resumeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', required: true },
  resumeVersion: { type: Number, default: 1 },
  compatibilityScore: { type: Number, default: null },
  analysisId: { type: mongoose.Schema.Types.ObjectId, ref: 'ResumeAnalysis', default: null },
  status: {
    type: String,
    enum: ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'],
    default: 'Applied',
  },
  statusHistory: [statusHistorySchema],
  appliedAt: { type: Date, default: Date.now },
}, { timestamps: true });

applicationSchema.index({ candidateId: 1, jobId: 1 }, { unique: true });
applicationSchema.index({ jobId: 1 });

module.exports = mongoose.model('Application', applicationSchema);
