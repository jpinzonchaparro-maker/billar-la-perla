
function Header({ hora, fecha, onHistorial, onCerrarSesion }) {
  return (
    <header className="header">
      <div className="header-izq">
        <div className="header-logo">🎱</div>

        <div>
          <h1 className="header-titulo">BILLAR LA PERLA</h1>
          <p className="header-sub">Panel de administración</p>
        </div>
      </div>

      <div className="header-der">
        <div className="header-tiempo">
          <span>{hora}</span>
          <small>{fecha}</small>
        </div>

        <button
          className="btn-historial"
          onClick={onHistorial}
          type="button"
        >
          Historial
        </button>

        <button
          className="btn-logout"
          onClick={onCerrarSesion}
          type="button"
        >
          Salir
        </button>
      </div>
    </header>
  );
}

export default Header;
