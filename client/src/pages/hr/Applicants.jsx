import { useState, useEffect } from 'react';
import HRSidebar from '../../components/Layout/HRSidebar';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import EmptyState from '../../components/UI/EmptyState';
import api from '../../services/api';
import { Users } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Applicants() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/hr/jobs').then(r => setJobs(r.data.data.jobs)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex"><HRSidebar /><div className="flex-1 flex items-center justify-center"><LoadingSpinner /></div></div>;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <HRSidebar />
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Applicants by Job</h1>
        {jobs.length === 0 ? (
          <EmptyState icon={Users} title="No jobs found" description="Post a job to start receiving applications."
            action={<Link to="/hr/jobs/new" className="btn-primary">Post a Job</Link>} />
        ) : (
          <div className="space-y-3">
            {jobs.map(job => (
              <Link key={job._id} to={`/hr/jobs/${job._id}/applicants`}
                className="card hover:shadow-md transition-shadow flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{job.title}</h3>
                  <p className="text-sm text-gray-500">{job.company} • {job.location}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${job.isActive ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {job.isActive ? 'Active' : 'Closed'}
                  </span>
                  <span className="flex items-center gap-1 text-sm text-indigo-600">View Applicants →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
