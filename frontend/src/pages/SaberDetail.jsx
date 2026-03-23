import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ModelViewerBlock from '../components/ModelViewerBlock'
import { fetchSaber } from '../services/api'

function MediaBlock({ archivo }) {
  const { tipo, url, nombre } = archivo
  if (tipo === 'IMAGEN') {
    return <img src={url} alt={nombre ?? ''} className="media-img" />
  }
  if (tipo === 'AUDIO') {
    return (
      <figure className="media-audio">
        <audio controls src={url} preload="metadata">
          <a href={url}>Descargar audio</a>
        </audio>
      </figure>
    )
  }
  if (tipo === 'VIDEO') {
    return (
      <video className="media-video" controls src={url} playsInline>
        <a href={url}>Ver video</a>
      </video>
    )
  }
  return null
}

export default function SaberDetail() {
  const { id } = useParams()
  const [saber, setSaber] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchSaber(id)
      .then(setSaber)
      .catch(() => setError('No se encontró el saber.'))
  }, [id])

  if (error) {
    return (
      <div className="page">
        <p className="error">{error}</p>
        <Link to="/galeria">Volver a la galería</Link>
      </div>
    )
  }

  if (!saber) {
    return (
      <div className="page">
        <p className="muted">Cargando…</p>
      </div>
    )
  }

  const modelo = saber.archivos?.find((a) => a.tipo === 'MODELO_3D')
  const otros = saber.archivos?.filter((a) => a.tipo !== 'MODELO_3D') ?? []

  return (
    <div className="page saber-detail">
      <nav className="breadcrumb">
        <Link to="/galeria">Galería</Link>
        <span aria-hidden> / </span>
        <span>{saber.titulo}</span>
      </nav>

      <header className="page-head">
        <span className="badge">{saber.categoria?.nombre}</span>
        <h1>{saber.titulo}</h1>
        {saber.descripcion && <p className="lede">{saber.descripcion}</p>}
      </header>

      {modelo && (
        <section className="section" aria-labelledby="modelo-3d">
          <h2 id="modelo-3d">Modelo 3D y realidad aumentada</h2>
          <p className="muted">
            Usa el botón de RA en el visor para colocar el objeto en tu entorno (móvil
            compatible).
          </p>
          <ModelViewerBlock src={modelo.url} alt={saber.titulo} />
        </section>
      )}

      {otros.length > 0 && (
        <section className="section" aria-labelledby="multimedia">
          <h2 id="multimedia">Multimedia</h2>
          <div className="media-stack">
            {otros.map((a) => (
              <MediaBlock key={a.id} archivo={a} />
            ))}
          </div>
        </section>
      )}

      {!modelo && otros.length === 0 && (
        <p className="muted">Este saber aún no tiene archivos multimedia asociados.</p>
      )}
    </div>
  )
}
