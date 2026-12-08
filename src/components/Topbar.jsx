
import { Search, Bell, ChevronDown } from 'lucide-react'
import './Topbar.css'

function Topbar() {
  return (
    <header className="topbar">
      {/* Search */}
      <div className="topbar-search">
        <Search size={17} />
        <input
          type="text"
          placeholder="Search incidents, services, alerts..."
        />
        <span className="search-shortcut">Ctrl K</span>
      </div>

      {/* Right side */}
      <div className="topbar-right">
        <div className="environment-badge">
          <span className="environment-dot"></span>
          Production
        </div>

        <div className="topbar-notification">
          <Bell size={19} />
          <span className="notification-dot"></span>
        </div>

        <div className="topbar-divider"></div>

        <div className="topbar-profile">
          <div className="topbar-avatar">SK</div>

          <div className="topbar-profile-info">
            <strong>Siddharth</strong>
            <span>Admin</span>
          </div>

          <ChevronDown size={15} className="profile-chevron" />
        </div>
      </div>
    </header>
  )
}

export default Topbar
