import { Link, NavLink } from 'react-router-dom'

const linkClass = ({ isActive }) =>
  `nav-link ${isActive ? 'nav-link--active' : ''}`

export default function Layout({ children }) {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="site-header__inner">
          <Link to="/" className="brand">
            <span className="brand__mark" aria-hidden />
            Biblioteca Viva
          </Link>
          <nav className="site-nav" aria-label="Principal">
            <NavLink to="/" className={linkClass} end>
              Inicio
            </NavLink>
            <NavLink to="/galeria" className={linkClass}>
              Galería
            </NavLink>
            <NavLink to="/subir" className={linkClass}>
              Subir contenido
            </NavLink>
            <NavLink to="/admin" className={linkClass}>
              Administración
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="site-main">{children}</main>
      <footer className="site-footer">
        <p>Biblioteca Viva — saberes locales · WebAR con model-viewer</p>
      </footer>
    </div>
  )
}
