import { useState } from 'react'
import { ShieldCheck, Lock, Mail, ArrowRight, Eye, EyeOff, CheckCircle2 } from 'lucide-react'
import { useIncidents } from '../context/useIncidents'
import './LoginPage.css'

function LoginPage() {
  const { login } = useIncidents()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    const res = login(email, password)
    if (!res.ok) {
      setError(res.error)
    }
  }

  return (
    <div className="login-shell" data-testid="login-page">
      {/* Left Brand & Architecture Summary */}
      <aside className="login-brand-pane">
        <div className="login-brand-top">
          <div className="login-logo">
            <div className="login-logo-icon">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h2>IncidentIQ</h2>
              <span>Enterprise ITIL &amp; Reliability Platform</span>
            </div>
          </div>

          <h1>Intelligent Incident Routing &amp; Resolution</h1>
          <p className="login-subtitle">
            Sign in with your organization credentials to access your scoped workspace—automatically tailored to your role and assignment group.
          </p>

          <div className="login-role-highlights">
            <div className="highlight-card">
              <CheckCircle2 size={17} />
              <div>
                <strong>Context-Aware Assignment Routing</strong>
                <span>Incidents automatically route to Server Operations, Database Support, or Application Support.</span>
              </div>
            </div>

            <div className="highlight-card">
              <CheckCircle2 size={17} />
              <div>
                <strong>Dedicated Engineer Workbench</strong>
                <span>Accept queue tickets, document investigation &amp; resolution notes, or escalate to L3 SME.</span>
              </div>
            </div>

            <div className="highlight-card">
              <CheckCircle2 size={17} />
              <div>
                <strong>Verified Group Governance</strong>
                <span>Strict group-membership validation ensures tickets only route to authorized team engineers.</span>
              </div>
            </div>
          </div>
        </div>

        <div className="login-brand-footer">
          <span>IncidentIQ Enterprise Portal · Role-Scoped Access Control</span>
        </div>
      </aside>

      {/* Right Authentication Form */}
      <main className="login-form-pane">
        <div className="login-card">
          <div className="login-card-header">
            <h2>Sign in to your account</h2>
            <p>Enter your corporate email and password to continue.</p>
          </div>

          {error && (
            <div className="login-error" role="alert" data-testid="login-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="login-field">
              <label htmlFor="login-email">Work Email</label>
              <div className="login-input-wrap">
                <Mail size={16} />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="username"
                  data-testid="login-email-input"
                  placeholder="name@incidentiq.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="login-field">
              <label htmlFor="login-password">Password</label>
              <div className="login-input-wrap">
                <Lock size={16} />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  data-testid="login-password-input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="toggle-pw-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="login-submit-btn" data-testid="login-submit-btn">
              <span>Sign In</span>
              <ArrowRight size={16} />
            </button>
          </form>

          <div className="login-security-note">
            Access to modules and incident queues is restricted based on your account role and assignment group.
          </div>
        </div>
      </main>
    </div>
  )
}

export default LoginPage
