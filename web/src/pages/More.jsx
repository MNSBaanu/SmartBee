import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import '../App.css'

// The API stores statuses in lowercase; the UI shows them capitalised.
const STATUSES = [
  { value: 'present', label: 'Present', icon: 'check_circle' },
  { value: 'absent', label: 'Absent', icon: 'cancel' },
  { value: 'late', label: 'Late', icon: 'schedule' }
]

const statusInfo = (value) =>
  STATUSES.find(status => status.value === value) ||
  { value, label: value.charAt(0).toUpperCase() + value.slice(1), icon: 'help' }

const todayString = () => {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

function More() {
  const [records, setRecords] = useState([])
  const [modules, setModules] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    moduleId: '',
    date: todayString(),
    status: 'present'
  })

  useEffect(() => {
    Promise.all([api.get('/modules'), api.get('/attendance')])
      .then(([moduleList, attendance]) => {
        setModules(moduleList)
        setRecords(attendance)
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const moduleCode = (moduleId) =>
    modules.find(module => module.id === moduleId)?.code || 'Unknown module'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      // The API updates the existing record when the module and date already have one.
      const saved = await api.post('/attendance', { ...formData, moduleId: Number(formData.moduleId) })
      setRecords(current =>
        current.some(record => record.id === saved.id)
          ? current.map(record => (record.id === saved.id ? saved : record))
          : [...current, saved]
      )
      setFormData({ ...formData, moduleId: '' })
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this attendance record?')) return
    setError('')
    try {
      await api.del(`/attendance/${id}`)
      setRecords(current => current.filter(record => record.id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  const total = records.length
  const presentCount = records.filter(record => record.status === 'present').length
  const overallRate = total ? Math.round((presentCount / total) * 100) : 0

  const byModule = [...new Set(records.map(record => record.moduleId))].map(moduleId => {
    const moduleRecords = records.filter(record => record.moduleId === moduleId)
    const present = moduleRecords.filter(record => record.status === 'present').length
    return {
      moduleId,
      module: moduleCode(moduleId),
      total: moduleRecords.length,
      present,
      rate: Math.round((present / moduleRecords.length) * 100)
    }
  })

  const sortedRecords = [...records].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
  const hasModules = modules.length > 0

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>More</h2>
          <p className="muted">Attendance tracking and app information</p>
        </div>
      </div>

      <section className="section">
        <div className="section-head">
          <div className="section-icon">
            <span className="material-symbols-outlined icon-fill">fact_check</span>
          </div>
          <div>
            <h3>Attendance</h3>
            <p className="muted">Mark your classes and keep an eye on your attendance rate</p>
          </div>
        </div>

        {error && <p className="auth-error" role="alert">{error}</p>}

        {!loading && !hasModules && !error && (
          <div className="empty-state card">
            <div className="empty-icon">
              <span className="material-symbols-outlined">menu_book</span>
            </div>
            <h3>Add a module first</h3>
            <p className="muted">Attendance is tracked per module.</p>
            <Link to="/modules" className="btn btn-primary">
              <span className="material-symbols-outlined">add</span>
              Go to Modules
            </Link>
          </div>
        )}

        {hasModules && (
        <form className="page-form card attendance-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="module">Module</label>
              <select
                id="module"
                value={formData.moduleId}
                onChange={(e) => setFormData({ ...formData, moduleId: e.target.value })}
                required
              >
                <option value="" disabled>Choose a module</option>
                {modules.map(module => (
                  <option key={module.id} value={module.id}>{module.code} · {module.name}</option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="date">Date</label>
              <input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                {STATUSES.map(status => <option key={status.value} value={status.value}>{status.label}</option>)}
              </select>
            </div>
            <div className="form-field form-field-submit">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <span className="material-symbols-outlined">add_task</span>
                {saving ? 'Saving…' : 'Record'}
              </button>
            </div>
          </div>
        </form>
        )}

        {total > 0 ? (
          <>
            <div className="stat-row">
              <article className="stat-tile card tone-bee">
                <span className="stat-icon material-symbols-outlined icon-fill">percent</span>
                <p className="eyebrow">Overall Rate</p>
                <h3>{overallRate}%</h3>
                <div className="progress">
                  <div className="progress-fill" style={{ width: `${overallRate}%` }} />
                </div>
              </article>
              <article className="stat-tile card tone-info">
                <span className="stat-icon material-symbols-outlined icon-fill">event_available</span>
                <p className="eyebrow">Classes Marked</p>
                <h3>{total}</h3>
                <p className="muted small">Across {byModule.length} module{byModule.length === 1 ? '' : 's'}</p>
              </article>
              <article className="stat-tile card tone-success">
                <span className="stat-icon material-symbols-outlined icon-fill">how_to_reg</span>
                <p className="eyebrow">Attended</p>
                <h3>{presentCount}</h3>
                <p className="muted small">Keep showing up</p>
              </article>
            </div>

            <div className="card-grid">
              {byModule.map((stat, index) => (
                <article key={stat.moduleId} className={`card entity-card accent-${index % 4}`}>
                  <div className="entity-head">
                    <div className="entity-badge">{stat.module.slice(0, 2).toUpperCase()}</div>
                    <div className="entity-title">
                      <span className="pill pill-soft">{stat.module}</span>
                      <h3>{stat.rate}% attended</h3>
                    </div>
                  </div>
                  <div className="progress">
                    <div
                      className={`progress-fill ${stat.rate < 75 ? 'progress-low' : ''}`}
                      style={{ width: `${stat.rate}%` }}
                    />
                  </div>
                  <div className="detail-list">
                    <div className="detail-item">
                      <span className="detail-label">
                        <span className="material-symbols-outlined">how_to_reg</span>
                        Present
                      </span>
                      <span>{stat.present} of {stat.total}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="card record-list">
              <div className="card-head">
                <div>
                  <p className="eyebrow">History</p>
                  <h3>Recent Records</h3>
                </div>
              </div>
              <ul>
                {sortedRecords.map(record => (
                  <li key={record.id}>
                    <span className={`status-icon status-${record.status}`}>
                      <span className="material-symbols-outlined icon-fill">
                        {statusInfo(record.status).icon}
                      </span>
                    </span>
                    <div className="record-body">
                      <p className="record-module">{moduleCode(record.moduleId)}</p>
                      <p className="muted small">{record.date}</p>
                    </div>
                    <span className={`pill pill-${record.status}`}>
                      {statusInfo(record.status).label}
                    </span>
                    <button
                      type="button"
                      className="icon-btn icon-btn-danger"
                      onClick={() => handleDelete(record.id)}
                      aria-label={`Delete record: ${moduleCode(record.moduleId)}, ${record.date}`}
                    >
                      <span className="material-symbols-outlined">delete</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </>
        ) : hasModules && (
          <div className="empty-state card">
            <div className="empty-icon">
              <span className="material-symbols-outlined">fact_check</span>
            </div>
            <h3>No attendance recorded</h3>
            <p className="muted">Mark a class above to start seeing your stats.</p>
          </div>
        )}
      </section>
    </div>
  )
}

export default More
