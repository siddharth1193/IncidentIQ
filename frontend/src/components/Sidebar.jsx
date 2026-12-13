import './Sidebar.css'
import {
  LayoutDashboard,
  AlertTriangle,
  Wrench,
  ShieldCheck,
  Activity,
  ScanSearch,
  GitCompareArrows,
  Settings,
  LogOut,
} from 'lucide-react'
import { useIncidents } from '../context/useIncidents'
import { canAccessPage } from '../data/itsmData'

function Sidebar({ activePage, onNavigate }) {
  const { currentUser, incidents, logout } = useIncidents()

  const myOpenCount = incidents.filter(
    (i) => i.assignee === currentUser?.displayName && i.status !== 'Closed'
  ).length

  const allNavigation = [
    { name: 'Overview', icon: LayoutDashboard, testId: 'nav-overview' },
    { name: 'Incidents', icon: AlertTriangle, testId: 'nav-incidents' },
    {
      name: 'Engineer Dashboard',
      icon: Wrench,
      testId: 'nav-engineer-dashboard',
      badge: myOpenCount > 0 ? myOpenCount : null,
    },
    { name: 'AI Log Analyzer', icon: ScanSearch, testId: 'nav-log-analyzer' },
    { name: 'AI Alert Correlation', icon: GitCompareArrows, testId: 'nav-alert-correlation' },
    { name: 'Admin Console', icon: Settings, testId: 'nav-admin-console' },
  ]

  const visibleNavigation = allNavigation.filter((item) => canAccessPage(currentUser, item.name))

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
        {visibleNavigation.map((item) => {
          const Icon = item.icon

          return (
            <button
              key={item.name}
              data-testid={item.testId}
              onClick={() => onNavigate(item.name)}
              className={`sidebar-nav-item ${
                activePage === item.name ? 'active' : ''
              }`}
            >
              <Icon size={18} />
              <span style={{ flex: 1 }}>{item.name}</span>
              {item.badge && (
                <span
                  style={{
                    background: '#2563eb',
                    color: '#ffffff',
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '1px 7px',
                    borderRadius: '999px',
                  }}
                >
                  {item.badge}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {/* Bottom section */}
      <div className="sidebar-bottom">
        <button
          type="button"
          className="sidebar-nav-item"
          data-testid="sidebar-logout-btn"
          onClick={logout}
        >
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>

        <div className="sidebar-user">
          <div className="user-avatar">{currentUser?.initials}</div>

          <div className="user-info">
            <strong>{currentUser?.name}</strong>
            <span>{currentUser?.badgeLabel}</span>
          </div>

          <Activity size={16} className="user-status" />
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
