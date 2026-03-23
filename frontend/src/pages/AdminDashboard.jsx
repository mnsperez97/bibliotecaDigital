import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  fetchMetricas,
  fetchLogs,
  fetchSaberes,
  deleteSaber,
  createCategoria,
  logout,
} from '../services/api'

export default function AdminDashboard() {
  const [metricas, setMetricas] = useState(null)
  const [logs, setLogs] = useState([])
  const [saberes, setSaberes] = useState([])
  const [error, setError] = useState(null)
  const [catNombre, setCatNombre] = useState('')
  const [busy, setBusy] = useState(false)

  function load() {
    setError(null)
    Promise.all([fetchMetricas(), fetchLogs(30), fetchSaberes()])
      .then(([m, l, s]) => {
        setMetricas(m)
        setLogs(l)
        setSaberes(s)
      })
      .catch((e) => setError(e?.response?.data?.error ?? 'Sin permiso o error de red'))
  }

  useEffect(() => {
    load()
  }, [])

  async function handleDelete(id) {
    if (!window.confirm('¿Eliminar este saber?')) return
    setBusy(true)
    try {
      await deleteSaber(id)
      load()
    } catch (e) {
      setError(e?.response?.data?.error ?? 'Error al eliminar')
    } finally {
      setBusy(false)
    }
  }

  async function handleNuevaCategoria(e) {
    e.preventDefault()
    if (!catNombre.trim()) return
    setBusy(true)
    try {
      await createCategoria(catNombre.trim())
      setCatNombre('')
      load()
    } catch (err) {
      setError(err?.response?.data?.error ?? 'No se pudo crear la categoría')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page">
      <div className="page-head page-head--row">
        <div>
          <h1>Panel de administración</h1>
          <p className="muted">Métricas, listado de saberes y últimos eventos.</p>
        </div>
        <div className="actions">
          <Link to="/subir" className="btn btn--primary">
            Nuevo contenido
          </Link>
          <button type="button" className="btn btn--ghost" onClick={() => logout()}>
            Cerrar sesión
          </button>
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      {metricas && (
        <section className="metrics" aria-label="Métricas">
          <div className="metric">
            <span className="metric__value">{metricas.totalSaberes}</span>
            <span className="metric__label">Saberes</span>
          </div>
          <div className="metric">
            <span className="metric__value">{metricas.totalCategorias}</span>
            <span className="metric__label">Categorías</span>
          </div>
          <div className="metric">
            <span className="metric__value">{metricas.totalArchivos}</span>
            <span className="metric__label">Archivos</span>
          </div>
          <div className="metric">
            <span className="metric__value">{metricas.totalLogs}</span>
            <span className="metric__label">Registros de actividad</span>
          </div>
        </section>
      )}

      <section className="section">
        <h2>Nueva categoría</h2>
        <form className="inline-form" onSubmit={handleNuevaCategoria}>
          <input
            className="input"
            value={catNombre}
            onChange={(e) => setCatNombre(e.target.value)}
            placeholder="Nombre de categoría"
          />
          <button type="submit" className="btn btn--secondary" disabled={busy}>
            Crear
          </button>
        </form>
      </section>

      <section className="section">
        <h2>Saberes</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Título</th>
                <th>Categoría</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {saberes.map((s) => (
                <tr key={s.id}>
                  <td>
                    <Link to={`/saber/${s.id}`}>{s.titulo}</Link>
                  </td>
                  <td>{s.categoria?.nombre}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn--small btn--danger"
                      disabled={busy}
                      onClick={() => handleDelete(s.id)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section">
        <h2>Últimos logs</h2>
        <ul className="log-list">
          {logs.map((log) => (
            <li key={log.id}>
              <time dateTime={log.creadoEn}>{new Date(log.creadoEn).toLocaleString()}</time>
              <span className="log-accion">{log.accion}</span>
              <span className="muted">{log.usuario?.email ?? '—'}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
