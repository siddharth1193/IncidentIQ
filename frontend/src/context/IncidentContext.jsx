import { useState, useEffect, useMemo } from 'react'
import { IncidentContext } from './incidentContextObject'
import {
  ASSIGNMENT_GROUPS,
  INITIAL_INCIDENTS,
  INITIAL_USERS,
  routeIncidentContextAware,
  validateGroupAssignee,
} from '../data/itsmData'

const INCIDENTS_STORAGE_KEY = 'incidentiq_prod_incidents_v1'
const USERS_STORAGE_KEY = 'incidentiq_prod_users_v1'
const AUTH_STORAGE_KEY = 'incidentiq_prod_auth_v1'

function nowTime() {
  const d = new Date()
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export function IncidentProvider({ children }) {
  const [users, setUsers] = useState(() => {
    try {
      const saved = localStorage.getItem(USERS_STORAGE_KEY)
      return saved ? JSON.parse(saved) : INITIAL_USERS
    } catch {
      return INITIAL_USERS
    }
  })

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedId = localStorage.getItem(AUTH_STORAGE_KEY)
      if (!savedId) return null
      const savedUsers = localStorage.getItem(USERS_STORAGE_KEY)
      const list = savedUsers ? JSON.parse(savedUsers) : INITIAL_USERS
      return list.find((u) => u.id === savedId) || null
    } catch {
      return null
    }
  })

  const [incidents, setIncidents] = useState(() => {
    try {
      const saved = localStorage.getItem(INCIDENTS_STORAGE_KEY)
      return saved ? JSON.parse(saved) : INITIAL_INCIDENTS
    } catch {
      return INITIAL_INCIDENTS
    }
  })

  const [selectedWorkbenchId, setSelectedWorkbenchId] = useState('INC-1001')
  const [validationBanner, setValidationBanner] = useState(null)

  useEffect(() => {
    try {
      localStorage.setItem(INCIDENTS_STORAGE_KEY, JSON.stringify(incidents))
    } catch {
      // ignore storage errors
    }
  }, [incidents])

  useEffect(() => {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users))
    } catch {
      // ignore storage errors
    }
  }, [users])

  const login = (email, password) => {
    const normalizedEmail = String(email || '').trim().toLowerCase()
    const user = users.find(
      (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
    )
    if (!user) {
      return { ok: false, error: 'Invalid email or password. Please check your credentials and try again.' }
    }
    setCurrentUser(user)
    setValidationBanner(null)
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, user.id)
    } catch {
      // ignore
    }
    return { ok: true, user }
  }

  const logout = () => {
    setCurrentUser(null)
    setValidationBanner(null)
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY)
    } catch {
      // ignore
    }
  }

  const scopedIncidents = useMemo(() => {
    if (!currentUser) return []
    if (currentUser.role === 'ADMIN') return incidents
    if (currentUser.assignmentGroup) {
      return incidents.filter(
        (i) =>
          i.assignmentGroup === currentUser.assignmentGroup ||
          i.reportedBy === currentUser.displayName
      )
    }
    return incidents.filter((i) => i.reportedBy === currentUser.displayName)
  }, [incidents, currentUser])

  const updateUserAccess = (userId, newRole, newGroup) => {
    if (currentUser?.role !== 'ADMIN') {
      const err = 'Access Denied: Only ADMIN can modify user roles or Assignment Groups.'
      setValidationBanner(err)
      return { ok: false, error: err }
    }
    const cleanGroup = newRole === 'ADMIN' ? null : newGroup || null
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? {
              ...u,
              role: newRole,
              assignmentGroup: cleanGroup,
              badgeLabel: newRole === 'ADMIN' ? 'Administrator' : cleanGroup || 'Employee',
            }
          : u
      )
    )
    if (currentUser.id === userId) {
      setCurrentUser((prev) => ({
        ...prev,
        role: newRole,
        assignmentGroup: cleanGroup,
        badgeLabel: newRole === 'ADMIN' ? 'Administrator' : cleanGroup || 'Employee',
      }))
    }
    setValidationBanner(null)
    return { ok: true }
  }

  const raiseIncident = ({
    title,
    description,
    service,
    priority = 'Medium',
    assignmentGroupOverride = '',
    assignedToOverride = '',
  }) => {
    if (!currentUser) return { ok: false, error: 'Authentication required.' }

    if (currentUser.role !== 'ADMIN' && (assignmentGroupOverride || assignedToOverride)) {
      const err = 'Validation Error: Only Administrators can override Assignment Group routing.'
      setValidationBanner(err)
      return { ok: false, error: err }
    }

    const routed = routeIncidentContextAware({ title, description, service })
    const assignmentGroup = assignmentGroupOverride || routed.assignmentGroup
    const assignee =
      assignedToOverride ||
      (assignmentGroupOverride
        ? ASSIGNMENT_GROUPS.find((g) => g.name === assignmentGroupOverride)?.members[0] || ''
        : routed.assignee)

    const check = validateGroupAssignee(assignmentGroup, assignee)
    if (!check.valid) {
      setValidationBanner(check.error)
      return { ok: false, error: check.error }
    }

    const existingNums = incidents
      .map((i) => Number(String(i.id).replace('INC-', '')))
      .filter((n) => !Number.isNaN(n))
    const nextNum = existingNums.length > 0 ? Math.max(...existingNums) + 1 : 1001
    const newId = `INC-${nextNum}`

    const newIncident = {
      id: newId,
      title: title.trim(),
      description: description.trim(),
      service,
      priority,
      status: 'Assigned',
      assignmentGroup,
      assignee,
      reportedBy: currentUser.displayName,
      created: 'Just now',
      slaMinutesLeft: priority === 'Critical' ? 30 : priority === 'High' ? 60 : 240,
      slaRisk: priority === 'Critical' ? 'At Risk' : 'Healthy',
      investigationNotes: [],
      resolutionNotes: '',
      timeline: [
        { time: nowTime(), actor: currentUser.displayName, action: `Raised ${newId}` },
        { time: nowTime(), actor: 'Routing Engine', action: `Routed to ${assignmentGroup} -> Assigned to ${assignee}` },
      ],
    }

    setIncidents((prev) => [newIncident, ...prev])
    setSelectedWorkbenchId(newId)
    setValidationBanner(null)
    return { ok: true, incident: newIncident }
  }

  const acceptIncident = (incidentId) => {
    if (!currentUser || (currentUser.role !== 'ADMIN' && !currentUser.assignmentGroup)) {
      const err = 'Access Denied: Only Engineers with an Assignment Group or Admins can accept incidents.'
      setValidationBanner(err)
      return { ok: false, error: err }
    }

    const target = incidents.find((i) => i.id === incidentId)
    if (!target) return { ok: false, error: `Incident ${incidentId} not found.` }

    const engineerName =
      currentUser.role === 'ADMIN' ? target.assignee : currentUser.displayName

    if (currentUser.role !== 'ADMIN') {
      const check = validateGroupAssignee(target.assignmentGroup, engineerName)
      if (!check.valid) {
        setValidationBanner(check.error)
        return { ok: false, error: check.error }
      }
    }

    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === incidentId
          ? {
              ...inc,
              status: 'In Progress',
              assignee: engineerName,
              timeline: [
                ...(inc.timeline || []),
                { time: nowTime(), actor: engineerName, action: 'Accepted / Started Work -> Status: In Progress' },
              ],
            }
          : inc
      )
    )
    setValidationBanner(null)
    return { ok: true }
  }

  const addInvestigationNote = (incidentId, noteText) => {
    if (!currentUser || (currentUser.role !== 'ADMIN' && !currentUser.assignmentGroup)) {
      const err = 'Access Denied: Only Engineers or Admins can log investigation notes.'
      setValidationBanner(err)
      return { ok: false, error: err }
    }
    const trimmed = noteText.trim()
    if (!trimmed) return { ok: false, error: 'Investigation note cannot be empty.' }

    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === incidentId
          ? {
              ...inc,
              investigationNotes: [
                ...(inc.investigationNotes || []),
                { time: nowTime(), author: currentUser.displayName, text: trimmed },
              ],
              timeline: [
                ...(inc.timeline || []),
                { time: nowTime(), actor: currentUser.displayName, action: `Added investigation note: "${trimmed}"` },
              ],
            }
          : inc
      )
    )
    setValidationBanner(null)
    return { ok: true }
  }

  const resolveIncident = (incidentId, resolutionNotes) => {
    if (!currentUser || (currentUser.role !== 'ADMIN' && !currentUser.assignmentGroup)) {
      const err = 'Access Denied: Employees cannot resolve incidents directly.'
      setValidationBanner(err)
      return { ok: false, error: err }
    }
    const trimmed = resolutionNotes.trim()
    if (!trimmed) {
      const err = 'Resolution notes are required before marking an incident Resolved.'
      setValidationBanner(err)
      return { ok: false, error: err }
    }
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === incidentId
          ? {
              ...inc,
              status: 'Resolved',
              resolutionNotes: trimmed,
              slaRisk: 'Healthy',
              timeline: [
                ...(inc.timeline || []),
                { time: nowTime(), actor: currentUser.displayName, action: 'Entered resolution notes -> Status: Resolved' },
              ],
            }
          : inc
      )
    )
    setValidationBanner(null)
    return { ok: true }
  }

  const confirmResolution = (incidentId) => {
    const target = incidents.find((i) => i.id === incidentId)
    if (!target) return { ok: false, error: `Incident ${incidentId} not found.` }

    const isReporter = currentUser && target.reportedBy === currentUser.displayName
    if (currentUser?.role !== 'ADMIN' && !isReporter) {
      const err = 'Access Denied: Only the reporting Employee or an Admin can confirm resolution and close this ticket.'
      setValidationBanner(err)
      return { ok: false, error: err }
    }

    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === incidentId
          ? {
              ...inc,
              status: 'Closed',
              timeline: [
                ...(inc.timeline || []),
                { time: nowTime(), actor: currentUser.displayName, action: 'Confirmed service restoration -> Ticket Closed' },
              ],
            }
          : inc
      )
    )
    setValidationBanner(null)
    return { ok: true }
  }

  const escalateIncident = (incidentId, targetGroup, targetEngineer, reason) => {
    if (!currentUser || (currentUser.role !== 'ADMIN' && !currentUser.assignmentGroup)) {
      const err = 'Access Denied: Only Assigned Engineers or Admins can escalate incidents.'
      setValidationBanner(err)
      return { ok: false, error: err }
    }
    const check = validateGroupAssignee(targetGroup, targetEngineer)
    if (!check.valid) {
      setValidationBanner(check.error)
      return { ok: false, error: check.error }
    }
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === incidentId
          ? {
              ...inc,
              assignmentGroup: targetGroup,
              assignee: targetEngineer,
              status: 'Escalated',
              timeline: [
                ...(inc.timeline || []),
                {
                  time: nowTime(),
                  actor: currentUser.displayName,
                  action: `Escalated to ${targetGroup} (${targetEngineer}): ${reason || 'Specialist intervention required'}`,
                },
              ],
            }
          : inc
      )
    )
    setValidationBanner(null)
    return { ok: true }
  }

  const reassignIncident = (incidentId, assignmentGroup, assignedTo) => {
    if (currentUser?.role !== 'ADMIN') {
      const err = 'Access Denied: Only Administrators can reassign incidents across groups.'
      setValidationBanner(err)
      return { ok: false, error: err }
    }
    const check = validateGroupAssignee(assignmentGroup, assignedTo)
    if (!check.valid) {
      setValidationBanner(check.error)
      return { ok: false, error: check.error }
    }
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === incidentId
          ? {
              ...inc,
              assignmentGroup,
              assignee: assignedTo,
              timeline: [
                ...(inc.timeline || []),
                { time: nowTime(), actor: currentUser.displayName, action: `Reassigned to ${assignmentGroup} -> ${assignedTo}` },
              ],
            }
          : inc
      )
    )
    setValidationBanner(null)
    return { ok: true }
  }

  const updateIncidentStatus = (incidentId, newStatus) => {
    if (!currentUser || (currentUser.role !== 'ADMIN' && !currentUser.assignmentGroup)) {
      const err = 'Access Denied: Employees cannot directly change workflow status.'
      setValidationBanner(err)
      return { ok: false, error: err }
    }
    const target = incidents.find((i) => i.id === incidentId)
    if (newStatus === 'Resolved' && !target?.resolutionNotes?.trim()) {
      const err = 'Resolution Notes are required before marking an incident Resolved (use Engineer Dashboard).'
      setValidationBanner(err)
      return { ok: false, error: err }
    }
    if (newStatus === 'Closed' && currentUser.role !== 'ADMIN') {
      const err = 'Access Denied: Ticket Closure requires Employee confirmation or Admin override.'
      setValidationBanner(err)
      return { ok: false, error: err }
    }
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === incidentId
          ? {
              ...inc,
              status: newStatus,
              timeline: [
                ...(inc.timeline || []),
                { time: nowTime(), actor: currentUser.displayName, action: `Status updated to ${newStatus}` },
              ],
            }
          : inc
      )
    )
    setValidationBanner(null)
    return { ok: true }
  }

  const updateIncidentDetails = (updated) => {
    if (!currentUser || (currentUser.role !== 'ADMIN' && !currentUser.assignmentGroup)) {
      const err = 'Access Denied: Only Engineers or Admins can edit incident details.'
      setValidationBanner(err)
      return { ok: false, error: err }
    }
    const check = validateGroupAssignee(updated.assignmentGroup, updated.assignee)
    if (!check.valid) {
      setValidationBanner(check.error)
      return { ok: false, error: check.error }
    }
    setIncidents((prev) => prev.map((inc) => (inc.id === updated.id ? updated : inc)))
    setValidationBanner(null)
    return { ok: true }
  }

  return (
    <IncidentContext.Provider
      value={{
        users,
        currentUser,
        login,
        logout,
        incidents,
        scopedIncidents,
        selectedWorkbenchId,
        setSelectedWorkbenchId,
        validationBanner,
        setValidationBanner,
        updateUserAccess,
        raiseIncident,
        acceptIncident,
        addInvestigationNote,
        resolveIncident,
        confirmResolution,
        escalateIncident,
        reassignIncident,
        updateIncidentStatus,
        updateIncidentDetails,
      }}
    >
      {children}
    </IncidentContext.Provider>
  )
}
