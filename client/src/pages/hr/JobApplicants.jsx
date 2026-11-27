import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import HRSidebar from '../../components/Layout/HRSidebar';
import StatusBadge from '../../components/UI/StatusBadge';
import SkillBadge from '../../components/UI/SkillBadge';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import EmptyState from '../../components/UI/EmptyState';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Users, ArrowLeft, BarChart2 } from 'lucide-react';

const STATUSES = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'];

export default function JobApplicants() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [ranking, setRanking] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState({});
  const [view, setView] = useState('table');

  useEffect(() => {
    Promise.all([
      api.get(`/jobs/${id}`),
      api.get(`/hr/jobs/${id}/applicants`),
      api.get(`/hr/jobs/${id}/ranking`).catch(() => ({ data: { data: { ranking: [] } } })),
    ]).then(([jobRes, appsRes, rankRes]) => {
      setJob(jobRes.data.data.job);
      setApplicants(appsRes.data.data.applicants);
      setRanking(rankRes.data.data.ranking);
    }).catch(() => toast.error('Failed to load applicants')).finally(() => setLoading(false));
  }, [id]);

  const updateStatus = async (appId, status) => {
    setUpdating(p => ({ ...p, [appId]: true }));
    try {
      await api.patch(`/applications/${appId}/status`, { status });
      setApplicants(p => p.map(a => a._id === appId ? { ...a, status } : a));
      toast.success('Status updated');
    } catch { toast.error('Update failed'); }
    finally { setUpdating(p => ({ ...p, [appId]: false })); }
  };

  const viewCV = async (resumeId) => {
    try {
      const res = await api.get(`/resumes/${resumeId}/file`, { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      window.open(url, '_blank');
    } catch {
      toast.error('Unable to open resume PDF');
    }
  };

  if (loading) return <div className="flex"><HRSidebar /><div className="flex-1 flex items-center justify-center"><LoadingSpinner /></div></div>;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <HRSidebar />
      <main className="flex-1 p-8">
        <button onClick={() => navigate('/hr/applicants')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-6">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">{job?.title}</h1>
          <p className="text-gray-500">{job?.company} • {applicants.length} applicant{applicants.length !== 1 ? 's' : ''}</p>
        </div>

        <div className="flex gap-2 mb-6">
          <button onClick={() => setView('table')} className={`text-sm px-4 py-2 rounded-lg font-medium ${view === 'table' ? 'bg-indigo-600 text-white' : 'btn-secondary'}`}>All Applicants</button>
          <button onClick={() => setView('ranking')} className={`text-sm px-4 py-2 rounded-lg font-medium flex items-center gap-2 ${view === 'ranking' ? 'bg-indigo-600 text-white' : 'btn-secondary'}`}>
            <BarChart2 className="w-4 h-4" /> AI Ranking
          </button>
        </div>

        {view === 'table' ? (
          applicants.length === 0 ? (
            <EmptyState icon={Users} title="No applicants yet" description="Share this job posting to receive applications." />
          ) : (
            <div className="card overflow-hidden p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      {['Candidate', 'Applied', 'Match Score', 'Status', 'Actions'].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {applicants.map(app => (
                      <tr key={app._id} className="hover:bg-gray-50">
                        <td className="px-4 py-4">
                          <p className="font-medium text-gray-900">{app.candidateId?.name}</p>
                          <p className="text-xs text-gray-500">{app.candidateId?.email}</p>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-500">{new Date(app.appliedAt).toLocaleDateString()}</td>
                        <td className="px-4 py-4">
                          {app.compatibilityScore !== null
                            ? <span className={`font-semibold ${app.compatibilityScore >= 70 ? 'text-green-600' : app.compatibilityScore >= 50 ? 'text-amber-600' : 'text-red-500'}`}>
                                {Math.round(app.compatibilityScore)}%
                              </span>
                            : <span className="text-gray-400 text-sm">—</span>}
                        </td>
                        <td className="px-4 py-4"><StatusBadge status={app.status} /></td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <select value={app.status}
                              onChange={e => updateStatus(app._id, e.target.value)}
                              disabled={updating[app._id]}
                              className="text-sm border border-gray-300 rounded-lg px-2 py-1 focus:ring-2 focus:ring-indigo-500 outline-none">
                              {STATUSES.map(s => <option key={s}>{s}</option>)}
                            </select>
                            {app.resumeId?._id && (
                              <button type="button" onClick={() => viewCV(app.resumeId._id)}
                                className="text-xs text-indigo-600 hover:underline whitespace-nowrap">View CV</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )
        ) : (
          <div className="space-y-4">
            {ranking.length === 0 ? (
              <EmptyState icon={BarChart2} title="No ranked applicants" description="Applicants need to run resume analysis for ranking to work." />
            ) : ranking.map((r, i) => (
              <div key={r.applicationId} className="card">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${i === 0 ? 'bg-amber-500' : i === 1 ? 'bg-gray-400' : 'bg-orange-400'}`}>
                      #{i + 1}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{r.candidate?.name}</p>
                      <p className="text-sm text-gray-500">{r.candidate?.email}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-2xl font-bold ${r.compatibilityScore >= 70 ? 'text-green-600' : r.compatibilityScore >= 50 ? 'text-amber-500' : 'text-red-500'}`}>
                      {r.compatibilityScore !== null ? `${Math.round(r.compatibilityScore)}%` : '—'}
                    </p>
                    <p className="text-xs text-gray-500">Match Score</p>
                  </div>
                </div>
                {r.matchingSkills?.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs text-gray-500 mb-2">Matching Skills</p>
                    <div className="flex flex-wrap gap-1">{r.matchingSkills.map(s => <SkillBadge key={s} skill={s} variant="success" />)}</div>
                  </div>
                )}
                {r.summary && <p className="text-sm text-gray-600 mt-3 italic">{r.summary}</p>}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
