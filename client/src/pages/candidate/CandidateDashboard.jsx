import { useState, useEffect } from 'react';
import CandidateSidebar from '../../components/Layout/CandidateSidebar';
import StatCard from '../../components/UI/StatCard';
import StatusBadge from '../../components/UI/StatusBadge';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import { Briefcase, Clock, Star, XCircle } from 'lucide-react';
import api from '../../services/api';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function CandidateDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentApps, setRecentApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/hr/candidate/stats'),
      api.get('/applications/me'),
    ]).then(([statsRes, appsRes]) => {
      setStats(statsRes.data.data);
      setRecentApps(appsRes.data.data.applications.slice(0, 5));
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex"><CandidateSidebar />
      <div className="flex-1 flex items-center justify-center"><LoadingSpinner text="Loading dashboard..." /></div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-gray-50">
      <CandidateSidebar />
      <main className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name?.split(' ')[0]}!</h1>
          <p className="text-gray-500 mt-1">Here's an overview of your job search activity.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard title="Total Applications" value={stats?.total} icon={Briefcase} color="indigo" />
          <StatCard title="Under Review" value={stats?.underReview} icon={Clock} color="amber" />
          <StatCard title="Shortlisted" value={stats?.shortlisted} icon={Star} color="green" />
          <StatCard title="Rejected" value={stats?.rejected} icon={XCircle} color="red" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900">Recent Applications</h2>
              <Link to="/candidate/applications" className="text-xs text-indigo-600 hover:underline">View all</Link>
            </div>
            {recentApps.length === 0 ? (
              <p className="text-gray-400 text-sm py-4 text-center">No applications yet. <Link to="/candidate/jobs" className="text-indigo-600">Find jobs</Link></p>
            ) : (
              <div className="space-y-3">
                {recentApps.map(app => (
                  <div key={app._id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{app.jobId?.title}</p>
                      <p className="text-xs text-gray-500">{app.jobId?.company}</p>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900">Recently Posted Jobs</h2>
              <Link to="/candidate/jobs" className="text-xs text-indigo-600 hover:underline">Browse all</Link>
            </div>
            {(stats?.recentJobs || []).length === 0 ? (
              <p className="text-gray-400 text-sm py-4 text-center">No jobs available currently.</p>
            ) : (
              <div className="space-y-3">
                {(stats?.recentJobs || []).map(job => (
                  <div key={job._id} className="flex items-start justify-between py-2 border-b border-gray-100 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{job.title}</p>
                      <p className="text-xs text-gray-500">{job.company} • {job.location}</p>
                    </div>
                    <Link to={`/candidate/jobs/${job._id}`} className="text-xs text-indigo-600 hover:underline whitespace-nowrap">View →</Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
