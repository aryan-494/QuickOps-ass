
import { useEffect, useMemo, useState } from 'react'
import './App.css'

type Agent = {
  id: string
  name: string
  skills: string[]
  capacity: number
}

type RequestItem = {
  id: string
  title: string
  priority: number
  skill: string
  effortPoints: number
  createdAt: string
  assignedAgentId: string | null
  unassignedReason: string | null
}

type AssignmentResult = {
  assignedCount: number
  unassignedCount: number
  unassignedIds: string[]
}

const emptyForm = {
  title: '',
  priority: '2',
  skill: 'api',
  effortPoints: '2',
}

function App() {
  const [agents, setAgents] = useState<Agent[]>([])
  const [requests, setRequests] = useState<RequestItem[]>([])
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [assignmentFilter, setAssignmentFilter] = useState('all')
  const [form, setForm] = useState(emptyForm)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [running, setRunning] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function api<T>(url: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`http://127.0.0.1:4000${url}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Something went wrong')
    }

    return data as T
  }

  async function loadData() {
    try {
      setError('')

      const [agentData, requestData] = await Promise.all([
        api<{ agents: Agent[] }>('/api/agents'),
        api<{ requests: RequestItem[] }>('/api/requests'),
      ])

      setAgents(agentData.agents)
      setRequests(requestData.requests)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const assignedCount = requests.filter(
    (item) => item.assignedAgentId !== null,
  ).length

  const unassignedCount = requests.length - assignedCount

  const filteredRequests = useMemo(() => {
    return requests.filter((item) => {
      const matchesPriority =
        priorityFilter === 'all' ||
        item.priority === Number(priorityFilter)

      const matchesAssignment =
        assignmentFilter === 'all' ||
        (assignmentFilter === 'assigned' && item.assignedAgentId !== null) ||
        (assignmentFilter === 'unassigned' && item.assignedAgentId === null)

      return matchesPriority && matchesAssignment
    })
  }, [requests, priorityFilter, assignmentFilter])

  const agentStats = agents.map((agent) => {
    const used = requests
      .filter((item) => item.assignedAgentId === agent.id)
      .reduce((total, item) => total + item.effortPoints, 0)

    return {
      ...agent,
      used,
      remaining: Math.max(0, agent.capacity - used),
    }
  })

  async function createRequest(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    try {
      setError('')
      await api('/api/requests', {
        method: 'POST',
        body: JSON.stringify({
          title: form.title,
          priority: Number(form.priority),
          skill: form.skill,
          effortPoints: Number(form.effortPoints),
        }),
      })

      setForm(emptyForm)
      setShowForm(false)
      setMessage('Request created successfully')
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create request')
    }
  }

  async function runAssignment() {
    try {
      setRunning(true)
      setError('')
      setMessage('')

      const result = await api<AssignmentResult>('/api/assignments/run', {
        method: 'POST',
      })

      await loadData()

      setMessage(
        `Assignment complete: ${result.assignedCount} assigned, ${result.unassignedCount} still unassigned.`,
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Assignment failed')
    } finally {
      setRunning(false)
    }
  }

  if (loading) {
    return <div className="loading-screen">Loading QuickOps...</div>
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">Q</div>
          <span>QuickOps</span>
        </div>

        <div className="sidebar-label">WORKSPACE</div>
        <div className="nav-item active">
          <span>▦</span> Overview
        </div>
        <div className="nav-item">
          <span>☷</span> Request Queue
        </div>
        <div className="nav-item">
          <span>♙</span> Agents
        </div>

        <div className="sidebar-bottom">
          <div className="status-dot" />
          System operational
        </div>
      </aside>

      <section className="main-content">
        <header className="topbar">
          <div>
            <div className="breadcrumb">Workspace / Overview</div>
            <h1>Operations Dashboard</h1>
            <p className="subtitle">
              Monitor requests and manage agent assignments.
            </p>
          </div>

          <div className="top-actions">
            <button className="button button-secondary" onClick={loadData}>
              ↻ Refresh
            </button>
            <button
              className="button button-primary"
              onClick={() => setShowForm(!showForm)}
            >
              + New request
            </button>
          </div>
        </header>

        {error && <div className="alert alert-error">{error}</div>}
        {message && <div className="alert alert-success">{message}</div>}

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-heading">Total requests</div>
            <div className="stat-value">{requests.length}</div>
            <div className="stat-foot">All incoming work</div>
          </div>

          <div className="stat-card">
            <div className="stat-heading">Assigned</div>
            <div className="stat-value green">{assignedCount}</div>
            <div className="stat-foot">Successfully allocated</div>
          </div>

          <div className="stat-card">
            <div className="stat-heading">Unassigned</div>
            <div className="stat-value orange">{unassignedCount}</div>
            <div className="stat-foot">Awaiting capacity or skills</div>
          </div>

          <div className="stat-card">
            <div className="stat-heading">Available capacity</div>
            <div className="stat-value">
              {agentStats.reduce((total, agent) => total + agent.remaining, 0)}
            </div>
            <div className="stat-foot">Effort points remaining</div>
          </div>
        </section>

        {showForm && (
          <section className="panel form-panel">
            <div className="panel-heading">
              <div>
                <h2>Create a request</h2>
                <p>Add a task to the assignment queue.</p>
              </div>
              <button
                className="close-button"
                onClick={() => setShowForm(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={createRequest} className="request-form">
              <label className="field field-wide">
                Request title
                <input
                  required
                  minLength={3}
                  maxLength={120}
                  placeholder="e.g. Fix payment API"
                  value={form.title}
                  onChange={(event) =>
                    setForm({ ...form, title: event.target.value })
                  }
                />
              </label>

              <label className="field">
                Priority
                <select
                  value={form.priority}
                  onChange={(event) =>
                    setForm({ ...form, priority: event.target.value })
                  }
                >
                  <option value="1">P1 - High</option>
                  <option value="2">P2 - Medium</option>
                  <option value="3">P3 - Low</option>
                </select>
              </label>

              <label className="field">
                Required skill
                <select
                  value={form.skill}
                  onChange={(event) =>
                    setForm({ ...form, skill: event.target.value })
                  }
                >
                  <option value="api">API</option>
                  <option value="ui">UI</option>
                  <option value="data">Data</option>
                  <option value="security">Security</option>
                </select>
              </label>

              <label className="field">
                Effort points
                <select
                  value={form.effortPoints}
                  onChange={(event) =>
                    setForm({ ...form, effortPoints: event.target.value })
                  }
                >
                  {[1, 2, 3, 4, 5].map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </label>

              <div className="form-actions">
                <button
                  type="button"
                  className="button button-secondary"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="button button-primary">
                  Create request
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Agent capacity</h2>
              <p>Current workload across your team.</p>
            </div>
            <span className="small-count">{agents.length} agents</span>
          </div>

          <div className="agent-grid">
            {agentStats.map((agent) => {
              const percentage = Math.min(
                100,
                (agent.used / agent.capacity) * 100,
              )

              return (
                <div className="agent-card" key={agent.id}>
                  <div className="agent-top">
                    <div className="avatar">{agent.name.charAt(0)}</div>
                    <div className="agent-info">
                      <strong>{agent.name}</strong>
                      <span>{agent.id}</span>
                    </div>
                    <span className="capacity-label">
                      {agent.remaining}/{agent.capacity} left
                    </span>
                  </div>

                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <div className="agent-bottom">
                    <span>Skills: {agent.skills.join(', ')}</span>
                    <span>{agent.used} used</span>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <section className="panel queue-panel">
          <div className="panel-heading queue-heading">
            <div>
              <h2>Request queue</h2>
              <p>Prioritized operational requests and their assignments.</p>
            </div>

            <button
              className="button button-primary"
              onClick={runAssignment}
              disabled={running}
            >
              {running ? 'Assigning...' : '▶ Run assignment'}
            </button>
          </div>

          <div className="filters">
            <label>
              Priority
              <select
                value={priorityFilter}
                onChange={(event) => setPriorityFilter(event.target.value)}
              >
                <option value="all">All priorities</option>
                <option value="1">P1 - High</option>
                <option value="2">P2 - Medium</option>
                <option value="3">P3 - Low</option>
              </select>
            </label>

            <label>
              Assignment
              <select
                value={assignmentFilter}
                onChange={(event) => setAssignmentFilter(event.target.value)}
              >
                <option value="all">All requests</option>
                <option value="assigned">Assigned</option>
                <option value="unassigned">Unassigned</option>
              </select>
            </label>

            <span className="results-count">
              {filteredRequests.length} results
            </span>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>REQUEST</th>
                  <th>PRIORITY</th>
                  <th>SKILL</th>
                  <th>EFFORT</th>
                  <th>ASSIGNED AGENT</th>
                  <th>STATUS / REASON</th>
                </tr>
              </thead>

              <tbody>
                {filteredRequests.map((item) => {
                  const agent = agents.find(
                    (person) => person.id === item.assignedAgentId,
                  )

                  return (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.title}</strong>
                        <span className="request-id">{item.id}</span>
                      </td>
                      <td>
                        <span className={`priority priority-${item.priority}`}>
                          P{item.priority}
                        </span>
                      </td>
                      <td>
                        <span className="skill-tag">{item.skill}</span>
                      </td>
                      <td>{item.effortPoints} pts</td>
                      <td>
                        {agent ? (
                          <span className="assigned-agent">
                            <span className="mini-avatar">
                              {agent.name.charAt(0)}
                            </span>
                            {agent.name}
                          </span>
                        ) : (
                          <span className="muted">Not assigned</span>
                        )}
                      </td>
                      <td>
                        {item.assignedAgentId ? (
                          <span className="status status-assigned">
                            Assigned
                          </span>
                        ) : (
                          <div>
                            <span className="status status-unassigned">
                              Unassigned
                            </span>
                            {item.unassignedReason && (
                              <span className="reason">
                                {item.unassignedReason.replaceAll('_', ' ')}
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })}

                {filteredRequests.length === 0 && (
                  <tr>
                    <td colSpan={6} className="empty-state">
                      No requests match these filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <footer className="footer">
          QuickOps · Operational request management
          <span>Backend connected · SQLite persistence</span>
        </footer>
      </section>
    </main>
  )
}

export default App
