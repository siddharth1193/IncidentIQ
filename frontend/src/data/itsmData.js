export const ASSIGNMENT_GROUPS = [
  {
    name: 'Server Operations',
    tier: 'L2',
    description: 'Linux/Windows servers, CPU, memory, disk volumes, and worker nodes',
    keywords: ['server', 'cpu', 'disk', 'storage', 'worker', 'linux', 'vm', 'node', 'memory', 'restart', 'ssh'],
    members: ['Amit', 'Vikram S.'],
  },
  {
    name: 'Application Support',
    tier: 'L2',
    description: 'Payment APIs, API Gateway, Checkout, Notification & Auth services',
    keywords: ['payment', 'api', 'gateway', 'checkout', 'email', 'notification', 'auth', '502', 'http', 'latency'],
    members: ['S. Kumar', 'M. Singh', 'Neha K.'],
  },
  {
    name: 'Database Support',
    tier: 'L2',
    description: 'Customer DB, MySQL, PostgreSQL, connection pools, and Redis cache',
    keywords: ['database', 'db', 'mysql', 'sql', 'connection pool', 'redis', 'cache', 'query', 'deadlock'],
    members: ['R. Patel', 'P. Verma'],
  },
  {
    name: 'L3 Infrastructure SME',
    tier: 'L3',
    description: 'Deep infrastructure escalation, kernel/network bugs, and architecture fixes',
    keywords: ['l3', 'sme', 'kernel', 'cluster', 'architecture', 'failover'],
    members: ['A. Sharma', 'K. Mehta'],
  },
]

export const ALL_ENGINEERS = ASSIGNMENT_GROUPS.flatMap((g) =>
  g.members.map((name) => ({ name, group: g.name, tier: g.tier }))
)

// Production user directory: 2-role model (USER | ADMIN) + optional assignmentGroup
export const INITIAL_USERS = [
  {
    id: 'USR-01',
    name: 'Priya Verma',
    displayName: 'Priya Verma',
    initials: 'PV',
    email: 'priya@incidentiq.com',
    password: 'Priya@2026',
    role: 'USER',
    assignmentGroup: null,
    badgeLabel: 'Employee',
  },
  {
    id: 'USR-02',
    name: 'Amit',
    displayName: 'Amit',
    initials: 'AM',
    email: 'amit@incidentiq.com',
    password: 'Amit@2026',
    role: 'USER',
    assignmentGroup: 'Server Operations',
    badgeLabel: 'Server Operations',
  },
  {
    id: 'USR-03',
    name: 'R. Patel',
    displayName: 'R. Patel',
    initials: 'RP',
    email: 'rohan@incidentiq.com',
    password: 'Rohan@2026',
    role: 'USER',
    assignmentGroup: 'Database Support',
    badgeLabel: 'Database Support',
  },
  {
    id: 'USR-04',
    name: 'Neha K.',
    displayName: 'Neha K.',
    initials: 'NK',
    email: 'neha@incidentiq.com',
    password: 'Neha@2026',
    role: 'USER',
    assignmentGroup: 'Application Support',
    badgeLabel: 'Application Support',
  },
  {
    id: 'USR-05',
    name: 'A. Sharma',
    displayName: 'A. Sharma',
    initials: 'AS',
    email: 'ananya@incidentiq.com',
    password: 'Ananya@2026',
    role: 'USER',
    assignmentGroup: 'L3 Infrastructure SME',
    badgeLabel: 'L3 Infrastructure SME',
  },
  {
    id: 'USR-06',
    name: 'Siddharth Kumar',
    displayName: 'S. Kumar',
    initials: 'SK',
    email: 'admin@incidentiq.com',
    password: 'Admin@2026',
    role: 'ADMIN',
    assignmentGroup: null,
    badgeLabel: 'Administrator',
  },
]

export const SERVICES_CATALOG = [
  { name: 'Infrastructure Server', status: 'Degraded', uptime: '98.90%', defaultGroup: 'Server Operations' },
  { name: 'Payment Service', status: 'Operational', uptime: '99.98%', defaultGroup: 'Application Support' },
  { name: 'API Gateway', status: 'Degraded', uptime: '98.42%', defaultGroup: 'Application Support' },
  { name: 'Customer DB', status: 'Operational', uptime: '99.99%', defaultGroup: 'Database Support' },
  { name: 'Notification Service', status: 'Operational', uptime: '99.95%', defaultGroup: 'Application Support' },
  { name: 'Redis Cache', status: 'Operational', uptime: '99.97%', defaultGroup: 'Database Support' },
  { name: 'Auth Service', status: 'Operational', uptime: '99.96%', defaultGroup: 'Application Support' },
  { name: 'Storage Service', status: 'Operational', uptime: '99.92%', defaultGroup: 'Server Operations' },
  { name: 'Worker Service', status: 'Operational', uptime: '99.90%', defaultGroup: 'Server Operations' },
]

