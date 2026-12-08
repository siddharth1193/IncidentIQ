
import { useState, useEffect } from 'react'
import {
  Search,
  Plus,
  AlertTriangle,
  ChevronDown,
  Eye,
  Sparkles,
} from 'lucide-react'
import './Incidents.css'

const initialIncidentData = [
  {
    id: 'INC-1048',
    title: 'Payment gateway timeout',
    service: 'Payment Service',
    priority: 'Critical',
    status: 'Investigating',
    assignee: 'A. Sharma',
    created: '8 min ago',
  },
  {
    id: 'INC-1047',
    title: 'Database connection pool exhausted',
    service: 'Customer DB',
    priority: 'High',
    status: 'In Progress',
    assignee: 'R. Patel',
    created: '22 min ago',
  },
  {
    id: 'INC-1046',
    title: 'API latency above threshold',
    service: 'API Gateway',
    priority: 'High',
    status: 'Monitoring',
    assignee: 'S. Kumar',
    created: '35 min ago',
  },
  {
    id: 'INC-1045',
    title: 'Email delivery delayed',
    service: 'Notification Service',
    priority: 'Medium',
    status: 'In Progress',
    assignee: 'M. Singh',
    created: '1 hr ago',
  },
  {
    id: 'INC-1044',
    title: 'Cache miss rate elevated',
    service: 'Redis Cache',
    priority: 'Low',
    status: 'Resolved',
    assignee: 'P. Verma',
    created: '2 hrs ago',
  },
  {
    id: 'INC-1043',
    title: 'Authentication service unavailable',
    service: 'Auth Service',
    priority: 'Critical',
    status: 'Investigating',
    assignee: 'K. Mehta',
    created: '3 hrs ago',
  },
  {
    id: 'INC-1042',
    title: 'Disk storage nearing capacity',
    service: 'Storage Service',
    priority: 'Medium',
    status: 'Monitoring',
    assignee: 'A. Sharma',
    created: '4 hrs ago',
  },
  {
    id: 'INC-1041',
    title: 'Background job processing delay',
    service: 'Worker Service',
    priority: 'Low',
    status: 'Resolved',
    assignee: 'R. Patel',
    created: '5 hrs ago',
  },
]

function Incidents() {
  const [incidentData, setIncidentData] = useState(() => {
  try {
    const savedIncidents = localStorage.getItem('incidentData')

    return savedIncidents
      ? JSON.parse(savedIncidents)
      : initialIncidentData
  } catch (error) {
    console.error('Error loading incidents:', error)
    return initialIncidentData
  }
})
useEffect(() => {
  localStorage.setItem('incidentData', JSON.stringify(incidentData))
}, [incidentData])
const [search, setSearch] = useState('')
const [priorityFilter, setPriorityFilter] = useState('All Priorities')
const [statusFilter, setStatusFilter] = useState('All Statuses')
const [showCreateModal, setShowCreateModal] = useState(false)
const [selectedIncident, setSelectedIncident] = useState(null)
const [isEditingIncident, setIsEditingIncident] = useState(false)
const [analysisState, setAnalysisState] = useState('idle')
const [formData, setFormData] = useState({
  title: '',
  description: '',
  service: '',
  priority: 'Medium',
  assignee: '',
})

  // Update form fields
  const handleFormChange = (e) => {
    const { name, value } = e.target

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }))
  }

  // Reset the form
  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      service: '',
      priority: 'Medium',
      assignee: '',
    })
  }

  // Close modal
  const closeModal = () => {
    setShowCreateModal(false)
    resetForm()
  }

  // Create a new incident
  const handleCreateIncident = (e) => {
    e.preventDefault()

    const highestIncidentNumber = Math.max(
      ...incidentData.map((incident) =>
        Number(incident.id.replace('INC-', ''))
      )
    )

    const newIncident = {
      id: `INC-${highestIncidentNumber + 1}`,
      title: formData.title.trim(),
      description: formData.description.trim(),
      service: formData.service,
      priority: formData.priority,
      status: 'Investigating',
      assignee: formData.assignee,
      created: 'Just now',
    }

    setIncidentData((previousData) => [
      newIncident,
      ...previousData,
    ])

    closeModal()
  }
  // Update incident details
const handleUpdateIncident = (updatedIncident) => {
  setIncidentData((previousData) =>
    previousData.map((incident) =>
      incident.id === updatedIncident.id
        ? updatedIncident
        : incident
    )
  )

  setSelectedIncident(updatedIncident)
  setIsEditingIncident(false)
}

  const analyzeIncident = () => {
    setAnalysisState('loading')
    window.setTimeout(() => {
      setAnalysisState(Math.random() < 0.15 ? 'error' : 'success')
    }, 900)
  }
  // Update incident status
  
