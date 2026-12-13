import { ShieldCheck, Users, Lock, CheckCircle2 } from 'lucide-react'
import { useIncidents } from '../context/useIncidents'
import { ASSIGNMENT_GROUPS } from '../data/itsmData'
import './AdminConsole.css'

function AdminConsole() {
  const { currentUser, users, incidents, updateUserAccess } = useIncidents()

  if (currentUser?.role !== 'ADMIN') {
    return (
      <div className="admin-restricted-card" data-testid="admin-access-denied">
        <Lock size={28} />
        <h2>Access Restricted (Admin Only)</h2>
        <p>
          You are signed in as <strong>{currentUser?.displayName}</strong> (Role: <code>{currentUser?.role}</code>
          {currentUser?.assignmentGroup ? `, Group: ${currentUser.assignmentGroup}` : ', No Assignment Group'}).
          Only <strong>ADMIN</strong> accounts can view or modify Assignment Groups and user access.
        </p>
      </div>
    )
  }

  return (
    <div className="admin-console-page" data-testid="admin-console-page">
      <header className="admin-console-header">
        <div>
          <h1>Admin Access &amp; Group Governance</h1>
          <p>
            Manage user roles (<code>USER</code> / <code>ADMIN</code>), assignment groups, and team membership boundaries.
          </p>
        </div>
      </header>

      {/* Role Access Matrix Summary */}
      <section className="access-matrix-grid">
        <div className="access-card">
          <span className="access-pill employee">USER · No Assignment Group</span>
          <h3>Employee</h3>
          <p><strong>Visible Modules:</strong> Overview (own tickets), Incidents (raise ticket &amp; confirm resolution to Closed).</p>
          <p className="cannot"><strong>Restricted:</strong> Engineer Dashboard, Log Analyzer, Alert Correlation, Admin Console, and other users&apos; tickets.</p>
        </div>

        <div className="access-card">
          <span className="access-pill engineer">USER · With Assignment Group</span>
          <h3>Assignment Group Engineer</h3>
          <p><strong>Visible Modules:</strong> Overview (group scope), Incidents, Engineer Dashboard, AI Log Analyzer, AI Alert Correlation.</p>
          <p className="cannot"><strong>Restricted:</strong> Other groups&apos; queues, cross-group reassignment, and Admin Console.</p>
        </div>

        <div className="access-card">
          <span className="access-pill admin">ADMIN · Governance</span>
          <h3>Administrator</h3>
          <p><strong>Visible Modules:</strong> Full access across all Assignment Groups, Incidents, Engineer Dashboard, AI tools, and Admin Console.</p>
          <p className="cannot"><strong>Enforced Rule:</strong> Incidents can only be assigned to verified members of the selected Assignment Group.</p>
        </div>
      </section>

      {/* User Directory & Assignment Control */}
      <section className="admin-console-panel">
        <div className="admin-panel-head">
          <div>
            <h2>User Directory &amp; Assignment Group Mapping</h2>
            <p>Assigning an Assignment Group to a USER grants access to their team&apos;s Engineer Dashboard</p>
          </div>
          <ShieldCheck size={18} color="#2563eb" />
        </div>

        <table className="admin-console-table">
          <thead>
            <tr>
              <th>USER</th>
              <th>WORK EMAIL</th>
              <th>ROLE</th>
              <th>ASSIGNMENT GROUP</th>
              <th>ACCESS SCOPE</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>
                  <strong>{u.name}</strong>
                  <div className="sub-text">{u.id}</div>
                </td>
                <td><code>{u.email}</code></td>
                <td>
                  <select
                    value={u.role}
                    data-testid={`user-role-select-${u.id}`}
                    onChange={(e) => updateUserAccess(u.id, e.target.value, u.assignmentGroup)}
                  >
                    <option value="USER">USER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </td>
                <td>
                  <select
                    value={u.assignmentGroup || ''}
                    disabled={u.role === 'ADMIN'}
                    data-testid={`user-group-select-${u.id}`}
                    onChange={(e) => updateUserAccess(u.id, u.role, e.target.value || null)}
                  >
                    <option value="">None (Employee)</option>
                    {ASSIGNMENT_GROUPS.map((g) => (
                      <option key={g.name} value={g.name}>{g.name}</option>
                    ))}
                  </select>
                </td>
                <td>
                  {u.role === 'ADMIN' ? (
                    <span className="scope-badge admin"><CheckCircle2 size={13} /> Full Admin</span>
                  ) : u.assignmentGroup ? (
                    <span className="scope-badge engineer">Engineer ({u.assignmentGroup})</span>
                  ) : (
                    <span className="scope-badge employee">Employee Portal</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Assignment Groups & Members */}
      <section className="admin-console-panel">
        <div className="admin-panel-head">
          <div>
            <h2>Assignment Groups &amp; Valid Members</h2>
            <p>Membership enforced on every incident routing, reassignment, and escalation</p>
          </div>
          <Users size={18} color="#2563eb" />
        </div>

        <div className="groups-cards-grid">
          {ASSIGNMENT_GROUPS.map((g) => {
            const groupOpenCount = incidents.filter(
              (i) => i.assignmentGroup === g.name && !['Resolved', 'Closed'].includes(i.status)
            ).length

            return (
              <div key={g.name} className="group-info-card">
                <div className="group-info-top">
                  <strong>{g.name}</strong>
                  <span className="tier-pill">{g.tier}</span>
                </div>
                <p>{g.description}</p>
                <div className="group-members-line">
                  <span>Members:</span> <strong>{g.members.join(', ')}</strong>
                </div>
                <div className="group-queue-count">Open Queue: <strong>{groupOpenCount}</strong></div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}

export default AdminConsole
