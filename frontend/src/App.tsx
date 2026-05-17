import React, { lazy, Suspense, useState } from 'react'
import { UploadZone } from './components/UploadZone'
import { ErrorBoundary } from './components/ErrorBoundary'
import type { AnalysisResult } from './types'
import { analyzeContract, fetchDemo } from './api/client'
import { Shield, Zap, FileSearch, Lock, Scale, ChevronDown } from 'lucide-react'

const AnalysisDashboard = lazy(() =>
  import('./components/AnalysisDashboard').then((m) => ({ default: m.AnalysisDashboard }))
)

function App(): React.ReactElement {
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleUpload = async (file: File): Promise<void> => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await analyzeContract(file)
      setResult(data)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Analysis failed. Please try again.'
      setError(msg)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDemo = async (): Promise<void> => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await fetchDemo()
      setResult(data)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Demo failed to load'
      setError(msg)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-indigo-600 focus:text-white focus:rounded-lg focus:outline-none"
      >
        Skip to main content
      </a>

      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40" role="banner">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Shield size={18} className="text-white" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">LexGuard</h1>
            <span className="hidden sm:inline text-xs text-slate-400 border border-slate-200 rounded-full px-2 py-0.5 ml-1">AI Legal Intelligence</span>
          </div>
          <nav className="flex items-center gap-6" aria-label="Main navigation">
            <a href="#analyzer" className="text-sm text-slate-600 hover:text-indigo-600 transition-colors">Analyzer</a>
            <a href="#about" className="text-sm text-slate-600 hover:text-indigo-600 transition-colors">About</a>
            <a href="#how-it-works" className="text-sm text-slate-600 hover:text-indigo-600 transition-colors">How It Works</a>
          </nav>
        </div>
      </header>

      <main id="main-content" role="main">
        {!result ? (
          <>
            {/* Hero */}
            <section className="bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 text-white py-20 px-6">
              <div className="max-w-4xl mx-auto text-center">
                <div className="inline-flex items-center gap-2 bg-indigo-800/50 border border-indigo-700/50 rounded-full px-4 py-1.5 mb-6 text-sm text-indigo-200">
                  <Zap size={13} aria-hidden="true" />
                  Powered by Google Gemini 2.5
                </div>
                <h2 className="text-4xl sm:text-5xl font-bold mb-5 leading-tight tracking-tight">
                  Know What You're<br />
                  <span className="text-indigo-300">Signing Before You Sign</span>
                </h2>
                <p className="text-lg text-indigo-200 max-w-2xl mx-auto mb-8 leading-relaxed">
                  LexGuard uses a two-pass adversarial AI pipeline to identify hidden risks, unfair clauses, and legal landmines in any contract — in under 60 seconds.
                </p>
                <div className="flex flex-wrap justify-center gap-6 text-sm text-indigo-300">
                  {[['41', 'Clause Types'], ['2-Pass', 'AI Analysis'], ['<60s', 'Analysis Time'], ['PDF/DOCX', 'Supported']].map(([val, label]) => (
                    <div key={label} className="text-center">
                      <div className="text-2xl font-bold text-white">{val}</div>
                      <div>{label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Analyzer */}
            <section id="analyzer" className="py-16 px-6">
              <div className="max-w-3xl mx-auto">
                <UploadZone onUpload={handleUpload} isLoading={isLoading} error={error} />
                <div className="text-center mt-5">
                  <button
                    onClick={handleDemo}
                    disabled={isLoading}
                    className="inline-flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-800 font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="Load instant demo analysis without uploading a file"
                  >
                    <FileSearch size={15} aria-hidden="true" />
                    {isLoading ? 'Loading...' : 'Try a demo — instant sample analysis'}
                  </button>
                </div>
              </div>
            </section>

            {/* Features */}
            <section className="bg-white border-t border-b border-slate-200 py-14 px-6">
              <div className="max-w-5xl mx-auto">
                <h3 className="text-center text-xs font-semibold text-slate-400 uppercase tracking-widest mb-10">What LexGuard Catches</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[
                    { icon: Lock, title: 'Hidden Liabilities', desc: 'Unlimited indemnification clauses, uncapped damages, and one-sided liability shifts buried in legal boilerplate.' },
                    { icon: Scale, title: 'IP Ownership Traps', desc: 'Broad IP assignment clauses that transfer your work, inventions, or side-projects to the other party.' },
                    { icon: Shield, title: 'Non-Compete & Solicit', desc: 'Overly broad restrictions that limit your career mobility, geographic scope, and future business opportunities.' },
                    { icon: Zap, title: 'Termination Landmines', desc: 'Lopsided termination rights, inadequate notice periods, and clauses that strip benefits on exit.' },
                    { icon: FileSearch, title: 'Data & Privacy Risks', desc: 'Excessive data collection rights, GDPR exposure, and consent language you never intended to agree to.' },
                    { icon: Lock, title: 'Governing Law Traps', desc: 'Inconvenient jurisdiction clauses and forced arbitration provisions that eliminate your legal remedies.' },
                  ].map(({ icon: Icon, title, desc }) => (
                    <div key={title} className="p-5 rounded-xl border border-slate-100 bg-slate-50 hover:border-indigo-200 hover:bg-indigo-50/30 transition-all">
                      <div className="w-9 h-9 bg-indigo-100 rounded-lg flex items-center justify-center mb-3">
                        <Icon size={17} className="text-indigo-600" aria-hidden="true" />
                      </div>
                      <h4 className="font-semibold text-slate-800 mb-1.5 text-sm">{title}</h4>
                      <p className="text-xs text-slate-500 leading-relaxed">{desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* How It Works */}
            <section id="how-it-works" className="py-16 px-6">
              <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12">
                  <h3 className="text-2xl font-bold text-slate-900 mb-3">How It Works</h3>
                  <p className="text-slate-500 text-sm max-w-xl mx-auto">A multi-agent AI pipeline modeled after how real legal teams analyze contracts</p>
                </div>
                <div className="relative">
                  <div className="hidden md:block absolute top-8 left-[calc(16.6%-1px)] right-[calc(16.6%-1px)] h-0.5 bg-gradient-to-r from-indigo-200 via-indigo-400 to-indigo-200" aria-hidden="true" />
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {[
                      { step: '01', title: 'Document Parsing', desc: 'Your contract is parsed from PDF, DOCX, or image format. Text is extracted, sanitized, and structured for analysis.' },
                      { step: '02', title: 'Clause Extraction', desc: 'A Gemini agent maps your contract against 41 CUAD legal clause types, extracting every relevant provision.' },
                      { step: '03', title: 'Risk Scoring', desc: 'Two adversarial AI passes score each clause 1–10. Pass 1 scores risk. Pass 2 simulates how opposing counsel could exploit it.' },
                    ].map(({ step, title, desc }) => (
                      <div key={step} className="text-center relative">
                        <div className="w-16 h-16 bg-indigo-600 text-white rounded-2xl flex items-center justify-center mx-auto mb-4 text-lg font-bold shadow-lg shadow-indigo-200">
                          {step}
                        </div>
                        <h4 className="font-bold text-slate-800 mb-2">{title}</h4>
                        <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* About */}
            <section id="about" className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white py-16 px-6">
              <div className="max-w-4xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                  <div>
                    <p className="text-indigo-400 text-xs font-semibold uppercase tracking-widest mb-3">About LexGuard</p>
                    <h3 className="text-3xl font-bold mb-5 leading-tight">Legal Intelligence for Everyone</h3>
                    <p className="text-slate-300 text-sm leading-relaxed mb-4">
                      Most people sign contracts they don't fully understand. Lawyers are expensive. Legal jargon is impenetrable. LexGuard bridges that gap — giving individuals and small teams the same contract intelligence that was previously only available to large corporations with in-house legal teams.
                    </p>
                    <p className="text-slate-400 text-sm leading-relaxed">
                      Built on Google's Gemini 2.5 Flash with a two-pass adversarial reasoning architecture, LexGuard doesn't just summarize — it reasons about how each clause could be weaponized against you, then gives you actionable negotiation advice.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { label: 'Google Gemini 2.5', sub: 'AI Engine' },
                      { label: 'Cloud Run', sub: 'Deployment' },
                      { label: 'Cloud Firestore', sub: 'Storage' },
                      { label: 'Cloud Storage', sub: 'Documents' },
                    ].map(({ label, sub }) => (
                      <div key={label} className="bg-white/5 border border-white/10 rounded-xl p-4">
                        <div className="text-xs text-indigo-300 mb-1">Google Cloud</div>
                        <div className="font-semibold text-white text-sm">{label}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{sub}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* CTA */}
            <section className="py-14 px-6 text-center">
              <div className="max-w-xl mx-auto">
                <ChevronDown size={24} className="text-indigo-400 mx-auto mb-4 animate-bounce" aria-hidden="true" />
                <h3 className="text-xl font-bold text-slate-800 mb-3">Ready to analyze your contract?</h3>
                <p className="text-slate-500 text-sm mb-6">Upload a PDF or DOCX file and get results in under 60 seconds. Free to try.</p>
                <a
                  href="#analyzer"
                  className="inline-flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl font-medium text-sm hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100"
                >
                  <FileSearch size={16} aria-hidden="true" />
                  Analyze a Contract
                </a>
              </div>
            </section>
          </>
        ) : (
          <div className="max-w-5xl mx-auto px-6 py-8">
            <ErrorBoundary>
              <Suspense
                fallback={
                  <div aria-busy="true" aria-label="Loading analysis..." className="text-center py-16 text-slate-500">
                    Loading analysis...
                  </div>
                }
              >
                <AnalysisDashboard result={result} onReset={() => setResult(null)} />
              </Suspense>
            </ErrorBoundary>
          </div>
        )}

        {/* Footer */}
        <footer className="border-t border-slate-200 bg-white py-6 px-6 text-center" role="contentinfo">
          <div className="flex items-center justify-center gap-2 text-slate-400 text-xs">
            <div className="w-5 h-5 bg-indigo-600 rounded flex items-center justify-center">
              <Shield size={11} className="text-white" aria-hidden="true" />
            </div>
            <span>LexGuard — AI Contract Risk Analyzer</span>
            <span className="text-slate-300">·</span>
            <span>Not legal advice. For informational purposes only.</span>
          </div>
        </footer>
      </main>
    </div>
  )
}

export default App
