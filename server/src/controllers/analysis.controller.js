const axios = require('axios');
const Job = require('../models/Job');
const Resume = require('../models/Resume');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const Application = require('../models/Application');

exports.analyzeResume = async (req, res) => {
  try {
    const { jobId, resumeId } = req.body;
    if (!jobId || !resumeId) return res.status(400).json({ success: false, message: 'jobId and resumeId are required' });

    const [resume, job] = await Promise.all([
      Resume.findOne({ _id: resumeId, candidateId: req.user._id }),
      Job.findById(jobId),
    ]);

    if (!resume) return res.status(404).json({ success: false, message: 'Resume not found or not yours' });
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (!job.isActive) return res.status(400).json({ success: false, message: 'Job is no longer active' });

    // Check cache (only reuse analyses where AI was available, unless forceRefresh)
    const cached = await ResumeAnalysis.findOne({
      candidateId: req.user._id,
      resumeId,
      jobId,
      analysisVersion: resume.documentVersion,
      aiAvailable: true,
    });
    if (cached) return res.json({ success: true, data: { analysis: cached, cached: true } });

    // Call AI service
    const aiUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
    let aiResult = null;
    let aiAvailable = true;

    try {
      const response = await axios.post(
        `${aiUrl}/api/v1/analysis/analyze`,
        {
          candidate_id: req.user._id.toString(),
          resume_id: resumeId.toString(),
          job_id: jobId.toString(),
          job_title: job.title,
          job_description: job.description,
          required_skills: job.requiredSkills,
          preferred_skills: job.preferredSkills || [],
          responsibilities: job.responsibilities || '',
          qualifications: job.qualifications || '',
        },
        {
          headers: { 'X-Internal-Secret': process.env.AI_SERVICE_SECRET || '' },
          timeout: 90000,
        }
      );
      aiResult = response.data;
    } catch (err) {
      console.error('AI service error:', err.message);
      aiAvailable = false;
    }

    let analysis;
    if (aiResult) {
      analysis = await ResumeAnalysis.create({
        candidateId: req.user._id,
        resumeId,
        jobId,
        compatibilityScore: aiResult.compatibility_score || 0,
        scoreBreakdown: aiResult.score_breakdown || {},
        matchingSkills: aiResult.matching_skills || [],
        missingSkills: aiResult.missing_skills || [],
        relevantExperience: aiResult.relevant_experience || [],
        relevantProjects: aiResult.relevant_projects || [],
        strengths: aiResult.strengths || [],
        improvementSuggestions: aiResult.improvement_suggestions || [],
        summary: aiResult.summary || '',
        evidence: aiResult.evidence || [],
        analysisVersion: resume.documentVersion,
        aiAvailable: true,
      });
    } else {
      // Fallback: deterministic skill matching
      const extractedSkills = (resume.extractedSkills || []).map(s => s.toLowerCase());
      const requiredSkills = job.requiredSkills || [];

      const SYNONYMS = {
        'ml': 'machine learning', 'js': 'javascript', 'node': 'node.js',
        'nodejs': 'node.js', 'reactjs': 'react', 'sklearn': 'scikit-learn',
        'scikit-learn': 'scikit-learn', 'ts': 'typescript', 'py': 'python',
        'k8s': 'kubernetes', 'tf': 'tensorflow',
      };

      const normalizeSkill = (s) => {
        const lower = s.toLowerCase().trim();
        return SYNONYMS[lower] || lower;
      };

      const normalizedExtracted = extractedSkills.map(normalizeSkill);
      const matchingSkills = requiredSkills.filter(skill =>
        normalizedExtracted.some(es => es.includes(normalizeSkill(skill)) || normalizeSkill(skill).includes(es))
      );
      const missingSkills = requiredSkills.filter(skill => !matchingSkills.includes(skill));
      const skillScore = requiredSkills.length > 0 ? (matchingSkills.length / requiredSkills.length) * 60 : 0;

      analysis = await ResumeAnalysis.create({
        candidateId: req.user._id,
        resumeId,
        jobId,
        compatibilityScore: Math.round(skillScore),
        scoreBreakdown: { skillsScore: Math.round(skillScore), experienceScore: 0, projectsScore: 0, educationScore: 0 },
        matchingSkills,
        missingSkills,
        relevantExperience: [],
        relevantProjects: [],
        strengths: matchingSkills.length > 0 ? [`Demonstrates ${matchingSkills.length} of ${requiredSkills.length} required skills`] : [],
        improvementSuggestions: ['AI service temporarily unavailable. Add missing skills to your resume for better matching.'],
        summary: 'Basic skill matching performed (AI service unavailable).',
        evidence: [],
        analysisVersion: resume.documentVersion,
        aiAvailable: false,
      });
    }

    // Update application compatibility score if exists
    await Application.findOneAndUpdate(
      { candidateId: req.user._id, jobId },
      { compatibilityScore: analysis.compatibilityScore, analysisId: analysis._id }
    );

    res.status(201).json({ success: true, data: { analysis } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAnalysis = async (req, res) => {
  try {
    const analysis = await ResumeAnalysis.findOne({ _id: req.params.id, candidateId: req.user._id });
    if (!analysis) return res.status(404).json({ success: false, message: 'Analysis not found' });
    res.json({ success: true, data: { analysis } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAnalysisByJob = async (req, res) => {
  try {
    const analysis = await ResumeAnalysis.findOne({
      candidateId: req.user._id,
      jobId: req.params.jobId,
    }).sort({ createdAt: -1 });
    if (!analysis) return res.status(404).json({ success: false, message: 'No analysis found for this job' });
    res.json({ success: true, data: { analysis } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
