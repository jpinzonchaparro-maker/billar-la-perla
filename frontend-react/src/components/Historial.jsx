
function Historial({ registros = [] }) {
  const dinero = (valor) =>
    Number(valor || 0).toLocaleString("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    });

  const formatoTiempo = (minutos) => {
    const total = Number(minutos || 0);
    const horas = Math.floor(total / 60);
    const minutosRestantes = total % 60;

    if (horas > 0) {
      return `${horas}h ${minutosRestantes}m`;
    }

    return `${minutosRestantes} min`;
  };

  const registrosOrdenados = [...registros];

  const totalRecaudado = registros.reduce(
    (total, registro) => total + Number(registro.total || 0),
    0
  );

  return (
    <div className="historial-contenido">
      {registros.length === 0 ? (
        <p className="historial-vacio">
          No hay registros en el historial.
        </p>
      ) : (
        <div className="tabla-contenedor">
          <table className="tabla-historial">
            <thead>
              <tr>
                <th>ID</th>
                <th>Fecha</th>
                <th>Mesa</th>
                <th>Cliente</th>
                <th>Tiempo</th>
                <th className="txt-right">Total</th>
              </tr>
            </thead>

            <tbody>
              {registrosOrdenados.map((registro, index) => (
                <tr key={registro.id || index}>
                  <td>{registro.id ?? "-"}</td>
                  <td>{registro.fecha ?? "-"}</td>
                  <td className="txt-center">
                    Mesa {registro.numeroMesa ?? registro.mesa ?? "-"}
                  </td>
                  <td>{registro.nombreCliente ?? registro.cliente ?? "-"}</td>
                  <td>{formatoTiempo(registro.minutos)}</td>
                  <td className="txt-right">
                    {dinero(registro.total)}
                  </td>
                </tr>
              ))}
            </tbody>

            <tfoot>
              <tr className="fila-gran-total">
                <td colSpan="5" className="txt-right">
                  TOTAL RECAUDADO
                </td>
                <td className="txt-right">
                  {dinero(totalRecaudado)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}

export default Historial;
