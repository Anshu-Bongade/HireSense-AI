import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import CandidateSidebar from '../../components/Layout/CandidateSidebar';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Send, User, Bot } from 'lucide-react';

const SUGGESTED_QUESTIONS = [
  "What are my strongest technical skills?",
  "Summarize my work experience.",
  "What projects have I worked on?",
  "How can I improve my resume for a software engineering role?",
];

export default function ResumeAssistant() {
  const [resume, setResume] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    api.get('/resumes/me').then(r => setResume(r.data.data.resume)).catch(() => {}).finally(() => setInitialLoading(false));
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (message = input) => {
    if (!message.trim() || loading) return;
    if (!resume) return toast.error('Please upload a resume first.');
    if (!resume.ingested) return toast.error('Resume is still being processed. Please wait a moment.');

    const userMsg = { role: 'user', content: message };
    setMessages(p => [...p, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post('/hr/ai/resume-chat', {
        resumeId: resume._id,
        message,
        history: messages.slice(-6),
      });
      setMessages(p => [...p, { role: 'assistant', content: res.data.data.answer }]);
    } catch (err) {
      const errMsg = err.response?.data?.message || 'AI service unavailable.';
      setMessages(p => [...p, { role: 'assistant', content: `Sorry, I encountered an error: ${errMsg}` }]);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) return <div className="flex"><CandidateSidebar /><div className="flex-1 flex items-center justify-center"><div className="animate-spin h-8 w-8 border-b-2 border-indigo-600 rounded-full" /></div></div>;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <CandidateSidebar />
      <main className="flex-1 flex flex-col p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">AI Resume Assistant</h1>
        <p className="text-gray-500 text-sm mb-6">Ask anything about your resume — powered by RAG.</p>

        {!resume ? (
          <div className="card border-amber-200 bg-amber-50">
            <p className="text-amber-800">Please <Link to="/candidate/resume" className="font-semibold underline">upload a resume</Link> first.</p>
          </div>
        ) : !resume.ingested ? (
          <div className="card border-blue-200 bg-blue-50">
            <p className="text-blue-800">Your resume is still being processed. Please wait a moment and refresh.</p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col card p-0 overflow-hidden">
            <div className="flex-1 overflow-y-auto p-6 space-y-4" style={{ minHeight: '400px', maxHeight: '550px' }}>
              {messages.length === 0 && (
                <div className="text-center py-8">
                  <Bot className="w-12 h-12 text-indigo-200 mx-auto mb-4" />
                  <p className="text-gray-500 mb-6">Ask me anything about your resume</p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {SUGGESTED_QUESTIONS.map(q => (
                      <button key={q} onClick={() => handleSend(q)}
                        className="text-xs border border-indigo-200 text-indigo-700 hover:bg-indigo-50 px-3 py-1.5 rounded-full transition-colors">
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg, i) => (
                <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {msg.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0 mt-1">
                      <Bot className="w-4 h-4 text-indigo-600" />
                    </div>
                  )}
                  <div className={`max-w-lg px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {msg.content}
                  </div>
                  {msg.role === 'user' && (
                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0 mt-1">
                      <User className="w-4 h-4 text-gray-600" />
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
                    <Bot className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div className="bg-gray-100 px-4 py-3 rounded-2xl">
                    <div className="flex gap-1">
                      {[0,1,2].map(i => <div key={i} className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.1}s` }} />)}
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="border-t border-gray-100 p-4">
              <div className="flex gap-3">
                <input
                  type="text" value={input} onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
                  placeholder="Ask about your resume..."
                  className="input-field flex-1"
                  disabled={loading}
                />
                <button onClick={() => handleSend()} disabled={loading || !input.trim()} className="btn-primary px-4">
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
