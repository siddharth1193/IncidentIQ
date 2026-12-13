import { useState } from 'react'
import { GitCompareArrows, Sparkles, Link2, Lock } from 'lucide-react'
import { useIncidents } from '../context/useIncidents'
import { canAccessPage } from '../data/itsmData'
import './AlertCorrelation.css'

const sampleAlerts = [
  { id: 'ALT-2081', time: '10:42:11', service: 'Payment Service', severity: 'Critical', message: 'Upstream request timeout rate exceeded threshold' },
  { id: 'ALT-2082', time: '10:42:17', service: 'Payment Service', severity: 'High', message: 'HTTP 502 response rate increased' },
  { id: 'ALT-2083', time: '10:43:02', service: 'API Gateway', severity: 'High', message: 'Checkout requests failing for payment step' },
  { id: 'ALT-2079', time: '10:38:45', service: 'Notification Service', severity: 'Medium', message: 'Delivery queue processing slower than usual' },
]

function AlertCorrelation({ onNavigate }) {
  const { currentUser, raiseIncident } = useIncidents()
  const [analysisState, setAnalysisState] = useState('idle')
  const [linkedIncident, setLinkedIncident] = useState(null)

  if (!canAccessPage(currentUser, 'AI Alert Correlation')) {
    return (
      <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', color: '#9a3412', padding: '24px', borderRadius: '12px' }}>
        <Lock size={22} />
        <h2 style={{ margin: '8px 0 4px' }}>Access Restricted</h2>
        <p style={{ margin: 0 }}>AI Alert Correlation is available only to Assigned Engineers and Administrators.</p>
      </div>
    )
  }

  const correlateAlerts = () => {
    setAnalysisState('loading')
    setLinkedIncident(null)
    window.setTimeout(() => setAnalysisState('success'), 450)
  }

  const handleEscalateCorrelated = () => {
    const res = raiseIncident({
      title: 'Correlated Payment & Gateway 502 Timeout Storm (ALT-2081/2082/2083)',
      description: 'Correlated alerts ALT-2081, ALT-2082, and ALT-2083 indicate payment upstream timeouts cascading into API Gateway 502 failures.',
      service: 'Payment Service',
      priority: 'Critical',
    })
    if (res.ok) {
      setLinkedIncident(res.incident)
    }
  }

  return (
    <div className="alert-correlation-page" data-testid="alert-correlation-page">
      <header className="alert-correlation-header">
        <div>
          <h1>AI Alert Correlation</h1>
          <p>Detect incident storms, suppress alert noise, and group related alerts into a routed incident.</p>
        </div>
        <button type="button" className="correlate-button" onClick={correlateAlerts} disabled={analysisState === 'loading'}>
          <Sparkles size={16} /> {analysisState === 'loading' ? 'Correlating…' : 'Correlate alerts'}
        </button>
      </header>

      <section className="correlation-panel">
        <div className="correlation-panel-heading">
          <div>
            <h2>Active Monitoring Alerts</h2>
            <p>Incoming telemetry alerts evaluated for storm correlation</p>
          </div>
          <span>{sampleAlerts.length} alerts</span>
        </div>
        <div className="correlation-table-wrap">
          <table className="correlation-table">
            <thead>
              <tr>
                <th>ALERT</th>
                <th>TIME</th>
                <th>SERVICE</th>
                <th>SEVERITY</th>
                <th>MESSAGE</th>
              </tr>
            </thead>
            <tbody>
              {sampleAlerts.map((alert) => (
                <tr key={alert.id}>
                  <td className="correlation-alert-id">{alert.id}</td>
                  <td>{alert.time}</td>
                  <td>{alert.service}</td>
                  <td>
                    <span className={`correlation-severity ${alert.severity.toLowerCase()}`}>
                      {alert.severity}
                    </span>
                  </td>
                  <td>{alert.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {analysisState === 'loading' && <p className="correlation-status">Comparing alert timing, services, and messages…</p>}

      {analysisState === 'success' && (
        <section className="correlation-result" aria-live="polite">
          <div className="correlation-result-title" style={{ justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <GitCompareArrows size={18} />
              <h2>Correlated Alert Storm Detected</h2>
            </div>

            {!linkedIncident && (
              <button type="button" className="correlate-button" onClick={handleEscalateCorrelated}>
                <Link2 size={15} /> Create &amp; Route Unified Incident
              </button>
            )}
          </div>

          {linkedIncident && (
            <div style={{ margin: '10px 0', padding: '10px 12px', borderRadius: '8px', background: '#f0fdf4', color: '#15803d', fontSize: '13px', fontWeight: 600 }}>
              Created {linkedIncident.id} → Routed to {linkedIncident.assignmentGroup} ({linkedIncident.assignee}).{' '}
              <button
                type="button"
                onClick={() => onNavigate?.('Engineer Dashboard')}
                style={{ marginLeft: '8px', border: 'none', background: 'transparent', color: '#1d4ed8', textDecoration: 'underline', fontWeight: 700 }}
              >
                Open in Engineer Dashboard
              </button>
            </div>
          )}

          <h3>Related alert group</h3>
          <p>
            <strong>ALT-2081, ALT-2082, and ALT-2083</strong> occurred within a 51-second window across the shared Payment &amp; API Gateway flow.
          </p>
          <h3>Correlation hypothesis</h3>
          <p>
            The Payment Service upstream timeout (ALT-2081) is triggering HTTP 502 responses (ALT-2082) and checkout step failures (ALT-2083).
          </p>
          <h3>Suggested next step</h3>
          <p>
            Route as a single incident to <strong>Application Support</strong> to eliminate duplicate tickets and accelerate root-cause investigation.
          </p>
        </section>
      )}
    </div>
  )
}

export default AlertCorrelation
