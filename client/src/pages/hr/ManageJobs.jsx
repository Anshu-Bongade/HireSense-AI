import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import HRSidebar from '../../components/Layout/HRSidebar';
import SkillBadge from '../../components/UI/SkillBadge';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import EmptyState from '../../components/UI/EmptyState';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Briefcase, Edit2, Power, Users, PlusCircle, Trash2, MapPin } from 'lucide-react';

export default function ManageJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/hr/jobs');
      setJobs(res.data.data.jobs);
    } catch { toast.error('Failed to load jobs'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchJobs(); }, []);

  const toggleStatus = async (job) => {
    try {
      await api.patch(`/jobs/${job._id}/status`, { isActive: !job.isActive });
      toast.success(`Job ${job.isActive ? 'deactivated' : 'activated'}`);
      fetchJobs();
    } catch { toast.error('Failed to update status'); }
  };

  const deleteJob = async (jobId) => {
    if (!confirm('Delete this job? This cannot be undone.')) return;
    try {
      const res = await api.delete(`/jobs/${jobId}`);
      toast.success(res.data.message || 'Job removed');
      fetchJobs();
    } catch { toast.error('Failed to delete job'); }
  };

  if (loading) return <div className="flex"><HRSidebar /><div className="flex-1 flex items-center justify-center"><LoadingSpinner /></div></div>;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <HRSidebar />
      <main className="flex-1 p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Manage Jobs</h1>
          <Link to="/hr/jobs/new" className="btn-primary flex items-center gap-2 text-sm">
            <PlusCircle className="w-4 h-4" /> Post New Job
          </Link>
        </div>

        {jobs.length === 0 ? (
          <EmptyState icon={Briefcase} title="No jobs posted yet" description="Create your first job posting."
            action={<Link to="/hr/jobs/new" className="btn-primary">Post a Job</Link>} />
        ) : (
          <div className="space-y-4">
            {jobs.map(job => (
              <div key={job._id} className="card hover:shadow-md transition-shadow">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-semibold text-gray-900">{job.title}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${job.isActive ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {job.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mb-2 flex items-center gap-2">
                      <span className="text-indigo-600 font-medium">{job.company}</span>
                      <span>•</span>
                      <MapPin className="w-3 h-3" /> {job.location}
                      <span>•</span> {job.experience}
                    </p>
                    <div className="flex flex-wrap gap-1 mb-3">
                      {(job.requiredSkills || []).slice(0, 5).map(s => <SkillBadge key={s} skill={s} variant="gray" />)}
                    </div>
                    {job.deadline && (
                      <p className="text-xs text-gray-400">Deadline: {new Date(job.deadline).toLocaleDateString()}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Link to={`/hr/jobs/${job._id}/applicants`}
                      className="flex items-center gap-1 border border-indigo-200 text-indigo-700 hover:bg-indigo-50 text-sm px-3 py-1.5 rounded-lg transition-colors">
                      <Users className="w-3 h-3" /> Applicants
                    </Link>
                    <Link to={`/hr/jobs/${job._id}/edit`} className="btn-secondary text-sm flex items-center gap-1 px-3 py-1.5">
                      <Edit2 className="w-3 h-3" /> Edit
                    </Link>
                    <button onClick={() => toggleStatus(job)}
                      className={`flex items-center gap-1 text-sm px-3 py-1.5 rounded-lg border transition-colors ${
                        job.isActive ? 'border-amber-200 text-amber-700 hover:bg-amber-50' : 'border-green-200 text-green-700 hover:bg-green-50'
                      }`}>
                      <Power className="w-3 h-3" /> {job.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                    <button onClick={() => deleteJob(job._id)} className="border border-red-200 text-red-500 hover:bg-red-50 text-sm px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
