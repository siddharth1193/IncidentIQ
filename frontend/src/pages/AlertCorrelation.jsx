import { useState } from 'react'
import { GitCompareArrows, Sparkles } from 'lucide-react'
import './AlertCorrelation.css'

const sampleAlerts = [
  { id: 'ALT-2081', time: '10:42:11', service: 'Payment API', severity: 'Critical', message: 'Upstream request timeout rate exceeded threshold' },
  { id: 'ALT-2082', time: '10:42:17', service: 'Payment API', severity: 'High', message: 'HTTP 502 response rate increased' },
  { id: 'ALT-2083', time: '10:43:02', service: 'Checkout', severity: 'High', message: 'Checkout requests failing for payment step' },
  { id: 'ALT-2079', time: '10:38:45', service: 'Email Service', severity: 'Medium', message: 'Delivery queue processing slower than usual' },
]

function AlertCorrelation() {
  const [analysisState, setAnalysisState] = useState('idle')

  const correlateAlerts = () => {
    setAnalysisState('loading')
    window.setTimeout(() => setAnalysisState(Math.random() < 0.15 ? 'error' : 'success'), 900)
  }

  return (
    <div className="alert-correlation-page">
      <header className="alert-correlation-header">
        <div>
          <h1>AI Alert Correlation</h1>
          <p>Find related alerts and review possible incident groupings.</p>
        </div>
        <button type="button" className="correlate-button" onClick={correlateAlerts} disabled={analysisState === 'loading'}>
          <Sparkles size={16} /> {analysisState === 'loading' ? 'Correlating…' : 'Correlate alerts'}
        </button>
      </header>

      <section className="correlation-panel">
        <div className="correlation-panel-heading">
          <div><h2>Recent alerts</h2><p>Sample alert data for this frontend demo</p></div>
          <span>{sampleAlerts.length} alerts</span>
        </div>
        <div className="correlation-table-wrap">
          <table className="correlation-table">
            <thead><tr><th>ALERT</th><th>TIME</th><th>SERVICE</th><th>SEVERITY</th><th>MESSAGE</th></tr></thead>
            <tbody>{sampleAlerts.map((alert) => (
              <tr key={alert.id}><td className="correlation-alert-id">{alert.id}</td><td>{alert.time}</td><td>{alert.service}</td><td><span className={`correlation-severity ${alert.severity.toLowerCase()}`}>{alert.severity}</span></td><td>{alert.message}</td></tr>
            ))}</tbody>
          </table>
        </div>
      </section>

      {analysisState === 'loading' && <p className="correlation-status">Comparing alert timing, services, and messages…</p>}
      {analysisState === 'error' && <p className="correlation-error" role="alert">Mock correlation failed. Please try again.</p>}
      {analysisState === 'success' && (
        <section className="correlation-result" aria-live="polite">
          <div className="correlation-result-title"><GitCompareArrows size={18} /><h2>Possible correlation</h2></div>
          <p className="correlation-disclaimer">Frontend mock suggestion. Review before taking action; no incident fields or alerts were changed.</p>
          <h3>Related alert group</h3>
          <p><strong>ALT-2081, ALT-2082, and ALT-2083</strong> may be connected by their timing and shared payment flow.</p>
          <h3>Correlation hypothesis</h3>
          <p>The payment upstream timeout may be contributing to 502 responses and checkout failures. This is a hypothesis, not a confirmed cause.</p>
          <h3>Suggested next step</h3>
          <p>Review these alerts together and compare them with Payment API and Checkout traces. You can decide whether to link them to an incident.</p>
        </section>
      )}
    </div>
  )
}

export default AlertCorrelation
