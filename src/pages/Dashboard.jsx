
import IncidentTrendChart from '../components/IncidentTrendChart'
import {
  AlertTriangle,
  Clock,
  CheckCircle2,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react'
import './Dashboard.css'

const metrics = [
  {
    title: 'Open Incidents',
    value: '24',
    change: '+12%',
    trend: 'up',
    description: 'vs. last week',
    icon: AlertTriangle,
    color: 'blue',
  },
  {
    title: 'Critical Incidents',
    value: '03',
    change: '-2',
    trend: 'down',
    description: 'vs. last week',
    icon: Activity,
    color: 'red',
  },
  {
    title: 'SLA At Risk',
    value: '05',
    change: '+2',
    trend: 'up',
    description: 'in the last hour',
    icon: Clock,
    color: 'orange',
  },
  {
    title: 'Resolved Today',
    value: '18',
    change: '+8%',
    trend: 'down',
    description: 'vs. yesterday',
    icon: CheckCircle2,
    color: 'green',
  },
]

const incidents = [
  {
    id: 'INC-1048',
    title: 'Payment gateway timeout',
    service: 'Payment Service',
    priority: 'Critical',
    status: 'Investigating',
    assignee: 'A. Sharma',
    time: '8 min ago',
  },
  {
    id: 'INC-1047',
    title: 'Database connection pool exhausted',
    service: 'Customer DB',
    priority: 'High',
    status: 'In Progress',
    assignee: 'R. Patel',
    time: '22 min ago',
  },
  {
    id: 'INC-1046',
    title: 'API latency above threshold',
    service: 'API Gateway',
    priority: 'High',
    status: 'Monitoring',
    assignee: 'S. Kumar',
    time: '35 min ago',
  },
  {
    id: 'INC-1045',
    title: 'Email delivery delayed',
    service: 'Notification Service',
    priority: 'Medium',
    status: 'In Progress',
    assignee: 'M. Singh',
    time: '1 hr ago',
  },
  {
    id: 'INC-1044',
    title: 'Cache miss rate elevated',
    service: 'Redis Cache',
    priority: 'Low',
    status: 'Resolved',
    assignee: 'P. Verma',
    time: '2 hrs ago',
  },
]

const services = [
  { name: 'Payment Service', status: 'Operational', uptime: '99.98%' },
  { name: 'API Gateway', status: 'Degraded', uptime: '98.42%' },
  { name: 'Customer Database', status: 'Operational', uptime: '99.99%' },
  { name: 'Notification Service', status: 'Operational', uptime: '99.95%' },
]

function Dashboard() {
  return (
    <div className="dashboard">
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

      {/* Incident Trends Chart */}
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


      
      
      {/* Main dashboard content */}
      <section className="dashboard-grid">
        {/* Incident table */}
        <div className="dashboard-panel incidents-panel">
          <div className="panel-header">
            <div>
              <h2>Recent Incidents</h2>
              <p>Latest incidents across monitored services</p>
            </div>
            <button className="panel-link">View all</button>
          </div>

          <div className="incident-table-wrapper">
            <table className="incident-table">
              <thead>
                <tr>
                  <th>INCIDENT</th>
                  <th>SERVICE</th>
                  <th>PRIORITY</th>
                  <th>STATUS</th>
                  <th>ASSIGNEE</th>
                  <th>CREATED</th>
                </tr>
              </thead>

              <tbody>
                {incidents.map((incident) => (
                  <tr key={incident.id}>
                    <td>
                      <div className="incident-id">{incident.id}</div>
                      <div className="incident-title">{incident.title}</div>
                    </td>
                    <td>{incident.service}</td>
                    <td>
                      <span
                        className={`priority-badge ${incident.priority.toLowerCase()}`}
                      >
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
                    <td>{incident.assignee}</td>
                    <td className="incident-time">{incident.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Service health */}
        <div className="dashboard-panel services-panel">
          <div className="panel-header">
            <div>
              <h2>Service Health</h2>
              <p>Current service availability</p>
            </div>
            <button className="panel-link">View all</button>
          </div>

          <div className="service-list">
            {services.map((service) => (
              <div className="service-row" key={service.name}>
                <div className="service-indicator">
                  <span className={`health-dot ${service.status.toLowerCase()}`} />
                  <div className="service-details">
                    <strong>{service.name}</strong>
                    <span>{service.status}</span>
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
      </section>
    </div>
  )
}

export default Dashboard