const handleStatusChange = (incidentId, newStatus) => {
  setIncidentData((previousData) =>
    previousData.map((incident) =>
      incident.id === incidentId
        ? { ...incident, status: newStatus }
        : incident
    )
  )
}

  // Search and filter incidents
  const filteredIncidents = incidentData.filter((incident) => {
    const matchesSearch =
      incident.id.toLowerCase().includes(search.toLowerCase()) ||
      incident.title.toLowerCase().includes(search.toLowerCase()) ||
      incident.service.toLowerCase().includes(search.toLowerCase()) ||
      incident.assignee.toLowerCase().includes(search.toLowerCase())

    const matchesPriority =
      priorityFilter === 'All Priorities' ||
      incident.priority === priorityFilter

    const matchesStatus =
      statusFilter === 'All Statuses' ||
      incident.status === statusFilter

    return matchesSearch && matchesPriority && matchesStatus
  })

  return (
    <div className="incidents-page">
      {/* Page heading */}
      <div className="incidents-page-header">
        <div>
          <h1>Incidents</h1>
          <p>Manage, track, and resolve incidents across your services.</p>
        </div>

        {/* Create Incident Button */}
        <button
          className="create-incident-btn"
          onClick={() => setShowCreateModal(true)}
        >
          <Plus size={17} />
          Create Incident
        </button>
      </div>

      {/* Summary cards */}
      <section className="incident-summary-grid">
        <div className="incident-summary-card">
          <span>Total Incidents</span>
          <h2>{incidentData.length}</h2>
        </div>

        <div className="incident-summary-card">
          <span>Critical</span>
          <h2 className="summary-critical">
            {incidentData.filter((i) => i.priority === 'Critical').length}
          </h2>
        </div>

        <div className="incident-summary-card">
          <span>In Progress</span>
          <h2 className="summary-progress">
            {incidentData.filter((i) => i.status === 'In Progress').length}
          </h2>
        </div>

        <div className="incident-summary-card">
          <span>Resolved</span>
          <h2 className="summary-resolved">
            {incidentData.filter((i) => i.status === 'Resolved').length}
          </h2>
        </div>
      </section>

      {/* Incident table panel */}
      <section className="incidents-table-panel">
        <div className="incidents-panel-header">
          <div>
            <h2>All Incidents</h2>
            <p>
              Showing {filteredIncidents.length} of {incidentData.length} incidents
            </p>
          </div>
        </div>

        {/* Search and filters */}
        <div className="incident-filters">
          <div className="incident-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search by ID, title, service, or assignee..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="incident-filter-select">
            <select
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
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option>All Statuses</option>
              <option>Investigating</option>
              <option>In Progress</option>
              <option>Monitoring</option>
              <option>Resolved</option>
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
                <th>SERVICE</th>
                <th>PRIORITY</th>
                <th>STATUS</th>
                <th>ASSIGNEE</th>
                <th>CREATED</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {filteredIncidents.map((incident) => (
                <tr key={incident.id}>
                  <td>
                    <span className="list-incident-id">
                      {incident.id}
                    </span>
                    <span className="list-incident-title">
                      {incident.title}
                    </span>
                  </td>

                  <td>{incident.service}</td>

                  <td>
                    <span
                      className={`priority-badge ${incident.priority.toLowerCase()}`}
                    >
                      {incident.priority}
                    </span>
                  </td>

                  <td>
  <select
    className={`status-badge ${incident.status
      .toLowerCase()
      .replace(/\s+/g, '-')}`}
    value={incident.status}
    onChange={(e) =>
      handleStatusChange(incident.id, e.target.value)
    }
  >
    <option value="Investigating">Investigating</option>
    <option value="In Progress">In Progress</option>
    <option value="Monitoring">Monitoring</option>
    <option value="Resolved">Resolved</option>
  </select>
</td>

                  <td>{incident.assignee}</td>

                  <td className="list-incident-time">
                    {incident.created}
                  </td>

                  <td>
                    <button
                      className="incident-view-btn"
                      title="View incident"   
                      onClick={() => setSelectedIncident(incident)}
                      
                    >
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))}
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

      {/* Create Incident Modal */}
      {/* Incident Details Modal */}
{selectedIncident && (
  <div className="incident-modal-overlay">
    <div className="incident-modal">

      {/* Header */}
      <div className="incident-modal-header">
        <div>
          <h2>Incident Details</h2>
          <p>{selectedIncident.id}</p>
        </div>

        <div className="incident-modal-header-actions">
  {isEditingIncident ? (
    <>
      <button
        type="button"
        className="incident-edit-btn"
        onClick={() => {
          const originalIncident = incidentData.find(
            (incident) => incident.id === selectedIncident.id
          )

          setSelectedIncident(originalIncident)
          setIsEditingIncident(false)
        }}
      >
        Cancel
      </button>

      <button
        type="button"
        className="incident-edit-btn"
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

      {/* Body */}
      <div className="incident-modal-body">

        <section className="incident-ai-panel" aria-live="polite">
          <div className="incident-ai-heading">
            <div>
              <h3>AI Incident Analyst</h3>
              <p>Advisory mock analysis. You remain in control of all incident changes.</p>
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
          {analysisState === 'error' && (
            <div className="incident-ai-error" role="alert">
              The mock analysis could not be generated. Please try again.
            </div>
          )}
          {analysisState === 'success' && (
            <div className="incident-ai-results">
              <div className="incident-ai-notice">Suggestions only. Priority and status are unchanged; this analyst cannot resolve incidents.</div>
              <h4>Summary</h4>
              <p>{selectedIncident.title} is affecting {selectedIncident.service}. Review recent service changes and related telemetry.</p>
              <h4>Root cause hypotheses</h4>
              <ul>
                <li>Recent configuration or deployment change may have introduced the issue.</li>
                <li>Elevated upstream dependency latency may be contributing.</li>
              </ul>
              <h4>Investigation steps</h4>
              <ol>
                <li>Compare error and latency metrics with the last known healthy period.</li>
                <li>Check recent deployments, configuration changes, and dependency health.</li>
                <li>Correlate affected requests with service logs and traces.</li>
              </ol>
              <h4>Potential business impact</h4>
              <p>Users of {selectedIncident.service} may experience degraded or interrupted service while the incident continues.</p>
              <h4>Suggested priority</h4>
              <p><strong>{selectedIncident.priority}</strong> (current priority; review against confirmed scope and impact)</p>
            </div>
          )}
        </section>

        <div className="incident-form-group">
          <label>Incident Title</label>
          <input
  type="text"
  value={selectedIncident.title}
  readOnly={!isEditingIncident}
  onChange={(e) =>
    setSelectedIncident({
      ...selectedIncident,
      title: e.target.value,
    })
  }
/>
          
        </div>

        <div className="incident-form-group">
          <label>Description</label>
          <textarea
  value={selectedIncident.description || ''}
  rows="5"
  readOnly={!isEditingIncident}
  placeholder="Enter incident description"
  onChange={(e) =>
    setSelectedIncident({
      ...selectedIncident,
      description: e.target.value,
    })
  }
/>
        </div>

        <div className="incident-form-row">
          <div className="incident-form-group">
            <label>Service</label>
            <input
  type="text"
  value={selectedIncident.service || ''}
  readOnly={!isEditingIncident}
  placeholder="Enter service name"
  onChange={(e) =>
    setSelectedIncident({
      ...selectedIncident,
      service: e.target.value,
    })
  }
/>
          </div>

          <div className="incident-form-group">
            <label>Priority</label>
            <input
              type="text"
              value={selectedIncident.priority}
              readOnly
            />
          </div>
        </div>

        <div className="incident-form-row">
          <div className="incident-form-group">
            <label>Status</label>
            <input
              type="text"
              value={selectedIncident.status}
              readOnly
            />
          </div>

          <div className="incident-form-group">
            <label>Assignee</label>
            <input
              type="text"
              value={selectedIncident.assignee}
              readOnly
            />
          </div>
        </div>

        <div className="incident-form-group">
          <label>Created</label>
          <input
            type="text"
            value={selectedIncident.created}
            readOnly
          />
        </div>

      </div>

      {/* Footer */}
      <div className="incident-modal-footer">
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
      {showCreateModal && (
        <div className="incident-modal-overlay">
          <div className="incident-modal">
            <div className="incident-modal-header">
              <div>
                <h2>Create New Incident</h2>
                <p>Enter the details of the incident below.</p>
              </div>

              <button
                type="button"
                className="incident-modal-close"
                onClick={closeModal}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateIncident}>
              <div className="incident-modal-body">
                {/* Incident Title */}
                <div className="incident-form-group">
                  <label>Incident Title</label>
                  <input
                    type="text"
                    name="title"
                    placeholder="Enter incident title"
                    value={formData.title}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                {/* Description */}
                <div className="incident-form-group">
                  <label>Description</label>
                  <textarea
                    name="description"
                    placeholder="Describe what happened..."
                    rows="4"
                    value={formData.description}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                {/* Service and Priority */}
                <div className="incident-form-row">
                  <div className="incident-form-group">
                    <label>Service</label>
                    <select
                      name="service"
                      value={formData.service}
                      onChange={handleFormChange}
                      required
                    >
                      <option value="" disabled>Select service</option>
                      <option>Payment Service</option>
                      <option>Customer DB</option>
                      <option>API Gateway</option>
                      <option>Notification Service</option>
                      <option>Redis Cache</option>
                      <option>Auth Service</option>
                      <option>Storage Service</option>
                      <option>Worker Service</option>
                    </select>
                  </div>

                  <div className="incident-form-group">
                    <label>Priority</label>
                    <select
                      name="priority"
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

                {/* Assignee */}
                <div className="incident-form-group">
                  <label>Assignee</label>
                  <select
                    name="assignee"
                    value={formData.assignee}
                    onChange={handleFormChange}
                    required
                  >
                    <option value="" disabled>Select assignee</option>
                    <option>A. Sharma</option>
                    <option>R. Patel</option>
                    <option>S. Kumar</option>
                    <option>M. Singh</option>
                    <option>P. Verma</option>
                    <option>K. Mehta</option>
                  </select>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="incident-modal-footer">
                <button
                  type="button"
                  className="incident-modal-cancel"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="incident-modal-submit"
                >
                  Create Incident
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
