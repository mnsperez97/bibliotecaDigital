import { Link } from 'react-router-dom'
import SearchBar from '../components/SearchBar'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Landing() {
  const [q, setQ] = useState('')
  const navigate = useNavigate()

  function handleSubmit(e) {
    e.preventDefault()
    const params = new URLSearchParams()
    if (q.trim()) params.set('q', q.trim())
    navigate(`/galeria?${params.toString()}`)
  }

  return (
    <div className="page landing">
      <section className="hero">
        <div className="hero__content">
          <h1>Saberes que viven en la comunidad</h1>
          <p className="lede">
            Explora relatos, oficios y prácticas locales. En cada ficha puedes ver fotos, escuchar
            audio y colocar modelos 3D en realidad aumentada con tu dispositivo.
          </p>
          <SearchBar value={q} onChange={setQ} onSubmit={handleSubmit} />
          <div className="hero__actions">
            <Link to="/galeria" className="btn btn--primary">
              Ver galería
            </Link>
            <Link to="/subir" className="btn btn--ghost">
              Aportar contenido
            </Link>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="mods">
        <h2 id="mods">Módulos principales</h2>
        <ul className="card-grid">
          <li className="card">
            <h3>Galería de saberes</h3>
            <p>Listado filtrable por categoría y búsqueda por texto.</p>
            <Link to="/galeria">Ir →</Link>
          </li>
          <li className="card">
            <h3>Visualizador</h3>
            <p>Detalle con multimedia y visor 3D con botón de RA.</p>
            <Link to="/galeria">Elegir un saber →</Link>
          </li>
          <li className="card">
            <h3>Panel admin</h3>
            <p>Métricas, CRUD y control de archivos (acceso restringido).</p>
            <Link to="/admin">Entrar →</Link>
          </li>
        </ul>
      </section>

      <section className="section section--muted" aria-labelledby="ra-tutorial">
        <h2 id="ra-tutorial">Tutorial rápido: Realidad aumentada</h2>
        <ol className="steps">
          <li>Abre un saber que tenga modelo <code>.glb</code> o <code>.usdz</code>.</li>
          <li>Toca el ícono de RA en el visor 3D (o “Ver en tu espacio”).</li>
          <li>Permite acceso a la cámara y mueve el modelo sobre una superficie plana.</li>
          <li>En iOS suele abrirse Quick Look; en Android, Scene Viewer o WebXR según el navegador.</li>
        </ol>
      </section>
    </div>
  )
}
