import IncidentTrendChart from '../components/IncidentTrendChart'
import {
  AlertTriangle,
  Clock,
  CheckCircle2,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  CheckCheck,
} from 'lucide-react'
import { useIncidents } from '../context/useIncidents'
import { SERVICES_CATALOG, canAccessPage } from '../data/itsmData'
import './Dashboard.css'

function Dashboard({ onNavigate }) {
  const { currentUser, scopedIncidents, confirmResolution, setSelectedWorkbenchId } = useIncidents()

  const openCount = scopedIncidents.filter((i) => !['Resolved', 'Closed'].includes(i.status)).length
  const criticalCount = scopedIncidents.filter((i) => !['Resolved', 'Closed'].includes(i.status) && i.priority === 'Critical').length
  const slaAtRiskCount = scopedIncidents.filter((i) => !['Resolved', 'Closed'].includes(i.status) && (i.slaRisk === 'At Risk' || i.slaRisk === 'Warning')).length
  const awaitingConfirmCount = scopedIncidents.filter((i) => i.status === 'Resolved').length
  const resolvedOrClosedCount = scopedIncidents.filter((i) => ['Resolved', 'Closed'].includes(i.status)).length

  const isEmployeeOnly = currentUser?.role === 'USER' && !currentUser?.assignmentGroup

  const metrics = [
    {
      title: isEmployeeOnly ? 'My Open Tickets' : 'Open Incidents',
      value: String(openCount).padStart(2, '0'),
      change: isEmployeeOnly ? 'Active' : currentUser?.assignmentGroup || 'All Groups',
      trend: 'up',
      description: 'assigned & in progress',
      icon: AlertTriangle,
      color: 'blue',
    },
    {
      title: isEmployeeOnly ? 'Awaiting My Confirmation' : 'Critical Incidents',
      value: String(isEmployeeOnly ? awaitingConfirmCount : criticalCount).padStart(2, '0'),
      change: isEmployeeOnly ? 'Action Needed' : 'P1 Priority',
      trend: (isEmployeeOnly ? awaitingConfirmCount : criticalCount) > 0 ? 'up' : 'down',
      description: isEmployeeOnly ? 'confirm fix to close' : 'immediate attention',
      icon: Activity,
      color: isEmployeeOnly ? 'orange' : 'red',
    },
    {
      title: 'SLA At Risk',
      value: String(slaAtRiskCount).padStart(2, '0'),
      change: 'Predictive',
      trend: slaAtRiskCount > 0 ? 'up' : 'down',
      description: 'warning / near breach',
      icon: Clock,
      color: 'orange',
    },
    {
      title: 'Resolved / Closed',
      value: String(resolvedOrClosedCount).padStart(2, '0'),
      change: 'Confirmed',
      trend: 'down',
      description: 'service restored',
      icon: CheckCircle2,
      color: 'green',
    },
  ]

  return (
    <div className="dashboard" data-testid="overview-dashboard">
      {/* KPI Cards */}
      <section className="metrics-grid">
        {metrics.map((metric) => {
          const Icon = metric.icon

          return (
            <div className="metric-card" key={metric.title}>
              <div className="metric-top">
                <span className="metric-title">{metric.title}</span>
                <div className={`metric-icon ${metric.color}`}>
                  <Icon size={18} />
                </div>
              </div>

              <div className="metric-value">{metric.value}</div>

              <div className="metric-footer">
                <span className={`metric-change ${metric.trend}`}>
                  {metric.trend === 'up' ? (
                    <ArrowUpRight size={14} />
                  ) : (
                    <ArrowDownRight size={14} />
                  )}
                  {metric.change}
                </span>
                <span className="metric-description">{metric.description}</span>
              </div>
            </div>
          )
        })}
      </section>

      {/* Incident Trends Chart (Engineers & Admin) */}
      {!isEmployeeOnly && (
        <section className="dashboard-panel trends-panel">
          <div className="panel-header">
            <div>
              <h2>Incident Trends</h2>
              <p>Incidents created vs. resolved over the last 7 days</p>
            </div>

            <span className="trend-period">Last 7 days</span>
          </div>

          <div className="trends-panel-body">
            <IncidentTrendChart />
          </div>
        </section>
      )}

      {/* Main dashboard content */}
      <section className="dashboard-grid">
        {/* Incident table */}
        <div className="dashboard-panel incidents-panel">
          <div className="panel-header">
            <div>
              <h2>{isEmployeeOnly ? 'My Reported Incidents' : 'Recent Incidents'}</h2>
              <p>
                {isEmployeeOnly
                  ? 'Live status of tickets you submitted (confirm resolved tickets below)'
                  : 'Context-routed incidents within your authorized scope'}
              </p>
            </div>
            <button
              className="panel-link"
              data-testid="overview-view-all-btn"
              onClick={() => onNavigate?.('Incidents')}
            >
              View all
            </button>
          </div>

          <div className="incident-table-wrapper">
            <table className="incident-table">
              <thead>
                <tr>
                  <th>INCIDENT</th>
                  <th>ASSIGNMENT GROUP</th>
                  <th>ASSIGNED TO</th>
                  <th>PRIORITY</th>
                  <th>STATUS</th>
                  <th>{isEmployeeOnly ? 'ACTION' : 'CREATED'}</th>
                </tr>
              </thead>

              <tbody>
                {scopedIncidents.slice(0, 6).map((incident) => (
                  <tr
                    key={incident.id}
                    style={{ cursor: !isEmployeeOnly ? 'pointer' : 'default' }}
                    onClick={() => {
                      if (!isEmployeeOnly && canAccessPage(currentUser, 'Engineer Dashboard')) {
                        setSelectedWorkbenchId(incident.id)
                        onNavigate?.('Engineer Dashboard')
                      }
                    }}
                  >
                    <td>
                      <div className="incident-id">{incident.id}</div>
                      <div className="incident-title">{incident.title}</div>
                    </td>
                    <td>{incident.assignmentGroup}</td>
                    <td>{incident.assignee}</td>
                    <td>
                      <span className={`priority-badge ${incident.priority.toLowerCase()}`}>
                        {incident.priority}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`status-badge ${incident.status
                          .toLowerCase()
                          .replace(/\s+/g, '-')}`}
                      >
                        {incident.status}
                      </span>
                    </td>
                    <td className="incident-time" onClick={(e) => e.stopPropagation()}>
                      {isEmployeeOnly && incident.status === 'Resolved' ? (
                        <button
                          type="button"
                          data-testid={`overview-confirm-${incident.id}`}
                          onClick={() => confirmResolution(incident.id)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '5px 10px',
                            border: 'none',
                            borderRadius: '6px',
                            background: '#16a34a',
                            color: '#ffffff',
                            fontSize: '11px',
                            fontWeight: 600,
                          }}
                        >
                          <CheckCheck size={13} /> Confirm &amp; Close
                        </button>
                      ) : (
                        incident.created
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Panel: Employee Workflow Guide OR Service Health */}
        {isEmployeeOnly ? (
          <div className="dashboard-panel services-panel">
            <div className="panel-header">
              <div>
                <h2>How Incident Resolution Works</h2>
                <p>Your end-to-end support lifecycle</p>
              </div>
            </div>

            <div className="service-list" style={{ fontSize: '12.5px', color: '#334155', lineHeight: 1.6 }}>
              <div className="service-row">
                <div><strong>1. Raise Incident</strong> — Describe your issue on the Incidents page.</div>
              </div>
              <div className="service-row">
                <div><strong>2. Smart Routing</strong> — System routes it automatically to the right team (e.g., Server Operations).</div>
              </div>
              <div className="service-row">
                <div><strong>3. Engineer Fixes</strong> — Assigned engineer investigates &amp; resolves it.</div>
              </div>
              <div className="service-row">
                <div><strong>4. Confirm &amp; Close</strong> — Verify your service works and click <b>Confirm &amp; Close</b>.</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="dashboard-panel services-panel">
            <div className="panel-header">
              <div>
                <h2>Service Health</h2>
                <p>Current service availability &amp; owner group</p>
              </div>
              {canAccessPage(currentUser, 'Engineer Dashboard') && (
                <button
                  className="panel-link"
                  onClick={() => onNavigate?.('Engineer Dashboard')}
                >
                  Engineer Queue
                </button>
              )}
            </div>

            <div className="service-list">
              {SERVICES_CATALOG.slice(0, 5).map((service) => (
                <div className="service-row" key={service.name}>
                  <div className="service-indicator">
                    <span className={`health-dot ${service.status.toLowerCase()}`} />
                    <div className="service-details">
                      <strong>{service.name}</strong>
                      <span>{service.status} · {service.defaultGroup}</span>
                    </div>
                  </div>

                  <div className="service-uptime">
                    <strong>{service.uptime}</strong>
                    <span>uptime</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

export default Dashboard
