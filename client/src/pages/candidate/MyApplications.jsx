import { useState, useEffect } from 'react';
import CandidateSidebar from '../../components/Layout/CandidateSidebar';
import StatusBadge from '../../components/UI/StatusBadge';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import EmptyState from '../../components/UI/EmptyState';
import api from '../../services/api';
import { Briefcase, Calendar, BarChart2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.get('/applications/me').then(r => setApplications(r.data.data.applications)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex"><CandidateSidebar /><div className="flex-1 flex items-center justify-center"><LoadingSpinner /></div></div>;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <CandidateSidebar />
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">My Applications</h1>
        {applications.length === 0 ? (
          <EmptyState icon={Briefcase} title="No applications yet" description="Browse jobs and apply to get started."
            action={<Link to="/candidate/jobs" className="btn-primary">Find Jobs</Link>} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-3">
              {applications.map(app => (
                <div key={app._id}
                  className={`card cursor-pointer hover:shadow-md transition-shadow ${selected?._id === app._id ? 'ring-2 ring-indigo-500' : ''}`}
                  onClick={() => setSelected(app)}>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900">{app.jobId?.title}</h3>
                      <p className="text-sm text-indigo-600 font-medium">{app.jobId?.company}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(app.appliedAt).toLocaleDateString()}</span>
                        {app.compatibilityScore !== null && (
                          <span className="flex items-center gap-1"><BarChart2 className="w-3 h-3" />{Math.round(app.compatibilityScore)}% match</span>
                        )}
                      </div>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                </div>
              ))}
            </div>

            {selected && (
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-4">{selected.jobId?.title}</h3>
                <p className="text-sm text-gray-500 mb-6">Application Timeline</p>
                <div className="relative">
                  {(selected.statusHistory?.length ? selected.statusHistory : [{ status: selected.status, changedAt: selected.appliedAt }]).map((h, i, arr) => (
                    <div key={i} className="flex gap-3 mb-4 last:mb-0">
                      <div className="flex flex-col items-center">
                        <div className={`w-3 h-3 rounded-full flex-shrink-0 ${i === arr.length - 1 ? 'bg-indigo-600' : 'bg-gray-300'}`} />
                        {i < arr.length - 1 && <div className="w-0.5 flex-1 bg-gray-200 my-1" />}
                      </div>
                      <div className="pb-4">
                        <StatusBadge status={h.status} />
                        <p className="text-xs text-gray-400 mt-1">{new Date(h.changedAt).toLocaleString()}</p>
                        {h.note && <p className="text-xs text-gray-500 mt-1">{h.note}</p>}
                      </div>
                    </div>
                  ))}
                </div>
                {selected.compatibilityScore !== null && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <p className="text-xs text-gray-500">Resume Match Score</p>
                    <p className="text-2xl font-bold text-indigo-600">{Math.round(selected.compatibilityScore)}%</p>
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
