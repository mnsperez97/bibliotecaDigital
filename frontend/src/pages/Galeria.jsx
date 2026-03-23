import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import SearchBar from '../components/SearchBar'
import { fetchCategorias, fetchSaberes } from '../services/api'

export default function Galeria() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [categorias, setCategorias] = useState([])
  const [saberes, setSaberes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const q = searchParams.get('q') ?? ''
  const categoria = searchParams.get('categoria') ?? ''

  useEffect(() => {
    fetchCategorias()
      .then(setCategorias)
      .catch(() => setCategorias([]))
  }, [])

  useEffect(() => {
    setLoading(true)
    setError(null)
    const params = {}
    if (categoria) params.categoria = categoria
    if (q.trim()) params.q = q.trim()
    fetchSaberes(params)
      .then(setSaberes)
      .catch((e) => setError(e?.message ?? 'No se pudo cargar la galería'))
      .finally(() => setLoading(false))
  }, [categoria, q])

  function setFilterCat(slug) {
    const next = new URLSearchParams(searchParams)
    if (slug) next.set('categoria', slug)
    else next.delete('categoria')
    setSearchParams(next)
  }

  function onSearchSubmit(e) {
    e.preventDefault()
    const form = e.target
    const input = form.querySelector('input[type="search"]')
    const next = new URLSearchParams(searchParams)
    const v = input?.value?.trim()
    if (v) next.set('q', v)
    else next.delete('q')
    setSearchParams(next)
  }

  return (
    <div className="page">
      <header className="page-head">
        <h1>Galería de saberes</h1>
        <p className="muted">Filtra por categoría o busca por palabras.</p>
      </header>

      <div className="toolbar">
        <SearchBar
          value={q}
          onChange={(v) => {
            const next = new URLSearchParams(searchParams)
            if (v) next.set('q', v)
            else next.delete('q')
            setSearchParams(next)
          }}
          onSubmit={onSearchSubmit}
        />
      </div>

      <div className="filters" role="group" aria-label="Categorías">
        <button
          type="button"
          className={`chip ${!categoria ? 'chip--active' : ''}`}
          onClick={() => setFilterCat('')}
        >
          Todas
        </button>
        {categorias.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`chip ${categoria === c.slug ? 'chip--active' : ''}`}
            onClick={() => setFilterCat(c.slug)}
          >
            {c.nombre}
          </button>
        ))}
      </div>

      {loading && <p className="muted">Cargando…</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && (
        <ul className="saber-grid">
          {saberes.map((s) => (
            <li key={s.id}>
              <article className="saber-card">
                {s.previewUrl ? (
                  <img src={s.previewUrl} alt="" className="saber-card__img" />
                ) : (
                  <div className="saber-card__placeholder" aria-hidden />
                )}
                <div className="saber-card__body">
                  <span className="badge">{s.categoria?.nombre}</span>
                  <h2>
                    <Link to={`/saber/${s.id}`}>{s.titulo}</Link>
                  </h2>
                  {s.descripcion && (
                    <p className="saber-card__excerpt">{s.descripcion.slice(0, 140)}…</p>
                  )}
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}

      {!loading && !error && saberes.length === 0 && (
        <p className="muted">No hay resultados. Prueba otra búsqueda o categoría.</p>
      )}
    </div>
  )
}
