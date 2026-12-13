import { useState, useMemo } from 'react'
import {
  Play,
  CheckCircle2,
  ArrowUpRight,
  MessageSquarePlus,
  ShieldAlert,
  BookOpen,
  Clock,
  Users,
  CheckCheck,
  Lock,
} from 'lucide-react'
import { useIncidents } from '../context/useIncidents'
import {
  ASSIGNMENT_GROUPS,
  KNOWLEDGE_BASE_RECOMMENDATIONS,
} from '../data/itsmData'
import './EngineerDashboard.css'

function EngineerDashboard() {
  const {
    currentUser,
    incidents,
    scopedIncidents,
    selectedWorkbenchId,
    setSelectedWorkbenchId,
    acceptIncident,
    addInvestigationNote,
    resolveIncident,
    confirmResolution,
    escalateIncident,
  } = useIncidents()

  const isAdmin = currentUser?.role === 'ADMIN'
  const hasGroup = Boolean(currentUser?.assignmentGroup)

  const [queueFilter, setQueueFilter] = useState(isAdmin ? 'all' : 'my')
  const [groupFilter, setGroupFilter] = useState('All Groups')

  const [noteInput, setNoteInput] = useState('')
  const [resolutionDraft, setResolutionDraft] = useState({})
  const [escalateGroup, setEscalateGroup] = useState('L3 Infrastructure SME')
  const [escalateEngineer, setEscalateEngineer] = useState('A. Sharma')
  const [escalateReason, setEscalateReason] = useState('')
  const [actionMessage, setActionMessage] = useState(null)

  const visibleIncidents = useMemo(() => {
    const source = isAdmin ? incidents : scopedIncidents
    return source.filter((inc) => {
      if (queueFilter === 'my') {
        return inc.assignee === currentUser?.displayName
      }
      if (queueFilter === 'group') {
        return currentUser?.assignmentGroup
          ? inc.assignmentGroup === currentUser.assignmentGroup
          : true
      }
      if (isAdmin && groupFilter !== 'All Groups') {
        return inc.assignmentGroup === groupFilter
      }
      return true
    })
  }, [incidents, scopedIncidents, queueFilter, groupFilter, currentUser, isAdmin])

  const selectedIncident = useMemo(() => {
    const pool = isAdmin ? incidents : scopedIncidents
    return pool.find((i) => i.id === selectedWorkbenchId) || visibleIncidents[0] || pool[0]
  }, [incidents, scopedIncidents, selectedWorkbenchId, visibleIncidents, isAdmin])

  if (!isAdmin && !hasGroup) {
    return (
      <div className="eng-restricted" data-testid="engineer-access-denied">
        <Lock size={26} />
        <h2>Engineer Dashboard Restricted</h2>
        <p>
          You are logged in as <strong>{currentUser?.displayName}</strong> (<code>USER</code> without an Assignment Group). Only Engineers belonging to an Assignment Group or <code>ADMIN</code> accounts can access the Engineer Dashboard.
        </p>
      </div>
    )
  }

  const resolutionInput = selectedIncident
    ? resolutionDraft[selectedIncident.id] ?? selectedIncident.resolutionNotes ?? ''
    : ''

  const targetGroupObj = ASSIGNMENT_GROUPS.find((g) => g.name === escalateGroup) || ASSIGNMENT_GROUPS[3]
  const handleTargetGroupChange = (newGroup) => {
    setEscalateGroup(newGroup)
    const grp = ASSIGNMENT_GROUPS.find((g) => g.name === newGroup)
    if (grp && grp.members.length > 0) {
      setEscalateEngineer(grp.members[0])
    }
  }

  const matchedKb = (() => {
    if (!selectedIncident) return KNOWLEDGE_BASE_RECOMMENDATIONS[0]
    const text = `${selectedIncident.title} ${selectedIncident.description} ${selectedIncident.service}`.toLowerCase()
    return (
      KNOWLEDGE_BASE_RECOMMENDATIONS.find((kb) =>
        kb.matchKeywords.some((kw) => text.includes(kw))
      ) || KNOWLEDGE_BASE_RECOMMENDATIONS[0]
    )
  })()

  const activeScope = isAdmin ? incidents : scopedIncidents
  const myAssignedCount = activeScope.filter((i) => i.assignee === currentUser?.displayName && i.status !== 'Closed').length
  const groupQueueCount = activeScope.filter(
    (i) => (currentUser?.assignmentGroup ? i.assignmentGroup === currentUser.assignmentGroup : true) && !['Resolved', 'Closed'].includes(i.status)
  ).length
  const inProgressCount = activeScope.filter((i) => i.status === 'In Progress').length
  const awaitingConfirmCount = activeScope.filter((i) => i.status === 'Resolved').length

  const showFeedback = (res, successText) => {
    if (res.ok) {
      setActionMessage({ type: 'success', text: successText })
    } else {
      setActionMessage({ type: 'error', text: res.error })
    }
  }

  const handleAccept = () => {
    if (!selectedIncident) return
    const res = acceptIncident(selectedIncident.id)
    showFeedback(res, `${selectedIncident.id} accepted. Status is now In Progress.`)
  }

  const handleAddNote = (e) => {
    e.preventDefault()
    if (!selectedIncident) return
    const res = addInvestigationNote(selectedIncident.id, noteInput)
    if (res.ok) setNoteInput('')
    showFeedback(res, `Investigation note added to ${selectedIncident.id}.`)
  }

  const handleResolve = (e) => {
    e.preventDefault()
    if (!selectedIncident) return
    const res = resolveIncident(selectedIncident.id, resolutionInput)
    showFeedback(res, `${selectedIncident.id} marked Resolved. Awaiting Employee/Admin confirmation.`)
  }

  const handleConfirm = () => {
    if (!selectedIncident) return
    const res = confirmResolution(selectedIncident.id)
    showFeedback(res, `${selectedIncident.id} confirmed and Closed!`)
  }

  const handleEscalate = (e) => {
    e.preventDefault()
    if (!selectedIncident) return
    const escalatedId = selectedIncident.id
    const fromGroup = selectedIncident.assignmentGroup
    const res = escalateIncident(
      escalatedId,
      escalateGroup,
      escalateEngineer,
      escalateReason || `Escalated from ${fromGroup} to ${escalateGroup}`
    )
    if (res.ok) setEscalateReason('')
    showFeedback(
      res,
      `${escalatedId} escalated to ${escalateGroup} (${escalateEngineer}). Transferred from ${fromGroup}.`
    )
  }

  const lifecycleStepIndex = (status) => {
    if (status === 'New' || status === 'Assigned') return 1
    if (status === 'In Progress' || status === 'Escalated') return 2
    if (status === 'Resolved') return 3
    if (status === 'Closed') return 4
    return 1
  }

  return (
    <div className="engineer-dashboard-page" data-testid="engineer-dashboard">
      <header className="eng-header">
        <div>
          <h1>Engineer Dashboard &amp; Queue</h1>
          <p>
            Signed in as <strong>{currentUser?.displayName}</strong> (
            {isAdmin ? 'Administrator · All Groups' : `Assignment Group: ${currentUser?.assignmentGroup}`})
          </p>
        </div>
      </header>

      {/* Summary KPIs */}
      <section className="eng-kpi-grid">
        <div className="eng-kpi-card">
          <span>{isAdmin ? 'All Open Incidents' : `Assigned to ${currentUser?.displayName}`}</span>
          <h2 data-testid="kpi-my-assigned">{isAdmin ? groupQueueCount : myAssignedCount}</h2>
        </div>
        <div className="eng-kpi-card">
          <span>{isAdmin ? 'Total Tickets' : `${currentUser?.assignmentGroup} Open`}</span>
          <h2 data-testid="kpi-group-queue">{isAdmin ? incidents.length : groupQueueCount}</h2>
        </div>
        <div className="eng-kpi-card">
          <span>In Progress</span>
          <h2 className="kpi-blue" data-testid="kpi-in-progress">{inProgressCount}</h2>
        </div>
        <div className="eng-kpi-card">
          <span>Resolved (Awaiting Confirm)</span>
          <h2 className="kpi-green" data-testid="kpi-awaiting-confirm">{awaitingConfirmCount}</h2>
        </div>
      </section>

      {actionMessage && (
        <div
          className={`eng-feedback ${actionMessage.type}`}
          role="alert"
          data-testid="engineer-feedback-banner"
        >
          {actionMessage.type === 'error' ? <ShieldAlert size={16} /> : <CheckCircle2 size={16} />}
          <span>{actionMessage.text}</span>
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="eng-workspace-grid">
        {/* Left: Queue List */}
        <section className="eng-queue-panel">
          <div className={`eng-queue-tabs ${isAdmin ? 'three-cols' : 'two-cols'}`}>
            <button
              type="button"
              data-testid="tab-my-queue"
              className={queueFilter === 'my' ? 'active' : ''}
              onClick={() => setQueueFilter('my')}
            >
              My Queue ({activeScope.filter((i) => i.assignee === currentUser?.displayName).length})
            </button>
            <button
              type="button"
              data-testid="tab-group-queue"
              className={queueFilter === 'group' ? 'active' : ''}
              onClick={() => setQueueFilter('group')}
            >
              Group Queue
            </button>
            {isAdmin && (
              <button
                type="button"
                data-testid="tab-all-groups"
                className={queueFilter === 'all' ? 'active' : ''}
                onClick={() => setQueueFilter('all')}
              >
                All Groups ({incidents.length})
              </button>
            )}
          </div>

          {isAdmin && queueFilter === 'all' && (
            <div className="eng-group-filter-bar">
              <Users size={14} />
              <select
                value={groupFilter}
                onChange={(e) => setGroupFilter(e.target.value)}
                data-testid="eng-group-filter"
              >
                <option>All Groups</option>
                {ASSIGNMENT_GROUPS.map((g) => (
                  <option key={g.name} value={g.name}>{g.name}</option>
                ))}
              </select>
            </div>
          )}

          <div className="eng-queue-list">
            {visibleIncidents.length === 0 ? (
              <div className="eng-empty-queue">No incidents currently in this queue.</div>
            ) : (
              visibleIncidents.map((inc) => (
                <button
                  key={inc.id}
                  type="button"
                  data-testid={`queue-item-${inc.id}`}
                  className={`eng-queue-item ${selectedIncident?.id === inc.id ? 'selected' : ''}`}
                  onClick={() => {
                    setSelectedWorkbenchId(inc.id)
                    setActionMessage(null)
                  }}
                >
                  <div className="eng-queue-item-top">
                    <span className="eng-inc-id">{inc.id}</span>
                    <span className={`priority-badge ${inc.priority.toLowerCase()}`}>{inc.priority}</span>
                  </div>
                  <strong className="eng-inc-title">{inc.title}</strong>
                  <div className="eng-queue-item-meta">
                    <span>{inc.assignmentGroup}</span>
                    <span>&bull;</span>
                    <span>{inc.assignee}</span>
                  </div>
                  <div className="eng-queue-item-bottom">
                    <span className={`eng-status-pill ${inc.status.toLowerCase().replace(/\s+/g, '-')}`}>
                      {inc.status}
                    </span>
                    <span className="eng-time">{inc.created}</span>
                  </div>
                </button>
              ))
            )}
          </div>
        </section>

        {/* Right: Active Incident Workbench */}
        {selectedIncident && (
          <section className="eng-detail-panel" data-testid="incident-workbench">
            <div className="eng-detail-header">
              <div>
                <div className="eng-detail-badges">
                  <span className="eng-detail-id">{selectedIncident.id}</span>
                  <span className={`priority-badge ${selectedIncident.priority.toLowerCase()}`}>
                    {selectedIncident.priority}
                  </span>
                  <span
                    className={`eng-status-pill ${selectedIncident.status.toLowerCase().replace(/\s+/g, '-')}`}
                    data-testid="workbench-status"
                  >
                    {selectedIncident.status}
                  </span>
                  <span className={`sla-pill ${(selectedIncident.slaRisk || 'Healthy').toLowerCase().replace(/\s+/g, '-')}`}>
                    <Clock size={12} /> SLA: {selectedIncident.slaRisk || 'Healthy'}
                    {selectedIncident.slaMinutesLeft > 0 ? ` (${selectedIncident.slaMinutesLeft}m left)` : ''}
                  </span>
                </div>
                <h2>{selectedIncident.title}</h2>
                <p>{selectedIncident.description}</p>
              </div>
            </div>

            {/* Workflow Stepper */}
            <div className="eng-stepper">
              {['1. Assigned / Routed', '2. In Progress', '3. Resolved', '4. Closed'].map((label, idx) => {
                const current = lifecycleStepIndex(selectedIncident.status)
                const done = idx + 1 < current || selectedIncident.status === 'Closed'
                const active = idx + 1 === current && selectedIncident.status !== 'Closed'
                return (
                  <div key={label} className={`eng-step ${done ? 'done' : active ? 'active' : ''}`}>
                    <span className="step-dot">{done ? '✓' : idx + 1}</span>
                    <span>{label}</span>
                  </div>
                )
              })}
            </div>

            {/* Assignment Metadata */}
            <div className="eng-meta-grid">
              <div className="eng-meta-box">
                <span>Assignment Group</span>
                <strong data-testid="workbench-assignment-group">{selectedIncident.assignmentGroup}</strong>
              </div>
              <div className="eng-meta-box">
                <span>Assigned To</span>
                <strong data-testid="workbench-assigned-to">{selectedIncident.assignee}</strong>
              </div>
              <div className="eng-meta-box">
                <span>Service / CI</span>
                <strong>{selectedIncident.service}</strong>
              </div>
              <div className="eng-meta-box">
                <span>Reported By</span>
                <strong>{selectedIncident.reportedBy || 'Employee'}</strong>
              </div>
            </div>

            {/* Accept / Start Work */}
            {(selectedIncident.status === 'Assigned' || selectedIncident.status === 'New' || selectedIncident.status === 'Escalated') && (
              <div className="eng-action-card highlight">
                <div>
                  <strong>Ready to start work?</strong>
                  <p>Accepting routes ownership to you and updates status to <b>In Progress</b>.</p>
                </div>
                <button
                  type="button"
                  className="eng-primary-btn"
                  data-testid="accept-work-btn"
                  onClick={handleAccept}
                >
                  <Play size={15} /> Accept / Start Work
                </button>
              </div>
            )}

            {/* Confirm Resolution (Employee reporter or Admin) */}
            {selectedIncident.status === 'Resolved' && (
              <div className="eng-action-card confirm">
                <div>
                  <strong>Service Restored — Pending Confirmation</strong>
                  <p>
                    {isAdmin || selectedIncident.reportedBy === currentUser?.displayName
                      ? 'Confirm the restoration to move this ticket to Closed.'
                      : `Awaiting confirmation from ${selectedIncident.reportedBy} or an Administrator.`}
                  </p>
                </div>
                {(isAdmin || selectedIncident.reportedBy === currentUser?.displayName) && (
                  <button
                    type="button"
                    className="eng-success-btn"
                    data-testid="confirm-resolution-btn"
                    onClick={handleConfirm}
                  >
                    <CheckCheck size={16} /> Confirm Resolution &amp; Close
                  </button>
                )}
              </div>
            )}

            {/* AI KB Recommendation */}
            <div className="eng-kb-box">
              <div className="eng-kb-head">
                <BookOpen size={16} />
                <strong>AI Knowledge Base Recommendation ({matchedKb.id} · {matchedKb.confidence} match)</strong>
                <span>Similar: {matchedKb.pastIncident}</span>
              </div>
              <p>{matchedKb.title}: {matchedKb.recommendation}</p>
            </div>

            {/* Investigation Notes */}
            <div className="eng-section-box">
              <h3>Investigation Notes</h3>
              <form onSubmit={handleAddNote} className="eng-inline-form">
                <input
                  type="text"
                  data-testid="investigation-note-input"
                  placeholder="Log server diagnostics, root cause findings, or command checks..."
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  disabled={selectedIncident.status === 'Closed'}
                />
                <button
                  type="submit"
                  className="eng-secondary-btn"
                  data-testid="add-note-btn"
                  disabled={selectedIncident.status === 'Closed' || !noteInput.trim()}
                >
                  <MessageSquarePlus size={15} /> Add Note
                </button>
              </form>

              {(selectedIncident.investigationNotes || []).length > 0 && (
                <ul className="eng-notes-list">
                  {selectedIncident.investigationNotes.map((n, idx) => (
                    <li key={idx}>
                      <span className="note-time">{n.time}</span>
                      <strong>{n.author}:</strong> {n.text}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Resolution Notes */}
            {selectedIncident.status !== 'Closed' && (
              <form onSubmit={handleResolve} className="eng-section-box">
                <h3>Resolution Notes</h3>
                <textarea
                  rows="3"
                  data-testid="resolution-notes-input"
                  placeholder="Enter root cause fixed and verification steps to mark incident Resolved..."
                  value={resolutionInput}
                  onChange={(e) =>
                    setResolutionDraft((prev) => ({
                      ...prev,
                      [selectedIncident.id]: e.target.value,
                    }))
                  }
                />
                <div className="eng-form-footer">
                  <button
                    type="submit"
                    className="eng-success-btn"
                    data-testid="resolve-incident-btn"
                    disabled={selectedIncident.status === 'Resolved'}
                  >
                    <CheckCircle2 size={15} /> {selectedIncident.status === 'Resolved' ? 'Resolved' : 'Save Notes & Resolve Incident'}
                  </button>
                </div>
              </form>
            )}

            {selectedIncident.status === 'Closed' && selectedIncident.resolutionNotes && (
              <div className="eng-section-box">
                <h3>Final Resolution Summary</h3>
                <p className="final-res-text">{selectedIncident.resolutionNotes}</p>
              </div>
            )}

            {/* Escalate */}
            {selectedIncident.status !== 'Closed' && (
              <form onSubmit={handleEscalate} className="eng-section-box escalate">
                <h3>Escalate to Specialist Group / L3 Infrastructure SME</h3>
                <div className="eng-escalate-row">
                  <select
                    value={escalateGroup}
                    onChange={(e) => handleTargetGroupChange(e.target.value)}
                    data-testid="escalate-group-select"
                  >
                    {ASSIGNMENT_GROUPS.map((g) => (
                      <option key={g.name} value={g.name}>
                        {g.name} ({g.tier})
                      </option>
                    ))}
                  </select>

                  <select
                    value={escalateEngineer}
                    onChange={(e) => setEscalateEngineer(e.target.value)}
                    data-testid="escalate-engineer-select"
                  >
                    {targetGroupObj.members.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>

                  <input
                    type="text"
                    placeholder="Reason for escalation..."
                    value={escalateReason}
                    onChange={(e) => setEscalateReason(e.target.value)}
                    data-testid="escalate-reason-input"
                  />

                  <button
                    type="submit"
                    className="eng-escalate-btn"
                    data-testid="escalate-incident-btn"
                  >
                    <ArrowUpRight size={15} /> Escalate
                  </button>
                </div>
              </form>
            )}

            {/* Timeline */}
            <div className="eng-section-box">
              <h3>Audit &amp; Activity Timeline</h3>
              <ul className="eng-timeline" data-testid="incident-timeline">
                {(selectedIncident.timeline || []).map((item, idx) => (
                  <li key={idx}>
                    <span className="tl-time">{item.time}</span>
                    <strong>{item.actor}</strong> — {item.action}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

export default EngineerDashboard
