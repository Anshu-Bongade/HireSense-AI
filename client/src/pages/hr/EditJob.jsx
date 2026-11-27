import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import HRSidebar from '../../components/Layout/HRSidebar';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { X } from 'lucide-react';

export default function EditJob() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [skillInput, setSkillInput] = useState('');
  const [prefSkillInput, setPrefSkillInput] = useState('');
  const [form, setForm] = useState({
    title: '', company: '', location: '', employmentType: 'Full-time', experience: '',
    salaryRange: '', requiredSkills: [], preferredSkills: [],
    description: '', responsibilities: '', qualifications: '',
    deadline: '', isActive: true,
  });

  useEffect(() => {
    api.get(`/jobs/${id}`).then(r => {
      const j = r.data.data.job;
      setForm({
        title: j.title, company: j.company, location: j.location,
        employmentType: j.employmentType, experience: j.experience,
        salaryRange: j.salaryRange || '', requiredSkills: j.requiredSkills || [],
        preferredSkills: j.preferredSkills || [], description: j.description,
        responsibilities: j.responsibilities || '', qualifications: j.qualifications || '',
        deadline: j.deadline ? new Date(j.deadline).toISOString().split('T')[0] : '',
        isActive: j.isActive,
      });
    }).catch(() => toast.error('Job not found')).finally(() => setInitialLoading(false));
  }, [id]);

  const addSkill = (type) => {
    const val = type === 'required' ? skillInput.trim() : prefSkillInput.trim();
    if (!val) return;
    const key = type === 'required' ? 'requiredSkills' : 'preferredSkills';
    if (!form[key].includes(val)) setForm(p => ({ ...p, [key]: [...p[key], val] }));
    if (type === 'required') setSkillInput(''); else setPrefSkillInput('');
  };

  const removeSkill = (type, skill) => {
    const key = type === 'required' ? 'requiredSkills' : 'preferredSkills';
    setForm(p => ({ ...p, [key]: p[key].filter(s => s !== skill) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.requiredSkills.length === 0) return toast.error('Add at least one required skill.');
    setLoading(true);
    try {
      await api.put(`/jobs/${id}`, form);
      toast.success('Job updated!');
      navigate('/hr/jobs');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setLoading(false); }
  };

  if (initialLoading) return <div className="flex"><HRSidebar /><div className="flex-1 flex items-center justify-center"><LoadingSpinner /></div></div>;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <HRSidebar />
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Edit Job</h1>
        <div className="max-w-3xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="card space-y-4">
              <h2 className="font-semibold text-gray-900">Basic Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[['Job Title', 'title', true], ['Company', 'company', true], ['Location', 'location', true], ['Experience', 'experience', true], ['Salary Range', 'salaryRange', false]].map(([label, name, req]) => (
                  <div key={name}>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">{label} {req && <span className="text-red-500">*</span>}</label>
                    <input type="text" required={req} value={form[name]} onChange={e => setForm(p => ({ ...p, [name]: e.target.value }))} className="input-field" />
                  </div>
                ))}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Employment Type</label>
                  <select value={form.employmentType} onChange={e => setForm(p => ({ ...p, employmentType: e.target.value }))} className="input-field">
                    {['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Deadline</label>
                  <input type="date" value={form.deadline} onChange={e => setForm(p => ({ ...p, deadline: e.target.value }))} className="input-field" />
                </div>
              </div>
            </div>

            <div className="card space-y-4">
              <h2 className="font-semibold text-gray-900">Skills</h2>
              {[['Required Skills', 'required', skillInput, setSkillInput], ['Preferred Skills', 'preferred', prefSkillInput, setPrefSkillInput]].map(([label, type, val, setter]) => (
                <div key={type}>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
                  <div className="flex gap-2 mb-2">
                    <input type="text" value={val} onChange={e => setter(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill(type))}
                      className="input-field flex-1" placeholder="Press Enter to add" />
                    <button type="button" onClick={() => addSkill(type)} className="btn-secondary px-4">Add</button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(type === 'required' ? form.requiredSkills : form.preferredSkills).map(s => (
                      <span key={s} className="flex items-center gap-1 bg-indigo-50 text-indigo-700 text-xs px-2.5 py-1 rounded-full border border-indigo-200">
                        {s}<button type="button" onClick={() => removeSkill(type, s)} className="text-indigo-400 hover:text-indigo-700"><X className="w-3 h-3" /></button>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="card space-y-4">
              <h2 className="font-semibold text-gray-900">Description</h2>
              {[['Job Description', 'description', 6, true], ['Responsibilities', 'responsibilities', 4, false], ['Qualifications', 'qualifications', 3, false]].map(([label, name, rows, req]) => (
                <div key={name}>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{label} {req && <span className="text-red-500">*</span>}</label>
                  <textarea rows={rows} required={req} value={form[name]}
                    onChange={e => setForm(p => ({ ...p, [name]: e.target.value }))}
                    className="input-field resize-none" />
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <button type="submit" disabled={loading} className="btn-primary px-8">{loading ? 'Saving...' : 'Save Changes'}</button>
              <button type="button" onClick={() => navigate('/hr/jobs')} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
