import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import CandidateSidebar from '../../components/Layout/CandidateSidebar';
import SkillBadge from '../../components/UI/SkillBadge';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import EmptyState from '../../components/UI/EmptyState';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Search, MapPin, Briefcase, Clock, ChevronLeft, ChevronRight } from 'lucide-react';

export default function FindJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState({});
  const [filters, setFilters] = useState({ search: '', location: '', experience: '' });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [myResume, setMyResume] = useState(null);
  const [appliedJobs, setAppliedJobs] = useState(new Set());

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 9, ...Object.fromEntries(Object.entries(filters).filter(([,v]) => v)) };
      const res = await api.get('/jobs', { params });
      setJobs(res.data.data.jobs);
      setTotalPages(res.data.data.pages);
    } catch { toast.error('Failed to load jobs'); }
    finally { setLoading(false); }
  }, [page, filters]);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  useEffect(() => {
    api.get('/resumes/me').then(r => setMyResume(r.data.data.resume)).catch(() => {});
    api.get('/applications/me').then(r => {
      const ids = new Set(r.data.data.applications.map(a => a.jobId?._id));
      setAppliedJobs(ids);
    }).catch(() => {});
  }, []);

  const handleApply = async (jobId) => {
    if (!myResume) return toast.error('Please upload a resume first from "My Resume" section.');
    setApplying(p => ({ ...p, [jobId]: true }));
    try {
      await api.post('/applications', { jobId, resumeId: myResume._id });
      toast.success('Application submitted successfully!');
      setAppliedJobs(p => new Set([...p, jobId]));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Application failed');
    } finally {
      setApplying(p => ({ ...p, [jobId]: false }));
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(p => ({ ...p, [key]: value }));
    setPage(1);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <CandidateSidebar />
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Find Jobs</h1>

        <div className="card mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" placeholder="Search jobs..." value={filters.search}
                onChange={e => handleFilterChange('search', e.target.value)}
                className="input-field pl-9" />
            </div>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" placeholder="Location..." value={filters.location}
                onChange={e => handleFilterChange('location', e.target.value)}
                className="input-field pl-9" />
            </div>
            <div className="relative">
              <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" placeholder="Experience (e.g. 2-4 years)..." value={filters.experience}
                onChange={e => handleFilterChange('experience', e.target.value)}
                className="input-field pl-9" />
            </div>
          </div>
        </div>

        {loading ? <div className="flex justify-center py-16"><LoadingSpinner text="Loading jobs..." /></div> :
          jobs.length === 0 ? <EmptyState icon={Search} title="No jobs found" description="Try different search terms or filters." /> :
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
              {jobs.map(job => (
                <div key={job._id} className="card hover:shadow-md transition-shadow flex flex-col">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-1">{job.title}</h3>
                    <p className="text-indigo-600 text-sm font-medium mb-1">{job.company}</p>
                    <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{job.experience}</span>
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2 mb-3">{job.description}</p>
                    <div className="flex flex-wrap gap-1 mb-4">
                      {(job.requiredSkills || []).slice(0, 3).map(s => <SkillBadge key={s} skill={s} />)}
                      {(job.requiredSkills || []).length > 3 && (
                        <span className="text-xs text-gray-400">+{job.requiredSkills.length - 3} more</span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2 pt-3 border-t border-gray-100">
                    <Link to={`/candidate/jobs/${job._id}`} className="flex-1 text-center btn-secondary text-sm py-1.5">View Details</Link>
                    <Link to={`/candidate/analysis?jobId=${job._id}`} className="flex-1 text-center border border-indigo-200 text-indigo-700 hover:bg-indigo-50 text-sm py-1.5 rounded-lg transition-colors font-medium">Analyze</Link>
                    <button onClick={() => handleApply(job._id)}
                      disabled={applying[job._id] || appliedJobs.has(job._id)}
                      className={`flex-1 text-sm py-1.5 rounded-lg font-medium transition-colors ${
                        appliedJobs.has(job._id) ? 'bg-green-50 text-green-700 cursor-default' :
                        'btn-primary'
                      }`}>
                      {applying[job._id] ? '...' : appliedJobs.has(job._id) ? '✓ Applied' : 'Apply'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <button onClick={() => setPage(p => p - 1)} disabled={page === 1} className="btn-secondary p-2"><ChevronLeft className="w-4 h-4" /></button>
                <span className="text-sm text-gray-600">Page {page} of {totalPages}</span>
                <button onClick={() => setPage(p => p + 1)} disabled={page === totalPages} className="btn-secondary p-2"><ChevronRight className="w-4 h-4" /></button>
              </div>
            )}
          </>
        }
      </main>
    </div>
  );
}
