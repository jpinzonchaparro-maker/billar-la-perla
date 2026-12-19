
function MesaCard({
  mesa,
  tiempo,
  onAsignar,
  onConsumo,
  onEstado,
  onCerrar
}) {
  const ocupada = mesa.estado === "ocupada";

  const dinero = (valor) =>
    Number(valor || 0).toLocaleString("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    });

  // Calcular el total de los consumos registrados
  const totalConsumos = (mesa.consumos || []).reduce(
    (total, consumo) => total + Number(consumo.subtotal || 0),
    0
  );

  // Calcular el total general: tiempo + consumos
  const totalGeneral = Number(tiempo?.costo || 0) + totalConsumos;

  return (
    <article className={`mesa-card ${ocupada ? "ocupada" : "libre"}`}>

      <div className="mesa-header">
        <h3 className="mesa-num">Mesa {mesa.numero}</h3>

        <span className={`mesa-badge ${ocupada ? "badge-ocupada" : "badge-libre"}`}>
          {ocupada ? "● OCUPADA" : "○ LIBRE"}
        </span>
      </div>

      {ocupada ? (
        <>
          <div className="mesa-cliente">
            👤 {mesa.cliente || "Sin nombre"}
          </div>

          <div className="mesa-tiempo">
            <span className="tiempo-val">
              {tiempo?.formato || "00h 00m 00s"}
            </span>
            <span className="tiempo-label">tiempo jugado</span>
          </div>

          <div className="mesa-costos">

            <div className="costo-item">
              <span>🎱 Tiempo</span>
              <span>{dinero(tiempo?.costo)}</span>
            </div>

            <div className="costo-item">
              <span>🛒 Consumos ({(mesa.consumos || []).length} items)</span>
              <span>{dinero(totalConsumos)}</span>
            </div>

            <div className="costo-total">
              <span>TOTAL</span>
              <span>{dinero(totalGeneral)}</span>
            </div>

          </div>

          <div className="mesa-acciones">
            <button
              type="button"
              className="btn-consumo"
              onClick={() => onConsumo?.(mesa.numero)}
            >
              + Consumo
            </button>

            <button
              type="button"
              className="btn-estado"
              onClick={() => onEstado?.(mesa.numero)}
            >
              Ver estado
            </button>

            <button
              type="button"
              className="btn-cerrar"
              onClick={() => onCerrar?.(mesa.numero)}
            >
              Finalizar
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="mesa-libre-icon">🎱</div>

          <p className="mesa-libre-txt">
            Mesa disponible
          </p>

          <div className="mesa-acciones">
            <button
              type="button"
              className="btn-asignar"
              onClick={() => onAsignar?.(mesa.numero)}
            >
              Asignar mesa
            </button>
          </div>
        </>
      )}

    </article>
  );
}

export default MesaCard;
