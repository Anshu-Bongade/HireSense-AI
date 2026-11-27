const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  company: { type: String, required: true, trim: true },
  location: { type: String, required: true },
  employmentType: { type: String, enum: ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'], default: 'Full-time' },
  experience: { type: String, required: true },
  salaryRange: { type: String, default: '' },
  requiredSkills: [{ type: String }],
  preferredSkills: [{ type: String }],
  description: { type: String, required: true },
  responsibilities: { type: String, default: '' },
  qualifications: { type: String, default: '' },
  deadline: { type: Date },
  isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

jobSchema.index({ title: 'text', company: 'text', description: 'text' });
jobSchema.index({ createdBy: 1, isActive: 1 });

module.exports = mongoose.model('Job', jobSchema);