export const KNOWLEDGE_BASE_RECOMMENDATIONS = [
  {
    id: 'KB-401',
    matchKeywords: ['server', 'cpu', 'memory', 'disk', 'storage', 'worker', 'nginx', 'restart'],
    title: 'High CPU / Hung Process on Production App Server',
    pastIncident: 'INC-0984',
    recommendation: 'Inspect top processes via `top`/`htop`, drain active load-balancer connections, restart stalled systemd unit, and verify `/var/log/syslog` for OOM events.',
    confidence: '94%',
  },
  {
    id: 'KB-402',
    matchKeywords: ['database', 'db', 'connection', 'pool', 'mysql', 'redis', 'cache'],
    title: 'Database Connection Pool Saturation Recovery',
    pastIncident: 'INC-0991',
    recommendation: 'Check `SHOW PROCESSLIST`, clear idle sleeping connections exceeding `wait_timeout`, and validate pool max limits.',
    confidence: '91%',
  },
  {
    id: 'KB-403',
    matchKeywords: ['payment', 'gateway', '502', 'timeout', 'api', 'latency', 'email'],
    title: 'Upstream Payment / API Gateway 502 Timeout Mitigation',
    pastIncident: 'INC-1012',
    recommendation: 'Verify upstream TLS handshake latency, adjust circuit-breaker retry backoff, and inspect gateway error spikes.',
    confidence: '89%',
  },
]

export function canAccessPage(user, pageName) {
  if (!user) return false
  if (user.role === 'ADMIN') return true
  if (user.assignmentGroup) {
    return ['Overview', 'Incidents', 'Engineer Dashboard', 'AI Log Analyzer', 'AI Alert Correlation'].includes(pageName)
  }
  return ['Overview', 'Incidents'].includes(pageName)
}

export function validateGroupAssignee(assignmentGroup, assignedTo) {
  const group = ASSIGNMENT_GROUPS.find((g) => g.name === assignmentGroup)
  if (!group) {
    return { valid: false, error: `Unknown Assignment Group "${assignmentGroup}".` }
  }
  if (!assignedTo) {
    return { valid: false, error: `Assigned To is required for "${assignmentGroup}".` }
  }
  if (!group.members.includes(assignedTo)) {
    return {
      valid: false,
      error: `Validation Error: "${assignedTo}" is not a member of "${assignmentGroup}". Allowed engineers: ${group.members.join(', ')}.`,
    }
  }
  return { valid: true }
}

export function routeIncidentContextAware({ title = '', description = '', service = '' }) {
  const text = `${title} ${description} ${service}`.toLowerCase()

  for (const group of ASSIGNMENT_GROUPS) {
    if (group.name === 'L3 Infrastructure SME') continue
    if (group.keywords.some((kw) => text.includes(kw))) {
      return {
        assignmentGroup: group.name,
        assignee: group.members[0],
        routingReason: `Context-aware match on "${service || 'description'}" -> ${group.name} (${group.members[0]}).`,
      }
    }
  }

  const svc = SERVICES_CATALOG.find((s) => s.name === service)
  const fallbackGroupName = svc?.defaultGroup || 'Application Support'
  const fallbackGroup = ASSIGNMENT_GROUPS.find((g) => g.name === fallbackGroupName) || ASSIGNMENT_GROUPS[1]

  return {
    assignmentGroup: fallbackGroup.name,
    assignee: fallbackGroup.members[0],
    routingReason: `Default service routing for ${service || 'incident'} -> ${fallbackGroup.name} (${fallbackGroup.members[0]}).`,
  }
}

