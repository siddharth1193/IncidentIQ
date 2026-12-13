import { useState } from 'react'
import { ScanSearch, Sparkles, PlusCircle, Lock } from 'lucide-react'
import { useIncidents } from '../context/useIncidents'
import { canAccessPage } from '../data/itsmData'
import './LogAnalyzer.css'

const sampleLogs = `2026-12-06T10:42:11Z ERROR payment-api upstream request timed out after 5000ms
2026-12-06T10:42:12Z WARN payment-api retry attempt=1 request_id=req-8421
2026-12-06T10:42:17Z ERROR payment-api upstream request timed out after 5000ms
2026-12-06T10:42:18Z ERROR checkout request failed request_id=req-8421 status=502`

function LogAnalyzer({ onNavigate }) {
  const { currentUser, raiseIncident } = useIncidents()
  const [logs, setLogs] = useState(sampleLogs)
  const [analysisState, setAnalysisState] = useState('idle')
  const [findings, setFindings] = useState(null)
  const [createdNotice, setCreatedNotice] = useState('')

  if (!canAccessPage(currentUser, 'AI Log Analyzer')) {
    return (
      <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', color: '#9a3412', padding: '24px', borderRadius: '12px' }}>
        <Lock size={22} />
        <h2 style={{ margin: '8px 0 4px' }}>Access Restricted</h2>
        <p style={{ margin: 0 }}>AI Log Analyzer is available only to Assigned Engineers and Administrators.</p>
      </div>
    )
  }

  const analyzeLogs = () => {
    if (!logs.trim()) return
    setAnalysisState('loading')
    setCreatedNotice('')
    window.setTimeout(() => {
      const lines = logs.trim().split(/\r?\n/)
      const errors = lines.filter((l) => /\bERROR\b|\bFATAL\b|502|503|timeout/i.test(l)).length
      const warns = lines.filter((l) => /\bWARN\b|retry|slow/i.test(l)).length
      const reqIds = [...new Set(logs.match(/req-[a-zA-Z0-9_-]+/g) || [])]

      setFindings({
        totalLines: lines.length,
        errors,
        warns,
        reqIds,
        summary: `Detected ${errors} error(s) and ${warns} warning/retry signal(s) across ${lines.length} log entries.`,
      })
      setAnalysisState('success')
    }, 450)
  }

  const handleCreateFromLogs = () => {
    const res = raiseIncident({
      title: `Log anomaly: ${findings?.errors || 1} upstream errors detected`,
      description: logs.slice(0, 260),
      service: logs.toLowerCase().includes('db') ? 'Customer DB' : logs.toLowerCase().includes('server') ? 'Infrastructure Server' : 'Payment Service',
      priority: findings?.errors >= 3 ? 'High' : 'Medium',
    })
    if (res.ok) {
      setCreatedNotice(`Created ${res.incident.id} -> Routed to ${res.incident.assignmentGroup} (${res.incident.assignee}).`)
    }
  }

  return (
    <div className="log-analyzer-page" data-testid="log-analyzer-page">
      <header className="log-analyzer-header">
        <div>
          <h1>AI Log Analyzer</h1>
          <p>Extract error signatures, trace request IDs, and convert findings into routed incidents.</p>
        </div>
      </header>
      <section className="log-analyzer-card">
        <label htmlFor="log-input">Log entries</label>
        <textarea
          id="log-input"
          rows="8"
          value={logs}
          onChange={(event) => {
            setLogs(event.target.value)
            setAnalysisState('idle')
          }}
          placeholder="Paste log entries here…"
        />
        <div className="log-analyzer-actions">
          <span>AI-assisted log interpretation &amp; evidence extraction</span>
          <button type="button" onClick={analyzeLogs} disabled={analysisState === 'loading' || !logs.trim()}>
            <Sparkles size={16} /> {analysisState === 'loading' ? 'Analyzing…' : 'Analyze logs'}
          </button>
        </div>

        {analysisState === 'loading' && <p className="log-analyzer-status">Reviewing log patterns…</p>}

        {analysisState === 'success' && findings && (
          <div className="log-analyzer-results" aria-live="polite">
            <div className="log-analyzer-notice" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <span>
                <ScanSearch size={16} /> {findings.summary}
              </span>
              <button
                type="button"
                onClick={handleCreateFromLogs}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  border: 'none',
                  borderRadius: '6px',
                  background: '#2563eb',
                  color: '#ffffff',
                  fontSize: '12px',
                  fontWeight: 600,
                }}
              >
                <PlusCircle size={14} /> Create Routed Incident
              </button>
            </div>

            {createdNotice && (
              <div style={{ marginTop: '10px', padding: '10px 12px', borderRadius: '8px', background: '#f0fdf4', color: '#15803d', fontSize: '13px', fontWeight: 600 }}>
                {createdNotice}{' '}
                <button
                  type="button"
                  onClick={() => onNavigate?.('Engineer Dashboard')}
                  style={{ marginLeft: '8px', border: 'none', background: 'transparent', color: '#1d4ed8', textDecoration: 'underline', fontWeight: 700 }}
                >
                  Open in Engineer Dashboard
                </button>
              </div>
            )}

            <h2>Pattern hypotheses</h2>
            <ul>
              <li><strong>Upstream Timeout:</strong> Repeated timeout errors followed by retry attempts are degrading checkout reliability.</li>
              <li><strong>Retry Amplification:</strong> Sequential retries extend request duration before returning HTTP 502.</li>
            </ul>
            <h2>Suggested investigation</h2>
            <ol>
              <li>Check upstream dependency latency around the earliest ERROR timestamp.</li>
              <li>
                Trace {findings.reqIds.length > 0 ? <code>{findings.reqIds.join(', ')}</code> : 'affected request IDs'} across gateway and downstream services.
              </li>
              <li>Review timeout and circuit-breaker thresholds before applying configuration fix.</li>
            </ol>
          </div>
        )}
      </section>
    </div>
  )
}

export default LogAnalyzer
