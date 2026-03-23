import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchCategorias, createSaber, uploadArchivo } from '../services/api'

const STEPS = ['Datos', 'Archivos', 'Resumen']

export default function ContentUpload() {
  const [step, setStep] = useState(0)
  const [categorias, setCategorias] = useState([])
  const [titulo, setTitulo] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [categoriaId, setCategoriaId] = useState('')
  const [previewUrl, setPreviewUrl] = useState('')
  const [files, setFiles] = useState([])
  const [saberId, setSaberId] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchCategorias()
      .then((c) => {
        setCategorias(c)
        if (c[0]) setCategoriaId(c[0].id)
      })
      .catch(() => setCategorias([]))
  }, [])

  async function handleDatos(e) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const created = await createSaber({
        titulo,
        descripcion: descripcion || undefined,
        categoriaId,
        previewUrl: previewUrl || undefined,
      })
      setSaberId(created.id)
      setStep(1)
    } catch (err) {
      setError(err?.response?.data?.error ?? 'Inicia sesión como admin o revisa los datos')
    } finally {
      setLoading(false)
    }
  }

  function onFileChange(e) {
    const list = Array.from(e.target.files ?? [])
    setFiles(list)
  }

  async function handleSubirArchivos(e) {
    e.preventDefault()
    if (!saberId || files.length === 0) {
      setError('Selecciona al menos un archivo válido.')
      return
    }
    setError(null)
    setLoading(true)
    try {
      for (const f of files) {
        const ext = f.name.toLowerCase().slice(f.name.lastIndexOf('.'))
        const ok = ['.glb', '.gltf', '.usdz', '.jpg', '.jpeg', '.png', '.webp', '.mp3', '.wav', '.mp4', '.webm'].includes(ext)
        if (!ok) {
          setError(`No permitido: ${f.name}`)
          setLoading(false)
          return
        }
        await uploadArchivo(saberId, f)
      }
      setStep(2)
    } catch (err) {
      setError(err?.response?.data?.error ?? 'Error al subir archivos')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <h1>Subida de contenido</h1>
      <p className="muted">Flujo en pasos: datos del saber → archivos (modelos .glb / .usdz y multimedia).</p>

      <ol className="steps-nav" aria-label="Pasos">
        {STEPS.map((label, i) => (
          <li key={label} className={i === step ? 'steps-nav__active' : ''}>
            {i + 1}. {label}
          </li>
        ))}
      </ol>

      {error && <p className="error">{error}</p>}

      {step === 0 && (
        <form className="stack-form" onSubmit={handleDatos}>
          <label className="label">
            Título
            <input className="input" value={titulo} onChange={(e) => setTitulo(e.target.value)} required minLength={2} />
          </label>
          <label className="label">
            Descripción
            <textarea
              className="input textarea"
              rows={4}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
            />
          </label>
          <label className="label">
            Categoría
            <select
              className="input"
              value={categoriaId}
              onChange={(e) => setCategoriaId(e.target.value)}
              required
            >
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </label>
          <label className="label">
            URL de imagen preview (opcional)
            <input
              className="input"
              type="url"
              value={previewUrl}
              onChange={(e) => setPreviewUrl(e.target.value)}
              placeholder="https://…"
            />
          </label>
          <p className="muted small">
            Crear saber requiere sesión de administrador. Si no has iniciado sesión, ve a{' '}
            <Link to="/admin/login">Acceso administración</Link>.
          </p>
          <button type="submit" className="btn btn--primary" disabled={loading}>
            {loading ? 'Guardando…' : 'Siguiente: archivos'}
          </button>
        </form>
      )}

      {step === 1 && (
        <form className="stack-form" onSubmit={handleSubirArchivos}>
          <label className="label">
            Archivos
            <input
              type="file"
              multiple
              onChange={onFileChange}
              accept=".glb,.gltf,.usdz,.jpg,.jpeg,.png,.webp,.mp3,.wav,.mp4,.webm"
            />
          </label>
          <p className="muted small">
            Modelos 3D: <code>.glb</code>, <code>.gltf</code>, <code>.usdz</code>. Imagen, audio y video según extensión.
          </p>
          <div className="actions">
            <button type="button" className="btn btn--ghost" onClick={() => setStep(0)}>
              Atrás
            </button>
            <button type="submit" className="btn btn--primary" disabled={loading || !files.length}>
              {loading ? 'Subiendo…' : 'Subir y finalizar'}
            </button>
          </div>
        </form>
      )}

      {step === 2 && (
        <div className="success-block">
          <h2>Contenido registrado</h2>
          <p>El saber y los archivos quedaron asociados. Puedes verlo en la galería.</p>
          <div className="actions">
            <Link to={`/saber/${saberId}`} className="btn btn--primary">
              Ver ficha
            </Link>
            <Link to="/galeria" className="btn btn--ghost">
              Ir a galería
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
