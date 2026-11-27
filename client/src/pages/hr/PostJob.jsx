import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import HRSidebar from '../../components/Layout/HRSidebar';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { X } from 'lucide-react';

export default function PostJob() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [prefSkillInput, setPrefSkillInput] = useState('');
  const [form, setForm] = useState({
    title: '', company: '', location: '', employmentType: 'Full-time', experience: '',
    salaryRange: '', requiredSkills: [], preferredSkills: [],
    description: '', responsibilities: '', qualifications: '',
    deadline: '', isActive: true,
  });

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
    if (form.description.trim().length < 50) return toast.error('Job description must be at least 50 characters.');
    setLoading(true);
    try {
      await api.post('/jobs', form);
      toast.success('Job posted successfully!');
      navigate('/hr/jobs');
    } catch (err) {
      toast.error(err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Failed to post job');
    } finally { setLoading(false); }
  };

  const field = (label, name, type = 'text', required = false, placeholder = '') => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label} {required && <span className="text-red-500">*</span>}</label>
      <input type={type} required={required} value={form[name]} placeholder={placeholder}
        onChange={e => setForm(p => ({ ...p, [name]: e.target.value }))} className="input-field" />
    </div>
  );

  return (
    <div className="flex min-h-screen bg-gray-50">
      <HRSidebar />
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Post a New Job</h1>
        <div className="max-w-3xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="card space-y-4">
              <h2 className="font-semibold text-gray-900">Basic Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {field('Job Title', 'title', 'text', true, 'e.g. Senior Full-Stack Developer')}
                {field('Company', 'company', 'text', true, 'e.g. TechCorp Inc.')}
                {field('Location', 'location', 'text', true, 'e.g. Bangalore, Remote')}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Employment Type <span className="text-red-500">*</span></label>
                  <select value={form.employmentType} onChange={e => setForm(p => ({ ...p, employmentType: e.target.value }))} className="input-field">
                    {['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                {field('Experience Required', 'experience', 'text', true, 'e.g. 2-4 years')}
                {field('Salary Range', 'salaryRange', 'text', false, 'e.g. ₹15-25 LPA')}
                {field('Application Deadline', 'deadline', 'date')}
              </div>
            </div>

            <div className="card space-y-4">
              <h2 className="font-semibold text-gray-900">Skills</h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Required Skills <span className="text-red-500">*</span></label>
                <div className="flex gap-2 mb-2">
                  <input type="text" value={skillInput} onChange={e => setSkillInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill('required'))}
                    placeholder="Type a skill and press Enter" className="input-field flex-1" />
                  <button type="button" onClick={() => addSkill('required')} className="btn-secondary px-4">Add</button>
                </div>
                <div className="flex flex-wrap gap-2">{form.requiredSkills.map(s => (
                  <span key={s} className="flex items-center gap-1 bg-indigo-50 text-indigo-700 text-xs px-2.5 py-1 rounded-full border border-indigo-200">
                    {s}<button type="button" onClick={() => removeSkill('required', s)} className="text-indigo-400 hover:text-indigo-700"><X className="w-3 h-3" /></button>
                  </span>
                ))}</div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Preferred Skills</label>
                <div className="flex gap-2 mb-2">
                  <input type="text" value={prefSkillInput} onChange={e => setPrefSkillInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill('preferred'))}
                    placeholder="Type a skill and press Enter" className="input-field flex-1" />
                  <button type="button" onClick={() => addSkill('preferred')} className="btn-secondary px-4">Add</button>
                </div>
                <div className="flex flex-wrap gap-2">{form.preferredSkills.map(s => (
                  <span key={s} className="flex items-center gap-1 bg-gray-100 text-gray-600 text-xs px-2.5 py-1 rounded-full border border-gray-200">
                    {s}<button type="button" onClick={() => removeSkill('preferred', s)} className="text-gray-400 hover:text-gray-700"><X className="w-3 h-3" /></button>
                  </span>
                ))}</div>
              </div>
            </div>

            <div className="card space-y-4">
              <h2 className="font-semibold text-gray-900">Description</h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Job Description <span className="text-red-500">*</span> (min 50 chars)</label>
                <textarea rows={6} required value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  className="input-field resize-none" placeholder="Describe the role, team, and impact..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Responsibilities</label>
                <textarea rows={4} value={form.responsibilities} onChange={e => setForm(p => ({ ...p, responsibilities: e.target.value }))}
                  className="input-field resize-none" placeholder="Key responsibilities (one per line)" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Qualifications</label>
                <textarea rows={3} value={form.qualifications} onChange={e => setForm(p => ({ ...p, qualifications: e.target.value }))}
                  className="input-field resize-none" placeholder="Required qualifications and education" />
              </div>
            </div>

            <div className="flex gap-3">
              <button type="submit" disabled={loading} className="btn-primary px-8">
                {loading ? 'Posting...' : 'Post Job'}
              </button>
              <button type="button" onClick={() => navigate('/hr/jobs')} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
