import { useState, useMemo } from 'react'
import {
  Search,
  Plus,
  AlertTriangle,
  ChevronDown,
  Eye,
  Sparkles,
  CheckCheck,
  Wrench,
  ShieldCheck,
} from 'lucide-react'
import { useIncidents } from '../context/useIncidents'
import {
  ASSIGNMENT_GROUPS,
  SERVICES_CATALOG,
  canAccessPage,
  routeIncidentContextAware,
} from '../data/itsmData'
import './Incidents.css'

function Incidents({ onNavigate }) {
  const {
    currentUser,
    scopedIncidents,
    setSelectedWorkbenchId,
    raiseIncident,
    updateIncidentStatus,
    updateIncidentDetails,
    confirmResolution,
    reassignIncident,
  } = useIncidents()

  const isAdmin = currentUser?.role === 'ADMIN'
  const isEngineer = Boolean(currentUser?.assignmentGroup)
  const isEmployeeOnly = !isAdmin && !isEngineer

  const [search, setSearch] = useState('')
  const [groupFilter, setGroupFilter] = useState('All Groups')
  const [priorityFilter, setPriorityFilter] = useState('All Priorities')
  const [statusFilter, setStatusFilter] = useState('All Statuses')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedIncident, setSelectedIncident] = useState(null)
  const [isEditingIncident, setIsEditingIncident] = useState(false)
  const [analysisState, setAnalysisState] = useState('idle')
  const [modalError, setModalError] = useState('')

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    service: '',
    priority: 'Medium',
    assignmentGroup: '',
    assignee: '',
  })

  const autoRoutePreview = useMemo(() => {
    return routeIncidentContextAware({
      title: formData.title,
      description: formData.description,
      service: formData.service,
    })
  }, [formData.title, formData.description, formData.service])

  const selectedGroupObj = ASSIGNMENT_GROUPS.find((g) => g.name === formData.assignmentGroup)
  const createAssigneeOptions = selectedGroupObj ? selectedGroupObj.members : []

  const handleFormChange = (e) => {
    const { name, value } = e.target
    setModalError('')
    if (name === 'assignmentGroup') {
      const grp = ASSIGNMENT_GROUPS.find((g) => g.name === value)
      setFormData((prev) => ({
        ...prev,
        assignmentGroup: value,
        assignee: grp ? grp.members[0] : '',
      }))
      return
    }
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      service: '',
      priority: 'Medium',
      assignmentGroup: '',
      assignee: '',
    })
    setModalError('')
  }

  const closeModal = () => {
    setShowCreateModal(false)
    resetForm()
  }

  const handleCreateIncident = (e) => {
    e.preventDefault()
    setModalError('')
    const res = raiseIncident({
      title: formData.title,
      description: formData.description,
      service: formData.service,
      priority: formData.priority,
      assignmentGroupOverride: isAdmin ? formData.assignmentGroup : '',
      assignedToOverride: isAdmin ? formData.assignee : '',
    })
    if (!res.ok) {
      setModalError(res.error)
      return
    }
    closeModal()
  }

  const handleUpdateIncident = (updatedIncident) => {
    const res = updateIncidentDetails(updatedIncident)
    if (!res.ok) {
      setModalError(res.error)
      return
    }
    setSelectedIncident(updatedIncident)
    setIsEditingIncident(false)
    setModalError('')
  }

  const analyzeIncident = () => {
    setAnalysisState('loading')
    window.setTimeout(() => {
      setAnalysisState('success')
    }, 450)
  }

  const filteredIncidents = scopedIncidents.filter((incident) => {
    const matchesSearch =
      incident.id.toLowerCase().includes(search.toLowerCase()) ||
      incident.title.toLowerCase().includes(search.toLowerCase()) ||
      incident.service.toLowerCase().includes(search.toLowerCase()) ||
      incident.assignmentGroup.toLowerCase().includes(search.toLowerCase()) ||
      incident.assignee.toLowerCase().includes(search.toLowerCase())

    const matchesGroup =
      groupFilter === 'All Groups' || incident.assignmentGroup === groupFilter

    const matchesPriority =
      priorityFilter === 'All Priorities' || incident.priority === priorityFilter

    const matchesStatus =
      statusFilter === 'All Statuses' || incident.status === statusFilter

    return matchesSearch && matchesGroup && matchesPriority && matchesStatus
  })

  const modalGroupMembers =
    ASSIGNMENT_GROUPS.find((g) => g.name === selectedIncident?.assignmentGroup)?.members || []

  return (
    <div className="incidents-page" data-testid="incidents-page">
      {/* Page heading */}
      <div className="incidents-page-header">
        <div>
          <h1>{isEmployeeOnly ? 'My Incidents' : 'Incidents'}</h1>
          <p>
            {isEmployeeOnly
              ? 'Raise incidents, track live routing progress, and confirm once service is restored.'
              : 'Track, route by Assignment Group, investigate, and resolve incidents.'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          {canAccessPage(currentUser, 'Engineer Dashboard') && (
            <button
              type="button"
              className="incident-edit-btn"
              data-testid="goto-engineer-dashboard-btn"
              onClick={() => onNavigate?.('Engineer Dashboard')}
            >
              <Wrench size={16} /> Open Engineer Queue
            </button>
          )}

          <button
            className="create-incident-btn"
            data-testid="create-incident-btn"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus size={17} />
            Raise Incident
          </button>
        </div>
      </div>

      {/* Role Access Scope Strip */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          background: '#eff6ff',
          border: '1px solid #bfdbfe',
          color: '#1e40af',
          padding: '10px 14px',
          borderRadius: '10px',
          marginBottom: '20px',
          fontSize: '12.5px',
        }}
      >
        <ShieldCheck size={16} />
        <span>
          {isAdmin
            ? 'Admin Scope: Viewing all Assignment Groups with full routing, reassignment, and closure permissions.'
            : isEngineer
            ? `Engineer Scope (${currentUser.assignmentGroup}): Viewing your Assignment Group queue and tickets you raised.`
            : 'Employee Scope: Viewing only tickets you raised. Click "Confirm & Close" once an engineer resolves your ticket.'}
        </span>
      </div>

      {/* Summary cards */}
      <section className="incident-summary-grid">
        <div className="incident-summary-card">
          <span>Visible Incidents</span>
          <h2>{scopedIncidents.length}</h2>
        </div>

        <div className="incident-summary-card">
          <span>{isEmployeeOnly ? 'Awaiting Confirmation' : 'Critical'}</span>
          <h2 className="summary-critical">
            {isEmployeeOnly
              ? scopedIncidents.filter((i) => i.status === 'Resolved').length
              : scopedIncidents.filter((i) => i.priority === 'Critical').length}
          </h2>
        </div>

        <div className="incident-summary-card">
          <span>In Progress</span>
          <h2 className="summary-progress">
            {scopedIncidents.filter((i) => i.status === 'In Progress').length}
          </h2>
        </div>

        <div className="incident-summary-card">
          <span>Resolved / Closed</span>
          <h2 className="summary-resolved">
            {scopedIncidents.filter((i) => ['Resolved', 'Closed'].includes(i.status)).length}
          </h2>
        </div>
      </section>

      {/* Incident table panel */}
      <section className="incidents-table-panel">
        <div className="incidents-panel-header">
          <div>
            <h2>{isEmployeeOnly ? 'My Submitted Tickets' : 'Incident Queue'}</h2>
            <p>
              Showing {filteredIncidents.length} of {scopedIncidents.length} authorized incidents
            </p>
          </div>
        </div>

        {/* Search and filters */}
        <div className="incident-filters">
          <div className="incident-search">
            <Search size={17} />
            <input
              type="text"
              data-testid="incidents-search-input"
              placeholder="Search by ID, title, group, service, or engineer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {!isEmployeeOnly && (
            <div className="incident-filter-select">
              <select
                data-testid="filter-assignment-group"
                value={groupFilter}
                onChange={(e) => setGroupFilter(e.target.value)}
              >
                <option>All Groups</option>
                {ASSIGNMENT_GROUPS.map((g) => (
                  <option key={g.name}>{g.name}</option>
                ))}
              </select>
              <ChevronDown size={15} />
            </div>
          )}

          <div className="incident-filter-select">
            <select
              data-testid="filter-priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option>All Priorities</option>
              <option>Critical</option>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
            <ChevronDown size={15} />
          </div>

          <div className="incident-filter-select">
            <select
              data-testid="filter-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option>All Statuses</option>
              <option>Assigned</option>
              <option>In Progress</option>
              <option>Escalated</option>
              <option>Resolved</option>
              <option>Closed</option>
            </select>
            <ChevronDown size={15} />
          </div>
        </div>

        {/* Table */}
        <div className="incidents-table-wrapper">
          <table className="incidents-list-table">
            <thead>
              <tr>
                <th>INCIDENT</th>
                <th>ASSIGNMENT GROUP</th>
                <th>ASSIGNED TO</th>
                <th>PRIORITY</th>
                <th>STATUS</th>
                <th>CREATED</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredIncidents.map((incident) => {
                const canConfirm =
                  incident.status === 'Resolved' &&
                  (isAdmin || incident.reportedBy === currentUser?.displayName)

                return (
                  <tr key={incident.id} data-testid={`incident-row-${incident.id}`}>
                    <td>
                      <span className="list-incident-id">{incident.id}</span>
                      <span className="list-incident-title">{incident.title}</span>
                    </td>

                    <td>{incident.assignmentGroup}</td>

                    <td>{incident.assignee}</td>

                    <td>
                      <span className={`priority-badge ${incident.priority.toLowerCase()}`}>
                        {incident.priority}
                      </span>
                    </td>

                    <td>
                      {isEmployeeOnly || incident.status === 'Closed' ? (
                        <span
                          className={`status-badge ${incident.status.toLowerCase().replace(/\s+/g, '-')}`}
                          data-testid={`status-badge-${incident.id}`}
                        >
                          {incident.status}
                        </span>
                      ) : (
                        <select
                          data-testid={`status-select-${incident.id}`}
                          className={`status-badge ${incident.status.toLowerCase().replace(/\s+/g, '-')}`}
                          value={incident.status}
                          onChange={(e) => updateIncidentStatus(incident.id, e.target.value)}
                        >
                          <option value="Assigned">Assigned</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Escalated">Escalated</option>
                          <option value="Resolved">Resolved</option>
                          {isAdmin && <option value="Closed">Closed</option>}
                        </select>
                      )}
                    </td>

                    <td className="list-incident-time">{incident.created}</td>

                    <td>
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        <button
                          className="incident-view-btn"
                          data-testid={`view-incident-${incident.id}`}
                          title="View incident details"
                          onClick={() => {
                            setSelectedIncident(incident)
                            setAnalysisState('idle')
                            setIsEditingIncident(false)
                            setModalError('')
                          }}
                        >
                          <Eye size={16} />
                        </button>

                        {!isEmployeeOnly && incident.status !== 'Closed' && (
                          <button
                            className="incident-view-btn"
                            data-testid={`work-incident-${incident.id}`}
                            title="Open in Engineer Dashboard"
                            onClick={() => {
                              setSelectedWorkbenchId(incident.id)
                              onNavigate?.('Engineer Dashboard')
                            }}
                          >
                            <Wrench size={15} style={{ color: '#2563eb' }} />
                          </button>
                        )}

                        {canConfirm && (
                          <button
                            type="button"
                            data-testid={`confirm-close-${incident.id}`}
                            title="Confirm Resolution & Close Ticket"
                            onClick={() => confirmResolution(incident.id)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '5px 10px',
                              border: 'none',
                              borderRadius: '6px',
                              background: '#16a34a',
                              color: '#ffffff',
                              fontSize: '11.5px',
                              fontWeight: 600,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            <CheckCheck size={14} /> Confirm &amp; Close
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {filteredIncidents.length === 0 && (
            <div className="incidents-empty-state">
              <AlertTriangle size={22} />
              <p>No incidents match your search or filters.</p>
            </div>
          )}
        </div>
      </section>

      {/* Incident Details Modal */}
      {selectedIncident && (
        <div className="incident-modal-overlay">
          <div className="incident-modal" data-testid="incident-detail-modal">
            <div className="incident-modal-header">
              <div>
                <h2>Incident Details</h2>
                <p>
                  {selectedIncident.id} · {selectedIncident.assignmentGroup} · {selectedIncident.assignee}
                </p>
              </div>

              <div className="incident-modal-header-actions">
                {!isEmployeeOnly && (
                  isEditingIncident ? (
                    <>
                      <button
                        type="button"
                        className="incident-edit-btn"
                        onClick={() => {
                          const original = scopedIncidents.find((i) => i.id === selectedIncident.id)
                          setSelectedIncident(original)
                          setIsEditingIncident(false)
                          setModalError('')
                        }}
                      >
                        Cancel
                      </button>

                      <button
                        type="button"
                        className="incident-edit-btn"
                        data-testid="save-incident-edit-btn"
                        onClick={() => handleUpdateIncident(selectedIncident)}
                      >
                        Save Changes
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="incident-edit-btn"
                      onClick={() => setIsEditingIncident(true)}
                    >
                      Edit
                    </button>
                  )
                )}

                <button
                  type="button"
                  className="incident-modal-close"
                  onClick={() => {
                    setIsEditingIncident(false)
                    setSelectedIncident(null)
                  }}
                >
                  ×
                </button>
              </div>
            </div>

            <div className="incident-modal-body">
              {modalError && (
                <div className="incident-ai-error" role="alert" style={{ marginBottom: '12px' }}>
                  {modalError}
                </div>
              )}

              {!isEmployeeOnly && (
                <section className="incident-ai-panel" aria-live="polite">
                  <div className="incident-ai-heading">
                    <div>
                      <h3>AI Incident Analyst</h3>
                      <p>Evidence-backed guidance based on service &amp; past resolved incidents.</p>
                    </div>
                    <button
                      type="button"
                      className="incident-ai-button"
                      onClick={analyzeIncident}
                      disabled={analysisState === 'loading'}
                    >
                      <Sparkles size={16} />
                      {analysisState === 'loading' ? 'Analyzing…' : 'Analyze with AI'}
                    </button>
                  </div>

                  {analysisState === 'loading' && (
                    <p className="incident-ai-message">Reviewing incident details…</p>
                  )}
                  {analysisState === 'success' && (
                    <div className="incident-ai-results">
                      <div className="incident-ai-notice">
                        Routed Group: <strong>{selectedIncident.assignmentGroup}</strong> · Engineer: <strong>{selectedIncident.assignee}</strong>
                      </div>
                      <h4>Summary</h4>
                      <p>
                        {selectedIncident.title} is affecting {selectedIncident.service}. Review telemetry and similar resolved tickets.
                      </p>
                      <h4>Investigation steps</h4>
                      <ol>
                        <li>Compare error and latency metrics with the last healthy baseline.</li>
                        <li>Inspect service logs and active alerts for correlated anomalies.</li>
                        <li>Document Resolution Notes before Employee confirmation.</li>
                      </ol>
                    </div>
                  )}
                </section>
              )}

              <div className="incident-form-group">
                <label>Incident Title</label>
                <input
                  type="text"
                  value={selectedIncident.title}
                  readOnly={!isEditingIncident}
                  onChange={(e) => setSelectedIncident({ ...selectedIncident, title: e.target.value })}
                />
              </div>

              <div className="incident-form-group">
                <label>Description</label>
                <textarea
                  value={selectedIncident.description || ''}
                  rows="3"
                  readOnly={!isEditingIncident}
                  onChange={(e) => setSelectedIncident({ ...selectedIncident, description: e.target.value })}
                />
              </div>

              <div className="incident-form-row">
                <div className="incident-form-group">
                  <label>Assignment Group</label>
                  <select
                    value={selectedIncident.assignmentGroup}
                    disabled={!isEditingIncident || !isAdmin}
                    onChange={(e) => {
                      const grp = ASSIGNMENT_GROUPS.find((g) => g.name === e.target.value)
                      setSelectedIncident({
                        ...selectedIncident,
                        assignmentGroup: e.target.value,
                        assignee: grp ? grp.members[0] : selectedIncident.assignee,
                      })
                    }}
                  >
                    {ASSIGNMENT_GROUPS.map((g) => (
                      <option key={g.name} value={g.name}>{g.name}</option>
                    ))}
                  </select>
                </div>

                <div className="incident-form-group">
                  <label>Assigned To (Group Member)</label>
                  <select
                    value={selectedIncident.assignee}
                    disabled={!isEditingIncident || !isAdmin}
                    onChange={(e) => {
                      const res = reassignIncident(
                        selectedIncident.id,
                        selectedIncident.assignmentGroup,
                        e.target.value
                      )
                      if (res.ok) {
                        setSelectedIncident({ ...selectedIncident, assignee: e.target.value })
                      }
                    }}
                  >
                    {modalGroupMembers.map((memberName) => (
                      <option key={memberName} value={memberName}>
                        {memberName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {selectedIncident.resolutionNotes && (
                <div className="incident-form-group">
                  <label>Resolution Notes</label>
                  <textarea value={selectedIncident.resolutionNotes} rows="2" readOnly />
                </div>
              )}

              {(selectedIncident.timeline || []).length > 0 && (
                <div className="incident-form-group">
                  <label>Activity Timeline</label>
                  <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12.5px', color: '#334155' }}>
                    {selectedIncident.timeline.map((t, i) => (
                      <li key={i} style={{ marginBottom: '4px' }}>
                        <strong>{t.time}</strong> · {t.actor} — {t.action}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="incident-modal-footer">
              {selectedIncident.status === 'Resolved' &&
                (isAdmin || selectedIncident.reportedBy === currentUser?.displayName) && (
                  <button
                    type="button"
                    className="incident-modal-submit"
                    data-testid="modal-confirm-resolution-btn"
                    onClick={() => {
                      confirmResolution(selectedIncident.id)
                      setSelectedIncident(null)
                    }}
                  >
                    Confirm Resolution &amp; Close
                  </button>
                )}
              <button
                type="button"
                className="incident-modal-cancel"
                onClick={() => setSelectedIncident(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Raise / Create Incident Modal */}
      {showCreateModal && (
        <div className="incident-modal-overlay">
          <div className="incident-modal" data-testid="create-incident-modal">
            <div className="incident-modal-header">
              <div>
                <h2>Raise New Incident</h2>
                <p>Context-aware routing automatically sends your ticket to the right Assignment Group.</p>
              </div>

              <button type="button" className="incident-modal-close" onClick={closeModal}>
                ×
              </button>
            </div>

            <form onSubmit={handleCreateIncident}>
              <div className="incident-modal-body">
                {modalError && (
                  <div className="incident-ai-error" role="alert" data-testid="create-modal-error" style={{ marginBottom: '14px' }}>
                    {modalError}
                  </div>
                )}

                <div className="incident-form-group">
                  <label>Incident Title</label>
                  <input
                    type="text"
                    name="title"
                    data-testid="create-title-input"
                    placeholder="e.g., Production web server CPU spike"
                    value={formData.title}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <div className="incident-form-group">
                  <label>Description</label>
                  <textarea
                    name="description"
                    data-testid="create-description-input"
                    placeholder="Describe symptoms, server/CI name, or error logs..."
                    rows="3"
                    value={formData.description}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <div className="incident-form-row">
                  <div className="incident-form-group">
                    <label>Service / CI</label>
                    <select
                      name="service"
                      data-testid="create-service-select"
                      value={formData.service}
                      onChange={handleFormChange}
                      required
                    >
                      <option value="" disabled>Select service</option>
                      {SERVICES_CATALOG.map((s) => (
                        <option key={s.name} value={s.name}>{s.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="incident-form-group">
                    <label>Priority</label>
                    <select
                      name="priority"
                      data-testid="create-priority-select"
                      value={formData.priority}
                      onChange={handleFormChange}
                      required
                    >
                      <option>Critical</option>
                      <option>High</option>
                      <option>Medium</option>
                      <option>Low</option>
                    </select>
                  </div>
                </div>

                <div className="incident-ai-notice" style={{ marginBottom: '14px' }}>
                  <strong>Context-Aware Routing Preview:</strong> {autoRoutePreview.routingReason}
                </div>

                {isAdmin && (
                  <div className="incident-form-row">
                    <div className="incident-form-group">
                      <label>Assignment Group (Admin Override)</label>
                      <select
                        name="assignmentGroup"
                        data-testid="assignment-group-select"
                        value={formData.assignmentGroup}
                        onChange={handleFormChange}
                      >
                        <option value="">Auto-route ({autoRoutePreview.assignmentGroup})</option>
                        {ASSIGNMENT_GROUPS.map((g) => (
                          <option key={g.name} value={g.name}>{g.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="incident-form-group">
                      <label>Assigned To (Group Member)</label>
                      <select
                        name="assignee"
                        data-testid="assigned-to-select"
                        value={formData.assignee}
                        onChange={handleFormChange}
                        disabled={!formData.assignmentGroup}
                      >
                        <option value="">
                          {formData.assignmentGroup ? 'Select engineer' : `Auto-assign (${autoRoutePreview.assignee})`}
                        </option>
                        {createAssigneeOptions.map((engName) => (
                          <option key={engName} value={engName}>{engName}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>

              <div className="incident-modal-footer">
                <button type="button" className="incident-modal-cancel" onClick={closeModal}>
                  Cancel
                </button>
                <button
                  type="submit"
                  className="incident-modal-submit"
                  data-testid="submit-incident-btn"
                >
                  Raise Incident
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Incidents
