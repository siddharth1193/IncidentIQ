import './Sidebar.css'
import {
  LayoutDashboard,
  AlertTriangle,
  Bell,
  Server,
  Clock3,
  ChartNoAxesCombined,
  Settings,
  ShieldCheck,
  Activity,
  ScanSearch,
  GitCompareArrows,
} from 'lucide-react'

function Sidebar({ activePage, onNavigate }) {
  const navigation = [
    { name: 'Overview', icon: LayoutDashboard },
    { name: 'Incidents', icon: AlertTriangle },
    { name: 'AI Log Analyzer', icon: ScanSearch },
    { name: 'AI Alert Correlation', icon: GitCompareArrows },
    { name: 'Alerts', icon: Bell },
    { name: 'Services', icon: Server },
    { name: 'SLA Monitor', icon: Clock3 },
    { name: 'Analytics', icon: ChartNoAxesCombined },
  ]

  return (
    <aside className="sidebar">
      {/* Brand */}
      <div className="sidebar-brand">
        <div className="brand-icon">
          <ShieldCheck size={22} />
        </div>

        <div className="brand-text">
          <h2>IncidentIQ</h2>
          <span>Reliability Platform</span>
        </div>
      </div>

      {/* Navigation */}
      <div className="sidebar-section-label">WORKSPACE</div>

      <nav className="sidebar-navigation">
        {navigation.map((item) => {
          const Icon = item.icon

          return (
            <button
              key={item.name}
              onClick={() => onNavigate(item.name)}
              className={`sidebar-nav-item ${
                activePage === item.name ? 'active' : ''
              }`}
            >
              <Icon size={18} />
              <span>{item.name}</span>
            </button>
          )
        })}
      </nav>

      {/* Bottom section */}
      <div className="sidebar-bottom">
        <button
          className={`sidebar-nav-item ${
            activePage === 'Settings' ? 'active' : ''
          }`}
          onClick={() => onNavigate('Settings')}
        >
          <Settings size={18} />
          <span>Settings</span>
        </button>

        <div className="sidebar-user">
          <div className="user-avatar">SK</div>

          <div className="user-info">
            <strong>Siddharth Kumar</strong>
            <span>Administrator</span>
          </div>

          <Activity size={16} className="user-status" />
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
