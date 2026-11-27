import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import CandidateSidebar from '../../components/Layout/CandidateSidebar';
import SkillBadge from '../../components/UI/SkillBadge';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { CheckCircle, XCircle, Lightbulb, Shield, ChevronDown, ChevronUp, Brain } from 'lucide-react';

function ScoreCircle({ score }) {
  const c = Math.round((score / 100) * 283);
  const color = score >= 70 ? '#22c55e' : score >= 50 ? '#f59e0b' : '#ef4444';
  return (
    <div className="relative w-32 h-32 flex-shrink-0">
      <svg className="w-32 h-32 -rotate-90" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="45" fill="none" stroke="#e5e7eb" strokeWidth="8" />
        <circle cx="50" cy="50" r="45" fill="none" stroke={color} strokeWidth="8"
          strokeDasharray={`${c} 283`} strokeLinecap="round" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-gray-900">{Math.round(score)}</span>
        <span className="text-xs text-gray-500">/ 100</span>
      </div>
    </div>
  );
}

function ProgressBar({ label, value, max, color = 'indigo' }) {
  const pct = max > 0 ? Math.min(((value || 0) / max) * 100, 100) : 0;
  const colors = { indigo: 'bg-indigo-500', green: 'bg-green-500', amber: 'bg-amber-500', violet: 'bg-violet-500' };
  return (
    <div className="mb-3">
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-600">{label}</span>
        <span className="font-medium text-gray-900">{Math.round(value || 0)}/{max}</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full ${colors[color]} rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function ResumeAnalysis() {
  const [searchParams] = useSearchParams();
  const preselectedJob = searchParams.get('jobId');
  const [jobs, setJobs] = useState([]);
  const [resume, setResume] = useState(null);
  const [selectedJob, setSelectedJob] = useState(preselectedJob || '');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [showEvidence, setShowEvidence] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/jobs', { params: { limit: 50 } }),
      api.get('/resumes/me').catch(() => null),
    ]).then(([jobsRes, resumeRes]) => {
      setJobs(jobsRes.data.data.jobs);
      if (resumeRes) setResume(resumeRes.data.data.resume);
    }).finally(() => setInitialLoading(false));

    if (preselectedJob) {
      api.get(`/analysis/job/${preselectedJob}`).then(r => setAnalysis(r.data.data.analysis)).catch(() => {});
    }
  }, [preselectedJob]);

  const handleAnalyze = async () => {
    if (!resume) return toast.error('Please upload a resume first.');
    if (!selectedJob) return toast.error('Please select a job to analyze against.');
    setLoading(true);
    setAnalysis(null);
    try {
      const res = await api.post('/analysis/analyze', { jobId: selectedJob, resumeId: resume._id });
      setAnalysis(res.data.data.analysis);
      toast.success(res.data.data.cached ? 'Loaded cached analysis.' : 'Analysis complete!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Analysis failed.');
    } finally { setLoading(false); }
  };

  if (initialLoading) return <div className="flex"><CandidateSidebar /><div className="flex-1 flex items-center justify-center"><LoadingSpinner /></div></div>;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <CandidateSidebar />
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Resume Analysis</h1>

        {!resume && (
          <div className="card border-amber-200 bg-amber-50 mb-6">
            <p className="text-amber-800 text-sm">You need to upload a resume first. Go to <Link to="/candidate/resume" className="font-semibold underline">My Resume</Link>.</p>
          </div>
        )}

        <div className="card mb-6">
          <h2 className="font-semibold text-gray-900 mb-4">Select a Job to Analyze Against</h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <select value={selectedJob} onChange={e => setSelectedJob(e.target.value)} className="input-field flex-1">
              <option value="">Choose a job...</option>
              {jobs.map(j => <option key={j._id} value={j._id}>{j.title} — {j.company}</option>)}
            </select>
            <button onClick={handleAnalyze} disabled={loading || !resume || !selectedJob} className="btn-primary flex items-center justify-center gap-2 px-6 whitespace-nowrap">
              <Brain className="w-4 h-4" />
              {loading ? 'Analyzing...' : 'Analyze Resume'}
            </button>
          </div>
        </div>

        {loading && (
          <div className="card flex flex-col items-center py-16">
            <LoadingSpinner size="lg" text="Running RAG pipeline... This may take 30-60 seconds." />
          </div>
        )}

        {analysis && !loading && (
          <div className="space-y-6">
            {!analysis.aiAvailable && (
              <div className="card bg-amber-50 border-amber-200">
                <p className="text-amber-800 text-sm">AI suggestions temporarily unavailable (deterministic skill matching shown). Configure GEMINI_API_KEY in ai-service/.env for full AI analysis.</p>
              </div>
            )}

            <div className="card">
              <div className="flex flex-col sm:flex-row items-center gap-8">
                <ScoreCircle score={analysis.compatibilityScore} />
                <div className="flex-1 w-full">
                  <h2 className="font-bold text-gray-900 text-lg mb-1">Compatibility Score</h2>
                  <p className="text-sm text-gray-500 mb-4">Automated estimate — not an objective judgment of candidate ability</p>
                  <div>
                    <ProgressBar label="Skills Match" value={analysis.scoreBreakdown?.skillsScore} max={60} color="indigo" />
                    <ProgressBar label="Experience" value={analysis.scoreBreakdown?.experienceScore} max={20} color="green" />
                    <ProgressBar label="Projects" value={analysis.scoreBreakdown?.projectsScore} max={15} color="amber" />
                    <ProgressBar label="Education" value={analysis.scoreBreakdown?.educationScore} max={5} color="violet" />
                  </div>
                </div>
              </div>
            </div>

            {analysis.summary && (
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-2">Summary</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{analysis.summary}</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" /> Matching Skills ({analysis.matchingSkills?.length || 0})
                </h3>
                {analysis.matchingSkills?.length > 0
                  ? <div className="flex flex-wrap gap-2">{analysis.matchingSkills.map(s => <SkillBadge key={s} skill={s} variant="success" />)}</div>
                  : <p className="text-sm text-gray-400">None identified</p>}
              </div>

              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-red-500" /> Missing Skills ({analysis.missingSkills?.length || 0})
                </h3>
                {analysis.missingSkills?.length > 0
                  ? <div className="flex flex-wrap gap-2">{analysis.missingSkills.map(s => <SkillBadge key={s} skill={s} variant="danger" />)}</div>
                  : <p className="text-sm text-gray-400">None — great match!</p>}
              </div>
            </div>

            {analysis.improvementSuggestions?.length > 0 && (
              <div className="card border-indigo-200 bg-indigo-50">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-indigo-600" /> AI Improvement Suggestions
                </h3>
                <ul className="space-y-2">
                  {analysis.improvementSuggestions.map((s, i) => (
                    <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                      <span className="text-indigo-500 font-bold mt-0.5">•</span> {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.strengths?.length > 0 && (
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-3">Your Strengths</h3>
                <ul className="space-y-2">
                  {analysis.strengths.map((s, i) => (
                    <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                      <span className="text-green-500">✓</span> {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.evidence?.length > 0 && (
              <div className="card">
                <button onClick={() => setShowEvidence(p => !p)} className="flex items-center justify-between w-full">
                  <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-gray-500" /> AI Evidence ({analysis.evidence.length} items)
                  </h3>
                  {showEvidence ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {showEvidence && (
                  <div className="mt-4 space-y-3">
                    {analysis.evidence.map((e, i) => (
                      <div key={i} className="bg-gray-50 rounded-lg p-3">
                        <p className="text-sm font-medium text-gray-900">{e.claim}</p>
                        <p className="text-xs text-gray-500 mt-1 italic">"{e.supporting_text}"</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
