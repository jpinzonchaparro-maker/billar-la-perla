function Modal({ titulo, onCerrar, children, className = "" }) {
  return (
    <div
      id="modal-overlay"
      className="modal-overlay"
      onClick={onCerrar}
    >
      <div
        className={`modal-caja ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-titulo-grupo">
            <span className="modal-indicador"></span>
            <h2 className="modal-titulo">{titulo}</h2>
          </div>

          <button
            type="button"
            className="modal-cerrar"
            onClick={onCerrar}
            aria-label="Cerrar ventana"
          >
            ×
          </button>
        </div>

        <div className="modal-separador"></div>

        <div className="modal-contenido">
          {children}
        </div>
      </div>
    </div>
  );
}

export default Modal;