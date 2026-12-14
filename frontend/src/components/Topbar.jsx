import { useState, useMemo } from 'react'
import { Search, Shield, LogOut } from 'lucide-react'
import { useIncidents } from '../context/useIncidents'
import { canAccessPage } from '../data/itsmData'
import './Topbar.css'

function Topbar({ onNavigate }) {
  const { currentUser, scopedIncidents, setSelectedWorkbenchId, logout } = useIncidents()
  const [query, setQuery] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)

  const searchMatches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return scopedIncidents
      .filter(
        (inc) =>
          inc.id.toLowerCase().includes(q) ||
          inc.title.toLowerCase().includes(q) ||
          inc.assignmentGroup.toLowerCase().includes(q) ||
          inc.assignee.toLowerCase().includes(q) ||
          inc.service.toLowerCase().includes(q)
      )
      .slice(0, 6)
  }, [query, scopedIncidents])

  const roleScopeText =
    currentUser?.role === 'ADMIN'
      ? 'ADMIN · All Groups'
      : currentUser?.assignmentGroup
      ? `USER · ${currentUser.assignmentGroup}`
      : 'USER · Employee'

  const scopeTone =
    currentUser?.role === 'ADMIN'
      ? 'admin'
      : currentUser?.assignmentGroup
      ? 'engineer'
      : 'employee'

  return (
    <header className="topbar">
      {/* Search (scoped to logged-in user's permitted incidents) */}
      <div className="topbar-search-wrap">
        <div className="topbar-search">
          <Search size={17} />
          <input
            type="text"
            data-testid="topbar-search-input"
            placeholder="Search your visible incidents..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setShowDropdown(true)
            }}
            onFocus={() => query.trim() && setShowDropdown(true)}
            onBlur={() => setTimeout(() => setShowDropdown(false), 180)}
          />
          <span className="search-shortcut">Ctrl K</span>
        </div>

        {showDropdown && searchMatches.length > 0 && (
          <div className="topbar-search-dropdown">
            {searchMatches.map((inc) => (
              <button
                key={inc.id}
                type="button"
                className="search-result-row"
                onClick={() => {
                  setShowDropdown(false)
                  setQuery('')
                  setSelectedWorkbenchId(inc.id)
                  onNavigate(
                    canAccessPage(currentUser, 'Engineer Dashboard') ? 'Engineer Dashboard' : 'Incidents'
                  )
                }}
              >
                <span className="search-type-pill">{inc.assignmentGroup}</span>
                <strong>{inc.id}</strong>
                <span>{inc.title}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right side */}
      <div className="topbar-right">
        <div className="environment-badge">
          <span className="environment-dot"></span>
          Production
        </div>

        <div className={`role-scope-pill ${scopeTone}`} data-testid="topbar-role-badge">
          <Shield size={14} />
          <span>{roleScopeText}</span>
        </div>

        <div className="topbar-divider"></div>

        <div className="topbar-profile">
          <div className="topbar-avatar">{currentUser?.initials}</div>

          <div className="topbar-profile-info">
            <strong>{currentUser?.displayName}</strong>
            <span>{currentUser?.role}</span>
          </div>
        </div>

        <button
          type="button"
          className="topbar-logout-btn"
          data-testid="logout-btn"
          onClick={logout}
          title="Sign out"
        >
          <LogOut size={15} />
          <span>Sign Out</span>
        </button>
      </div>
    </header>
  )
}

export default Topbar