export const INITIAL_INCIDENTS = [
  {
    id: 'INC-1001',
    title: 'Production web server CPU spike & service unresponsive',
    description: 'ERP portal timing out on prod-srv-04. Monitoring indicates CPU utilization at 97%.',
    service: 'Infrastructure Server',
    priority: 'High',
    status: 'Assigned',
    assignmentGroup: 'Server Operations',
    assignee: 'Amit',
    reportedBy: 'Priya Verma',
    created: '4 min ago',
    slaMinutesLeft: 42,
    slaRisk: 'Warning',
    investigationNotes: [],
    resolutionNotes: '',
    timeline: [
      { time: '16:14', actor: 'Priya Verma', action: 'Raised INC-1001 via Incident Portal' },
      { time: '16:14', actor: 'Routing Engine', action: 'Auto-routed to Server Operations -> Assigned to Amit' },
    ],
  },
  {
    id: 'INC-1048',
    title: 'Payment gateway timeout',
    description: 'Upstream payment requests timing out after 5000ms during checkout.',
    service: 'Payment Service',
    priority: 'Critical',
    status: 'In Progress',
    assignmentGroup: 'Application Support',
    assignee: 'Neha K.',
    reportedBy: 'Monitoring Alert',
    created: '8 min ago',
    slaMinutesLeft: 18,
    slaRisk: 'At Risk',
    investigationNotes: [
      { time: '16:08', author: 'Neha K.', text: 'Accepted ticket. Checking upstream gateway 502 error logs.' },
    ],
    resolutionNotes: '',
    timeline: [
      { time: '16:05', actor: 'System', action: 'Raised INC-1048 -> Routed to Application Support (Neha K.)' },
      { time: '16:07', actor: 'Neha K.', action: 'Accepted work (Status -> In Progress)' },
    ],
  },
  {
    id: 'INC-1047',
    title: 'Database connection pool exhausted',
    description: 'Customer DB reaching max active connections during peak batch load.',
    service: 'Customer DB',
    priority: 'High',
    status: 'In Progress',
    assignmentGroup: 'Database Support',
    assignee: 'R. Patel',
    reportedBy: 'Monitoring Alert',
    created: '22 min ago',
    slaMinutesLeft: 95,
    slaRisk: 'Healthy',
    investigationNotes: [
      { time: '15:58', author: 'R. Patel', text: 'Inspecting long-running queries in MySQL processlist.' },
    ],
    resolutionNotes: '',
    timeline: [
      { time: '15:52', actor: 'System', action: 'Routed to Database Support -> Assigned to R. Patel' },
      { time: '15:55', actor: 'R. Patel', action: 'Started work (Status -> In Progress)' },
    ],
  },
  {
    id: 'INC-1046',
    title: 'API latency above threshold',
    description: 'P95 API Gateway response latency spiked above 1200ms.',
    service: 'API Gateway',
    priority: 'High',
    status: 'Assigned',
    assignmentGroup: 'Application Support',
    assignee: 'Neha K.',
    reportedBy: 'Monitoring Alert',
    created: '35 min ago',
    slaMinutesLeft: 28,
    slaRisk: 'At Risk',
    investigationNotes: [],
    resolutionNotes: '',
    timeline: [
      { time: '15:40', actor: 'System', action: 'Routed to Application Support -> Assigned to Neha K.' },
    ],
  },
  {
    id: 'INC-1045',
    title: 'Email delivery delayed',
    description: 'Notification queue processing slower than normal.',
    service: 'Notification Service',
    priority: 'Medium',
    status: 'Resolved',
    assignmentGroup: 'Application Support',
    assignee: 'M. Singh',
    reportedBy: 'Priya Verma',
    created: '1 hr ago',
    slaMinutesLeft: 180,
    slaRisk: 'Healthy',
    investigationNotes: [
      { time: '15:18', author: 'M. Singh', text: 'Found stalled SMTP relay worker.' },
    ],
    resolutionNotes: 'Restarted SMTP relay worker and flushed backlog queue. Delivery latency back to normal.',
    timeline: [
      { time: '15:10', actor: 'Priya Verma', action: 'Raised INC-1045' },
      { time: '15:15', actor: 'M. Singh', action: 'Started work -> In Progress' },
      { time: '15:30', actor: 'M. Singh', action: 'Entered resolution notes -> Resolved (awaiting confirmation)' },
    ],
  },
  {
    id: 'INC-1044',
    title: 'Cache miss rate elevated',
    description: 'Redis cache eviction rate increased after config update.',
    service: 'Redis Cache',
    priority: 'Low',
    status: 'Closed',
    assignmentGroup: 'Database Support',
    assignee: 'P. Verma',
    reportedBy: 'Monitoring Alert',
    created: '2 hrs ago',
    slaMinutesLeft: 0,
    slaRisk: 'Healthy',
    investigationNotes: [
      { time: '14:25', author: 'P. Verma', text: 'Increased maxmemory allocation and verified hit ratio.' },
    ],
    resolutionNotes: 'Adjusted Redis maxmemory policy to allkeys-lru; hit ratio stabilized at 98.6%.',
    timeline: [
      { time: '14:15', actor: 'System', action: 'Routed to Database Support (P. Verma)' },
      { time: '14:40', actor: 'P. Verma', action: 'Resolved incident' },
      { time: '14:55', actor: 'Authorized Process', action: 'Confirmed resolution -> Closed' },
    ],
  },
  {
    id: 'INC-1042',
    title: 'Disk storage nearing capacity on worker node',
    description: 'Node-02 `/var/log` partition reached 91% usage.',
    service: 'Storage Service',
    priority: 'Medium',
    status: 'Assigned',
    assignmentGroup: 'Server Operations',
    assignee: 'Amit',
    reportedBy: 'Monitoring Alert',
    created: '4 hrs ago',
    slaMinutesLeft: 55,
    slaRisk: 'Warning',
    investigationNotes: [],
    resolutionNotes: '',
    timeline: [
      { time: '12:20', actor: 'System', action: 'Routed to Server Operations -> Assigned to Amit' },
    ],
  },
]
