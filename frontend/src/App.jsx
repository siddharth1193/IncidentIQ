import { useState } from 'react'
import './App.css'

import { IncidentProvider } from './context/IncidentContext'
import { useIncidents } from './context/useIncidents'
import { canAccessPage } from './data/itsmData'
import LoginPage from './pages/LoginPage'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import Dashboard from './pages/Dashboard'
import Incidents from './pages/Incidents'
import EngineerDashboard from './pages/EngineerDashboard'
import LogAnalyzer from './pages/LogAnalyzer'
import AlertCorrelation from './pages/AlertCorrelation'
import AdminConsole from './pages/AdminConsole'
import { ShieldAlert, Lock, X } from 'lucide-react'

function AppShell() {
  const { currentUser, validationBanner, setValidationBanner } = useIncidents()
  const [activePage, setActivePage] = useState('Overview')

  if (!currentUser) {
    return <LoginPage />
  }

  const effectivePage = canAccessPage(currentUser, activePage) ? activePage : 'Overview'

  const renderPage = () => {
    if (!canAccessPage(currentUser, effectivePage)) {
      return (
        <div
          data-testid="page-access-denied"
          style={{
            background: '#fff7ed',
            border: '1px solid #fed7aa',
            borderLeft: '4px solid #ea580c',
            color: '#9a3412',
            padding: '28px',
            borderRadius: '12px',
          }}
        >
          <Lock size={24} />
          <h2 style={{ margin: '10px 0 6px' }}>Access Restricted</h2>
          <p style={{ margin: 0 }}>
            Your account ({currentUser.displayName} · {currentUser.badgeLabel}) does not have permission to view <strong>{effectivePage}</strong>.
          </p>
        </div>
      )
    }

    switch (effectivePage) {
      case 'Overview':
        return <Dashboard onNavigate={setActivePage} />

      case 'Incidents':
        return <Incidents onNavigate={setActivePage} />

      case 'Engineer Dashboard':
        return <EngineerDashboard />

      case 'AI Log Analyzer':
        return <LogAnalyzer onNavigate={setActivePage} />

      case 'AI Alert Correlation':
        return <AlertCorrelation onNavigate={setActivePage} />

      case 'Admin Console':
        return <AdminConsole />

      default:
        return (
          <div className="page-placeholder">
            <h1>{effectivePage}</h1>
            <p>This module is currently under development.</p>
          </div>
        )
    }
  }

  return (
    <div className="incidentiq-app">
      <Sidebar
        activePage={effectivePage}
        onNavigate={setActivePage}
      />

      <div className="app-main">
        <Topbar onNavigate={setActivePage} />

        <main className="page-content">
          {validationBanner && (
            <div
              role="alert"
              data-testid="global-validation-banner"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                background: '#fef2f2',
                border: '1px solid #fecaca',
                borderLeft: '4px solid #dc2626',
                color: '#991b1b',
                padding: '12px 16px',
                borderRadius: '10px',
                marginBottom: '18px',
                fontSize: '13px',
                fontWeight: 500,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <ShieldAlert size={18} />
                <span>{validationBanner}</span>
              </div>
              <button
                type="button"
                onClick={() => setValidationBanner(null)}
                style={{ background: 'transparent', border: 'none', color: '#991b1b', display: 'flex' }}
              >
                <X size={16} />
              </button>
            </div>
          )}

          {effectivePage === 'Overview' && (
            <div className="page-header">
              <div>
                <h1>Overview</h1>
                <p>
                  {currentUser.role === 'ADMIN'
                    ? 'Organization-wide incident governance, assignment groups, and SLA metrics.'
                    : currentUser.assignmentGroup
                    ? `${currentUser.assignmentGroup} queue metrics and service reliability.`
                    : 'Track your reported incidents and confirm service restorations.'}
                </p>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                {currentUser.role === 'ADMIN' ? (
                  <button
                    type="button"
                    className="create-incident-btn"
                    onClick={() => setActivePage('Admin Console')}
                  >
                    Open Admin Console
                  </button>
                ) : currentUser.assignmentGroup ? (
                  <button
                    type="button"
                    className="create-incident-btn"
                    onClick={() => setActivePage('Engineer Dashboard')}
                  >
                    Open My Queue
                  </button>
                ) : (
                  <button
                    type="button"
                    className="create-incident-btn"
                    onClick={() => setActivePage('Incidents')}
                  >
                    + Raise Incident
                  </button>
                )}
              </div>
            </div>
          )}

          {renderPage()}
        </main>
      </div>
    </div>
  )
}

function App() {
  return (
    <IncidentProvider>
      <AppShell />
    </IncidentProvider>
  )
}

export default App
