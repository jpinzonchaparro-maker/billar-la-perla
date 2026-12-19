
import CONFIG from "../config";

function Factura({ factura, onCerrar }) {
  if (!factura) return null;

  const dinero = (valor) =>
    "$ " + Math.round(Number(valor) || 0).toLocaleString("es-CO");

  const minutos = Number(factura.minutos || 0);
  const horas = Math.floor(minutos / 60);
  const minutosRestantes = minutos % 60;

  const tarifaHora = Number(
    factura.tarifaHora ?? CONFIG.PRECIO_X_HORA ?? 8000
  );

  const consumos = factura.consumos || [];

  return (
    <div className="factura" id="factura-imprimible">

      {/* ENCABEZADO */}
      <div className="factura-header">
        <div className="factura-logo">🎱</div>

        <div className="factura-negocio">
          {CONFIG.NOMBRE_NEGOCIO}
        </div>

        <div className="factura-datos-neg">
          NIT: {CONFIG.NIT} | {CONFIG.DIRECCION}
          <br />
          {CONFIG.TELEFONO}
        </div>
      </div>

      <div className="factura-linea"></div>

      {/* INFORMACIÓN DE LA FACTURA */}
      <div className="factura-meta">

        <div>
          <span>Factura N°:</span>
          <strong>{factura.id || "-"}</strong>
        </div>

        <div>
          <span>Fecha:</span>
          <strong>{factura.fecha || "-"}</strong>
        </div>

        <div>
          <span>Mesa:</span>
          <strong>{factura.numeroMesa ?? factura.mesa ?? "-"}</strong>
        </div>

        <div>
          <span>Cliente:</span>
          <strong>{factura.nombreCliente ?? factura.cliente ?? "-"}</strong>
        </div>

        <div>
          <span>Entrada:</span>
          <strong>{factura.horaInicio ?? factura.inicio ?? "-"}</strong>
        </div>

        <div>
          <span>Salida:</span>
          <strong>{factura.horaFin ?? factura.fin ?? "-"}</strong>
        </div>

        <div>
          <span>Tiempo:</span>
          <strong>
            {factura.minutos != null
              ? `${horas}h ${String(minutosRestantes).padStart(2, "0")}m (${minutos} min)`
              : "-"}
          </strong>
        </div>

      </div>

      <div className="factura-linea"></div>

      {/* DETALLE DE COBROS */}
      <div className="factura-tabla-contenedor">
        <table className="tabla-factura">

          <thead>
            <tr>
              <th>Concepto</th>
              <th>Cant.</th>
              <th>V. Unit.</th>
              <th>Subtotal</th>
            </tr>
          </thead>

          <tbody>

            <tr className="fila-tiempo">
              <td>🎱 Tiempo de juego</td>
              <td className="txt-center">
                {factura.minutos != null ? `${minutos} min` : "-"}
              </td>
              <td className="txt-right">
                {dinero(tarifaHora)}/h
              </td>
              <td className="txt-right">
                {dinero(factura.costoTiempo)}
              </td>
            </tr>

            {consumos.length > 0 ? (
              consumos.map((item, index) => {
                const cantidad = Number(item.cantidad || 0);
                const subtotal = Number(item.subtotal ?? item.total ?? 0);

                const precioUnitario = Number(
                  item.precio ?? (cantidad > 0 ? subtotal / cantidad : 0)
                );

                return (
                  <tr key={item.idDetalle || item.id || index}>
                    <td>
                      {item.emoji ? `${item.emoji} ` : ""}
                      {item.nombre ?? item.producto ?? "-"}
                    </td>

                    <td className="txt-center">
                      {cantidad}
                    </td>

                    <td className="txt-right">
                      {dinero(precioUnitario)}
                    </td>

                    <td className="txt-right">
                      {dinero(subtotal)}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="4" className="txt-center muted">
                  Sin consumos
                </td>
              </tr>
            )}

          </tbody>

          <tfoot>

            <tr>
              <td colSpan="3" className="txt-right">
                Subtotal tiempo
              </td>

              <td className="txt-right">
                {dinero(factura.costoTiempo)}
              </td>
            </tr>

            <tr>
              <td colSpan="3" className="txt-right">
                Subtotal consumos
              </td>

              <td className="txt-right">
                {dinero(factura.costoConsumos)}
              </td>
            </tr>

            <tr className="fila-total-factura">
              <td colSpan="3">
                TOTAL A PAGAR
              </td>

              <td>
                {dinero(factura.total)}
              </td>
            </tr>

          </tfoot>

        </table>
      </div>

      <div className="factura-linea"></div>

      {/* PIE DE FACTURA */}
      <div className="factura-pie">
        ¡Gracias por su visita! 🎱
        <br />
        Vuelva pronto.
      </div>

      {/* BOTONES */}
      <div className="factura-acciones">

        <button type="button" onClick={() => window.print()}>
          🖨 Imprimir
        </button>

        <button type="button" onClick={onCerrar}>
          Cerrar
        </button>

      </div>

    </div>
  );
}

export default Factura;
