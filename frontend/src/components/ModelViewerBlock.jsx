/**
 * Visor 3D + RA (WebXR / Scene Viewer / Quick Look) vía &lt;model-viewer&gt;
 */
export default function ModelViewerBlock({ src, alt = 'Modelo 3D' }) {
  if (!src) {
    return (
      <div className="model-placeholder">
        <p>No hay modelo 3D asociado.</p>
      </div>
    )
  }

  const mvProps = {
    src,
    alt,
    ar: true,
    'ar-modes': 'webxr scene-viewer quick-look',
    'camera-controls': true,
    'touch-action': 'pan-y',
    'shadow-intensity': '1',
    'environment-image': 'neutral',
    style: { width: '100%', height: 'min(70vh, 520px)', background: 'var(--surface-2)' },
  }

  return (
    <div className="model-wrap">
      {/* Web component Google model-viewer */}
      <model-viewer {...mvProps} />
    </div>
  )
}
