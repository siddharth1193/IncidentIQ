import { useState } from 'react'
import './App.css'

import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import Dashboard from './pages/Dashboard'
import Incidents from './pages/Incidents'
import LogAnalyzer from './pages/LogAnalyzer'
import AlertCorrelation from './pages/AlertCorrelation'

function App() {
  const [activePage, setActivePage] = useState('Overview')

  const renderPage = () => {
    switch (activePage) {
      case 'Overview':
        return <Dashboard />

      case 'Incidents':
        return <Incidents />

      case 'AI Log Analyzer':
        return <LogAnalyzer />

      case 'AI Alert Correlation':
        return <AlertCorrelation />

      default:
        return (
          <div className="page-placeholder">
            <h1>{activePage}</h1>
            <p>This module is currently under development.</p>
          </div>
        )
    }
  }

  return (
    <div className="incidentiq-app">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      <div className="app-main">
        <Topbar />

        <main className="page-content">
          {activePage === 'Overview' && (
            <div className="page-header">
              <div>
                <h1>Overview</h1>
                <p>
                  Monitor incidents, services, and reliability across your organization.
                </p>
              </div>
            </div>
          )}

          {renderPage()}
        </main>
      </div>
    </div>
  )
}

export default App
