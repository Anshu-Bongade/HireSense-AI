import { useState, useEffect, useRef } from 'react';
import CandidateSidebar from '../../components/Layout/CandidateSidebar';
import SkillBadge from '../../components/UI/SkillBadge';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Upload, FileText, Trash2, Eye, RefreshCw, CheckCircle } from 'lucide-react';

export default function MyResume() {
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const fileRef = useRef();

  const fetchResume = async () => {
    try {
      const res = await api.get('/resumes/me');
      setResume(res.data.data.resume);
    } catch { setResume(null); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchResume(); }, []);

  // Poll if resume is uploaded but not yet ingested
  useEffect(() => {
    if (!resume || resume.ingested) return;
    const timer = setInterval(fetchResume, 4000);
    return () => clearInterval(timer);
  }, [resume]);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== 'application/pdf') return toast.error('Only PDF files are accepted.');
    if (file.size > 5 * 1024 * 1024) return toast.error('File must be under 5MB.');

    setUploading(true);
    const formData = new FormData();
    formData.append('resume', file);
    try {
      await api.post('/resumes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Resume uploaded! AI processing will complete shortly.');
      await fetchResume();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete your resume? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await api.delete(`/resumes/${resume._id}`);
      toast.success('Resume deleted.');
      setResume(null);
    } catch { toast.error('Delete failed'); }
    finally { setDeleting(false); }
  };

  const viewPDF = async () => {
    try {
      const res = await api.get(`/resumes/${resume._id}/file`, { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      window.open(url, '_blank');
    } catch {
      toast.error('Unable to preview PDF');
    }
  };

  if (loading) return <div className="flex"><CandidateSidebar /><div className="flex-1 flex items-center justify-center"><LoadingSpinner /></div></div>;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <CandidateSidebar />
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">My Resume</h1>

        {!resume ? (
          <div className="max-w-lg">
            <div className="card border-2 border-dashed border-gray-300 hover:border-indigo-400 transition-colors cursor-pointer text-center py-12"
              onClick={() => fileRef.current?.click()}>
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="font-semibold text-gray-900 mb-2">Upload your resume</h3>
              <p className="text-sm text-gray-500 mb-4">PDF format, up to 5MB</p>
              <button type="button" className="btn-primary text-sm" disabled={uploading}>
                {uploading ? 'Uploading...' : 'Choose PDF File'}
              </button>
            </div>
            <input ref={fileRef} type="file" accept=".pdf,application/pdf" onChange={handleUpload} className="hidden" />
          </div>
        ) : (
          <div className="max-w-3xl space-y-6">
            <div className="card">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-red-50 rounded-xl">
                    <FileText className="w-6 h-6 text-red-500" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{resume.originalFileName}</p>
                    <p className="text-sm text-gray-500">Uploaded {new Date(resume.uploadedAt).toLocaleDateString()}</p>
                    <p className="text-xs text-gray-400">Version {resume.documentVersion}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={viewPDF} className="btn-secondary text-sm flex items-center gap-1.5">
                    <Eye className="w-4 h-4" /> View
                  </button>
                  <button onClick={() => fileRef.current?.click()} disabled={uploading} className="btn-secondary text-sm flex items-center gap-1.5">
                    <RefreshCw className="w-4 h-4" /> Replace
                  </button>
                  <button onClick={handleDelete} disabled={deleting} className="border border-red-200 text-red-600 hover:bg-red-50 text-sm px-3 py-2 rounded-lg flex items-center gap-1.5 transition-colors">
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                </div>
              </div>
              <input ref={fileRef} type="file" accept=".pdf,application/pdf" onChange={handleUpload} className="hidden" />
            </div>

            <div className={`card border ${resume.ingested ? 'border-green-200 bg-green-50' : 'border-amber-200 bg-amber-50'}`}>
              <div className="flex items-center gap-3">
                {resume.ingested
                  ? <><CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" /><p className="text-sm text-green-800 font-medium">AI processing complete — resume indexed in vector database</p></>
                  : <><div className="animate-spin rounded-full h-5 w-5 border-b-2 border-amber-600 flex-shrink-0" /><p className="text-sm text-amber-800 font-medium">AI processing in progress... (may take 1-2 minutes)</p></>
                }
              </div>
            </div>

            {resume.extractedSkills?.length > 0 && (
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-3">Detected Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {resume.extractedSkills.map(s => <SkillBadge key={s} skill={s} variant="success" />)}
                </div>
              </div>
            )}
            {resume.extractedText && (
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-3">Extracted Text Preview</h3>
                <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line max-h-64 overflow-y-auto">
                  {resume.extractedText.substring(0, 1200)}{resume.extractedText.length > 1200 ? '...' : ''}
                </p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
