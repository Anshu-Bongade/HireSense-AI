import { Link } from 'react-router-dom';
import { Zap, Brain, FileSearch, Users, BarChart3, ArrowRight, Star } from 'lucide-react';

const features = [
  { icon: Brain, title: 'RAG-Powered Analysis', desc: 'True Retrieval-Augmented Generation — your resume is semantically chunked, embedded, and matched against job requirements.', bg: 'bg-indigo-50', text: 'text-indigo-600' },
  { icon: FileSearch, title: 'Smart Resume Intelligence', desc: 'AI extracts skills, experience, and projects from your PDF. Get compatibility scores with detailed evidence.', bg: 'bg-violet-50', text: 'text-violet-600' },
  { icon: BarChart3, title: 'Real Compatibility Scores', desc: 'Deterministic scoring across skills (60%), experience (20%), projects (15%), and education (5%).', bg: 'bg-green-50', text: 'text-green-600' },
  { icon: Users, title: 'AI Candidate Ranking', desc: 'HR gets applicants ranked by semantic relevance. See matching and missing skills at a glance.', bg: 'bg-amber-50', text: 'text-amber-600' },
];

const steps = [
  { n: '1', title: 'Upload Resume', desc: 'PDF is extracted, cleaned, chunked, and embedded into our vector database.' },
  { n: '2', title: 'Browse & Analyze', desc: 'Select any job. Our RAG pipeline retrieves relevant resume sections and compares them.' },
  { n: '3', title: 'Get AI Insights', desc: 'Gemini generates evidence-based suggestions. Apply with confidence.' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <nav className="border-b border-gray-100 bg-white/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-900 text-lg">HireSense AI</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-gray-900 px-4 py-2">Sign In</Link>
            <Link to="/register" className="btn-primary text-sm">Get Started Free</Link>
          </div>
        </div>
      </nav>

      <section className="max-w-7xl mx-auto px-4 py-24 text-center">
        <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 text-xs font-medium px-3 py-1.5 rounded-full mb-6">
          <Star className="w-3 h-3" /> RAG-Powered Resume Intelligence
        </div>
        <h1 className="text-5xl font-bold text-gray-900 mb-6 leading-tight">
          Smarter Hiring.<br />
          <span className="text-indigo-600">Better Career Opportunities.</span>
        </h1>
        <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10">
          HireSense AI uses Retrieval-Augmented Generation to deliver precise resume-job compatibility analysis, evidence-based AI suggestions, and intelligent candidate ranking — all powered by real data, never hallucinations.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link to="/register?role=candidate" className="btn-primary flex items-center gap-2 text-base px-6 py-3">
            Get Started <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/register?role=hr" className="btn-secondary text-base px-6 py-3">I'm Hiring</Link>
        </div>
      </section>

      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">Built for real intelligence</h2>
          <p className="text-center text-gray-500 mb-12">Not just keyword matching — a full RAG pipeline with semantic embeddings and grounded AI.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <div key={f.title} className="card hover:shadow-md transition-shadow">
                <div className={`w-10 h-10 rounded-lg ${f.bg} flex items-center justify-center mb-4`}>
                  <f.icon className={`w-5 h-5 ${f.text}`} />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 max-w-7xl mx-auto px-4">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((s) => (
            <div key={s.n} className="text-center">
              <div className="w-12 h-12 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">{s.n}</div>
              <h3 className="font-semibold text-gray-900 mb-2">{s.title}</h3>
              <p className="text-gray-500 text-sm">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-indigo-600 py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to get started?</h2>
          <p className="text-indigo-200 mb-8">Join candidates and recruiters using AI-powered resume intelligence.</p>
          <div className="flex items-center justify-center gap-4">
            <Link to="/register" className="bg-white text-indigo-600 font-semibold px-6 py-3 rounded-lg hover:bg-indigo-50 transition-colors">Start for Free</Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-indigo-600 rounded flex items-center justify-center">
              <Zap className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm font-semibold text-gray-700">HireSense AI</span>
          </div>
          <p className="text-xs text-gray-400">© 2026 HireSense AI. Built for technical demonstration.</p>
        </div>
      </footer>
    </div>
  );
}
