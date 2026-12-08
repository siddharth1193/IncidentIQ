import { useState } from 'react'
import { ScanSearch, Sparkles } from 'lucide-react'
import './LogAnalyzer.css'

const sampleLogs = `2026-12-06T10:42:11Z ERROR payment-api upstream request timed out after 5000ms\n2026-12-06T10:42:12Z WARN payment-api retry attempt=1 request_id=req-8421\n2026-12-06T10:42:17Z ERROR payment-api upstream request timed out after 5000ms\n2026-12-06T10:42:18Z ERROR checkout request failed request_id=req-8421 status=502`

function LogAnalyzer() {
  const [logs, setLogs] = useState(sampleLogs)
  const [analysisState, setAnalysisState] = useState('idle')

  const analyzeLogs = () => {
    if (!logs.trim()) return
    setAnalysisState('loading')
    window.setTimeout(() => {
      setAnalysisState(Math.random() < 0.15 ? 'error' : 'success')
    }, 900)
  }

  return (
    <div className="log-analyzer-page">
      <header className="log-analyzer-header">
        <div>
          <h1>AI Log Analyzer</h1>
          <p>Paste service logs to explore patterns and investigation ideas.</p>
        </div>
      </header>
      <section className="log-analyzer-card">
        <label htmlFor="log-input">Log entries</label>
        <textarea id="log-input" rows="9" value={logs} onChange={(event) => { setLogs(event.target.value); setAnalysisState('idle') }} placeholder="Paste log entries here…" />
        <div className="log-analyzer-actions">
          <span>Frontend mock only. Logs are not sent to a service.</span>
          <button type="button" onClick={analyzeLogs} disabled={analysisState === 'loading' || !logs.trim()}>
            <Sparkles size={16} /> {analysisState === 'loading' ? 'Analyzing…' : 'Analyze logs'}
          </button>
        </div>
        {analysisState === 'loading' && <p className="log-analyzer-status">Reviewing log patterns…</p>}
        {analysisState === 'error' && <p className="log-analyzer-error" role="alert">Mock analysis failed. Please try again.</p>}
        {analysisState === 'success' && (
          <div className="log-analyzer-results" aria-live="polite">
            <div className="log-analyzer-notice"><ScanSearch size={16} /> Mock analysis · Suggestions only</div>
            <h2>Summary</h2>
            <p>Repeated upstream timeouts are followed by retries and a failed checkout request returning 502.</p>
            <h2>Pattern hypotheses</h2>
            <ul>
              <li><strong>Hypothesis:</strong> An upstream dependency may be slow or unavailable.</li>
              <li><strong>Hypothesis:</strong> Retry behavior may be extending request failure time.</li>
            </ul>
            <h2>Suggested investigation</h2>
            <ol>
              <li>Check upstream dependency health and latency around the timestamps shown.</li>
              <li>Trace request <code>req-8421</code> across payment and checkout services.</li>
              <li>Review retry and timeout settings alongside recent deployments.</li>
            </ol>
          </div>
        )}
      </section>
    </div>
  )
}

export default LogAnalyzer
