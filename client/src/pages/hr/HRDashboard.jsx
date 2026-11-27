import { useState, useEffect } from 'react';
import HRSidebar from '../../components/Layout/HRSidebar';
import StatCard from '../../components/UI/StatCard';
import StatusBadge from '../../components/UI/StatusBadge';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import api from '../../services/api';
import { Briefcase, Users, Star, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function HRDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/hr/dashboard/stats').then(r => setStats(r.data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex"><HRSidebar /><div className="flex-1 flex items-center justify-center"><LoadingSpinner /></div></div>;

  const chartData = (stats?.statusCounts || []).map(s => ({ name: s._id, count: s.count }));

  return (
    <div className="flex min-h-screen bg-gray-50">
      <HRSidebar />
      <main className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Welcome, {user?.name?.split(' ')[0]}!</h1>
          <p className="text-gray-500 mt-1">Manage your job postings and candidates.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard title="Total Jobs" value={stats?.totalJobs} icon={Briefcase} color="violet" />
          <StatCard title="Active Jobs" value={stats?.activeJobs} icon={TrendingUp} color="green" />
          <StatCard title="Total Applicants" value={stats?.totalApplicants} icon={Users} color="indigo" />
          <StatCard title="Shortlisted" value={stats?.shortlisted} icon={Star} color="amber" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-4">Application Status Overview</h2>
            {chartData.length === 0 ? (
              <p className="text-gray-400 text-sm py-8 text-center">No application data yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData} margin={{ left: -20 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900">Recent Applications</h2>
              <Link to="/hr/applicants" className="text-xs text-indigo-600 hover:underline">View all</Link>
            </div>
            {(stats?.recentApplications || []).length === 0 ? (
              <p className="text-gray-400 text-sm py-4 text-center">No applications yet.</p>
            ) : (
              <div className="space-y-3">
                {stats.recentApplications.map(app => (
                  <div key={app._id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{app.candidateId?.name}</p>
                      <p className="text-xs text-gray-500">{app.jobId?.title}</p>
                    </div>
                    <StatusBadge status={app.status} />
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
