const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  originalFileName: { type: String, required: true },
  secureFilePath: { type: String, required: true },
  extractedText: { type: String, default: '' },
  extractedSkills: [{ type: String }],
  education: { type: String, default: '' },
  experience: { type: String, default: '' },
  projects: { type: String, default: '' },
  documentVersion: { type: Number, default: 1 },
  ingested: { type: Boolean, default: false },
  uploadedAt: { type: Date, default: Date.now },
}, { timestamps: true });

resumeSchema.index({ candidateId: 1 });

module.exports = mongoose.model('Resume', resumeSchema);
