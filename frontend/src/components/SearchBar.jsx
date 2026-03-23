export default function SearchBar({ value, onChange, onSubmit, placeholder = 'Buscar saberes…' }) {
  return (
    <form className="search-bar" onSubmit={onSubmit} role="search">
      <label htmlFor="q" className="sr-only">
        Búsqueda
      </label>
      <input
        id="q"
        type="search"
        className="input search-bar__input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
      />
      <button type="submit" className="btn btn--primary">
        Buscar
      </button>
    </form>
  )
}
