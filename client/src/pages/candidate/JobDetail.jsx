import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import CandidateSidebar from '../../components/Layout/CandidateSidebar';
import SkillBadge from '../../components/UI/SkillBadge';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { MapPin, Briefcase, Clock, Calendar, ArrowLeft } from 'lucide-react';

export default function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [myResume, setMyResume] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get(`/jobs/${id}`),
      api.get('/resumes/me').catch(() => ({ data: { data: { resume: null } } })),
      api.get('/applications/me').catch(() => ({ data: { data: { applications: [] } } })),
    ]).then(([jobRes, resumeRes, appsRes]) => {
      setJob(jobRes.data.data.job);
      setMyResume(resumeRes.data.data.resume);
      const alreadyApplied = appsRes.data.data.applications.some(a => a.jobId?._id === id);
      setApplied(alreadyApplied);
    }).catch(() => toast.error('Job not found')).finally(() => setLoading(false));
  }, [id]);

  const handleApply = async () => {
    if (!myResume) return toast.error('Please upload a resume first.');
    setApplying(true);
    try {
      await api.post('/applications', { jobId: id, resumeId: myResume._id });
      toast.success('Application submitted!');
      setApplied(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Application failed');
    } finally { setApplying(false); }
  };

  if (loading) return <div className="flex"><CandidateSidebar /><div className="flex-1 flex items-center justify-center"><LoadingSpinner /></div></div>;
  if (!job) return <div className="flex"><CandidateSidebar /><div className="flex-1 p-8"><p>Job not found.</p></div></div>;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <CandidateSidebar />
      <main className="flex-1 p-8">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to Jobs
        </button>

        <div className="max-w-4xl">
          <div className="card mb-6">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{job.title}</h1>
                <p className="text-indigo-600 font-medium text-lg mt-1">{job.company}</p>
                <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-gray-500">
                  <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{job.location}</span>
                  <span className="flex items-center gap-1"><Briefcase className="w-4 h-4" />{job.employmentType}</span>
                  <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{job.experience}</span>
                  {job.salaryRange && <span className="flex items-center gap-1 text-green-600 font-medium">{job.salaryRange}</span>}
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Link to={`/candidate/analysis?jobId=${id}`} className="btn-secondary text-sm text-center">Analyze Resume</Link>
                <button onClick={handleApply} disabled={applying || applied}
                  className={`text-sm px-4 py-2 rounded-lg font-medium transition-colors ${applied ? 'bg-green-50 text-green-700 cursor-default border border-green-200' : 'btn-primary'}`}>
                  {applied ? '✓ Applied' : applying ? 'Applying...' : 'Apply Now'}
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-6">
              <div className="card">
                <h2 className="font-semibold text-gray-900 mb-3">Job Description</h2>
                <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">{job.description}</p>
              </div>
              {job.responsibilities && (
                <div className="card">
                  <h2 className="font-semibold text-gray-900 mb-3">Responsibilities</h2>
                  <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">{job.responsibilities}</p>
                </div>
              )}
              {job.qualifications && (
                <div className="card">
                  <h2 className="font-semibold text-gray-900 mb-3">Qualifications</h2>
                  <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">{job.qualifications}</p>
                </div>
              )}
            </div>
            <div className="space-y-4">
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-3">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {(job.requiredSkills || []).map(s => <SkillBadge key={s} skill={s} variant="default" />)}
                </div>
              </div>
              {(job.preferredSkills || []).length > 0 && (
                <div className="card">
                  <h3 className="font-semibold text-gray-900 mb-3">Preferred Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {job.preferredSkills.map(s => <SkillBadge key={s} skill={s} variant="gray" />)}
                  </div>
                </div>
              )}
              {job.deadline && (
                <div className="card">
                  <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2"><Calendar className="w-4 h-4" /> Application Deadline</h3>
                  <p className="text-sm text-gray-600">{new Date(job.deadline).toLocaleDateString()}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
