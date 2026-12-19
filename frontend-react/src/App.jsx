
import { useEffect, useState } from "react";

import "./billar.css";

import Header from "./components/Header";
import Resumen from "./components/Resumen";
import MesaCard from "./components/MesaCard";
import Modal from "./components/Modal";
import Factura from "./components/Factura";
import Historial from "./components/Historial";

import Store from "./store";

function App() {
  const [cargando, setCargando] = useState(true);
  const [mesas, setMesas] = useState([]);
  const [hora, setHora] = useState("");
  const [fecha, setFecha] = useState("");

  // Modal de asignación
  const [modalAsignacion, setModalAsignacion] = useState(false);
  const [mesaSeleccionada, setMesaSeleccionada] = useState(null);
  const [nombreCliente, setNombreCliente] = useState("");

  // Modal de consumos
  const [modalConsumo, setModalConsumo] = useState(false);
  const [productoSeleccionado, setProductoSeleccionado] = useState("");
  const [cantidad, setCantidad] = useState(1);

  // Modal de detalles
  const [modalDetalles, setModalDetalles] = useState(false);
  const [eliminandoId, setEliminandoId] = useState(null);

  // Modal de confirmación para finalizar mesa
  const [modalConfirmarFinalizar, setModalConfirmarFinalizar] = useState(false);
  const [mesaPorFinalizar, setMesaPorFinalizar] = useState(null);

  // Factura
  const [facturaActual, setFacturaActual] = useState(null);
  const [modalFactura, setModalFactura] = useState(false);

  // Historial
  const [modalHistorial, setModalHistorial] = useState(false);

  // Estados generales
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let intervalo;

    async function iniciar() {
      try {
        const respuesta = await fetch("/api/sesion", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store"
        });

        if (!respuesta.ok) {
          throw new Error("No se pudo verificar la sesión.");
        }

        const datos = await respuesta.json();

        if (!datos.autenticado) {
          window.location.replace("/login");
          return;
        }

        await Store.init();

        actualizarMesas();
        actualizarReloj();

        intervalo = setInterval(() => {
          actualizarReloj();
          actualizarMesas();
        }, 1000);

        setCargando(false);

      } catch (error) {
        console.error("Error al iniciar la aplicación:", error);
        window.location.replace("/login");
      }
    }

    iniciar();

    return () => {
      if (intervalo) clearInterval(intervalo);
    };
  }, []);

  // Actualizar mesas
  function actualizarMesas() {
    setMesas([...Store.mesas]);
  }

  // Actualizar reloj
  function actualizarReloj() {
    const ahora = new Date();

    setHora(
      ahora.toLocaleTimeString("es-CO", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      })
    );

    setFecha(
      ahora.toLocaleDateString("es-CO", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
      })
    );
  }

  // Formato de dinero
  function dinero(valor) {
    return Number(valor || 0).toLocaleString("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    });
  }

  // Abrir asignación
  function abrirAsignacion(numero) {
    setMesaSeleccionada(numero);
    setNombreCliente("");
    setError("");
    setModalAsignacion(true);
  }

  // Cerrar asignación
  function cerrarAsignacion() {
    if (guardando) return;

    setModalAsignacion(false);
    setMesaSeleccionada(null);
    setNombreCliente("");
    setError("");
  }

  // Confirmar asignación
  async function confirmarAsignacion(e) {
    e.preventDefault();

    const cliente = nombreCliente.trim();

    if (!cliente) {
      setError("Debes ingresar el nombre del cliente.");
      return;
    }

    try {
      setGuardando(true);
      setError("");

      const resultado = await Store.asignarMesa(
        mesaSeleccionada,
        cliente
      );

      if (!resultado) {
        throw new Error("No fue posible asignar la mesa.");
      }

      actualizarMesas();

      setModalAsignacion(false);
      setMesaSeleccionada(null);
      setNombreCliente("");

    } catch (error) {
      console.error("Error al asignar la mesa:", error);
      setError(error.message || "No se pudo asignar la mesa.");
    } finally {
      setGuardando(false);
    }
  }

  // Abrir consumos
  function abrirConsumo(numero) {
    setMesaSeleccionada(numero);
    setProductoSeleccionado("");
    setCantidad(1);
    setError("");
    setModalConsumo(true);
  }

  // Cerrar consumos
  function cerrarConsumo() {
    if (guardando) return;

    setModalConsumo(false);
    setMesaSeleccionada(null);
    setProductoSeleccionado("");
    setCantidad(1);
    setError("");
  }

  // Agregar consumo a MySQL
  async function confirmarConsumo(e) {
    e.preventDefault();

    const producto = Store.productos.find(
      p => p.id === Number(productoSeleccionado)
    );

    if (!producto) {
      setError("Selecciona un producto.");
      return;
    }

    const cantidadNumerica = Number(cantidad);

    if (
      !Number.isInteger(cantidadNumerica) ||
      cantidadNumerica < 1
    ) {
      setError("La cantidad debe ser un número entero mayor que cero.");
      return;
    }

    try {
      setGuardando(true);
      setError("");

      const resultado = await Store.agregarConsumo(
        mesaSeleccionada,
        producto,
        cantidadNumerica
      );

      if (!resultado) {
        throw new Error("No fue posible registrar el consumo.");
      }

      await Store.cargarMesas();
      actualizarMesas();

      setModalConsumo(false);
      setMesaSeleccionada(null);
      setProductoSeleccionado("");
      setCantidad(1);

    } catch (error) {
      console.error("Error al agregar consumo:", error);
      setError(error.message || "No se pudo agregar el consumo.");
    } finally {
      setGuardando(false);
    }
  }

  // Abrir detalles de una mesa
  async function abrirDetalles(numero) {
    try {
      setError("");
      await Store.cargarMesas();
      actualizarMesas();

      setMesaSeleccionada(numero);
      setModalDetalles(true);

    } catch (error) {
      console.error("Error al cargar detalles:", error);
      setError("No fue posible cargar los detalles de la mesa.");
    }
  }

  // Cerrar detalles
  function cerrarDetalles() {
    if (guardando) return;

    setModalDetalles(false);
    setMesaSeleccionada(null);
    setError("");
  }

  // Eliminar consumo
  async function eliminarConsumo(idDetalle) {
    if (!window.confirm("¿Deseas eliminar este consumo?")) {
      return;
    }

    try {
      setEliminandoId(idDetalle);
      setError("");

      const resultado = await Store.eliminarConsumo(
        mesaSeleccionada,
        idDetalle
      );

      if (!resultado) {
        throw new Error("No fue posible eliminar este consumo.");
      }

      await Store.cargarMesas();
      actualizarMesas();

    } catch (error) {
      console.error("Error al eliminar consumo:", error);
      setError(error.message || "No se pudo eliminar el consumo.");
    } finally {
      setEliminandoId(null);
    }
  }

  // Abrir confirmación para finalizar mesa
  function finalizarMesa(numero) {
    const mesa = Store.mesas.find(
      m => m.numero === Number(numero)
    );

    if (!mesa || !mesa.idSesion) {
      alert("No se encontró una partida activa en esta mesa.");
      return;
    }

    setMesaPorFinalizar(mesa);
    setError("");
    setModalConfirmarFinalizar(true);
  }

  // Cancelar finalización
  function cancelarFinalizacion() {
    if (guardando) return;

    setModalConfirmarFinalizar(false);
    setMesaPorFinalizar(null);
    setError("");
  }

  // Confirmar finalización y generar factura
  async function confirmarFinalizacion() {
    if (!mesaPorFinalizar || guardando) return;

    const numero = mesaPorFinalizar.numero;

    try {
      setGuardando(true);
      setError("");

      const factura = await Store.finalizarMesa(numero);

      actualizarMesas();

      setMesaSeleccionada(null);
      setMesaPorFinalizar(null);
      setModalConfirmarFinalizar(false);

      setFacturaActual(factura);
      setModalFactura(true);

    } catch (error) {
      console.error("Error al finalizar la mesa:", error);
      setError(error.message || "No fue posible finalizar la mesa.");
    } finally {
      setGuardando(false);
    }
  }

  // Cerrar factura
  function cerrarFactura() {
    setModalFactura(false);
    setFacturaActual(null);
  }

  // Cerrar sesión
  async function cerrarSesion() {
    try {
      await fetch("/api/sesion", {
        method: "DELETE",
        credentials: "same-origin"
      });
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    }

    window.location.replace("/login");
  }

  // Consultar y mostrar el historial
  async function mostrarHistorial() {
    try {
      setError("");
      await Store.cargarHistorial();
      setModalHistorial(true);
    } catch (error) {
      console.error("Error al cargar el historial:", error);
      alert(error.message || "No fue posible cargar el historial.");
    }
  }

  // Cerrar historial
  function cerrarHistorial() {
    setModalHistorial(false);
  }

  if (cargando) {
    return (
      <div className="cargando">
        Cargando Billar La Perla...
      </div>
    );
  }

  const ocupadas = mesas.filter(
    mesa => mesa.estado === "ocupada"
  ).length;

  const libres = mesas.length - ocupadas;

  const productoActual = Store.productos.find(
    p => p.id === Number(productoSeleccionado)
  );

  const subtotalConsumo = productoActual
    ? Number(productoActual.precio) * Number(cantidad)
    : 0;

  const mesaDetalle = mesas.find(
    mesa => mesa.numero === Number(mesaSeleccionada)
  );

  const tiempoDetalle = mesaDetalle
    ? Store.tiempoMesa(mesaDetalle.numero)
    : null;

  const totalConsumos = mesaDetalle
    ? mesaDetalle.consumos.reduce(
        (total, consumo) => total + Number(consumo.subtotal || 0),
        0
      )
    : 0;

  return (
    <main id="pantalla-principal">

      <Header
        hora={hora}
        fecha={fecha}
        onHistorial={mostrarHistorial}
        onCerrarSesion={cerrarSesion}
      />

      <Resumen
        ocupadas={ocupadas}
        libres={libres}
      />

      <section id="grid-mesas">
        {mesas.map(mesa => (
          <MesaCard
            key={mesa.numero}
            mesa={mesa}
            tiempo={Store.tiempoMesa(mesa.numero)}
            onAsignar={abrirAsignacion}
            onConsumo={abrirConsumo}
            onEstado={abrirDetalles}
            onCerrar={finalizarMesa}
          />
        ))}
      </section>

      {/* Modal de asignación */}
      {modalAsignacion && (
        <Modal
          titulo={`Asignar mesa ${mesaSeleccionada}`}
          onCerrar={cerrarAsignacion}
        >
          <form onSubmit={confirmarAsignacion}>
            <div className="form-group">
              <label htmlFor="nombre-cliente">
                Nombre del cliente
              </label>

              <input
                id="nombre-cliente"
                type="text"
                value={nombreCliente}
                onChange={e => setNombreCliente(e.target.value)}
                placeholder="Escribe el nombre del cliente"
                autoFocus
                disabled={guardando}
              />
            </div>

            {error && <p className="login-error">{error}</p>}

            <div className="modal-acciones">
              <button
                type="button"
                className="btn-secundario"
                onClick={cerrarAsignacion}
                disabled={guardando}
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="btn-primario"
                disabled={guardando}
              >
                {guardando ? "Guardando..." : "Asignar mesa"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Modal de confirmación para finalizar mesa */}
      {modalConfirmarFinalizar && mesaPorFinalizar && (
        <Modal
          titulo={`⚠️ Finalizar Mesa ${mesaPorFinalizar.numero}`}
          onCerrar={cancelarFinalizacion}
        >
          <p className="modal-sub">
            ¿Confirmas el cierre de la mesa de{" "}
            <strong>{mesaPorFinalizar.cliente}</strong>?
            <br />
            Se generará la factura automáticamente.
          </p>

          {error && (
            <p className="login-error">{error}</p>
          )}

          <div className="modal-acciones">
            <button
              type="button"
              className="btn-secundario"
              onClick={cancelarFinalizacion}
              disabled={guardando}
            >
              Cancelar
            </button>

            <button
              type="button"
              className="btn-danger"
              onClick={confirmarFinalizacion}
              disabled={guardando}
            >
              {guardando ? "Finalizando..." : "Sí, finalizar"}
            </button>
          </div>
        </Modal>
      )}

      {/* Modal de consumos */}
      {modalConsumo && (
        <Modal
          titulo={`🛒 Agregar Consumo — Mesa ${mesaSeleccionada}`}
          onCerrar={cerrarConsumo}
        >
          <form onSubmit={confirmarConsumo} className="form-consumo">

            <p className="modal-sub">
              Selecciona un producto
            </p>

            <div className="prod-grid">
              {Store.productos.map(producto => (
                <button
                  key={producto.id}
                  type="button"
                  className={`prod-item ${
                    Number(productoSeleccionado) === producto.id
                      ? "prod-selected"
                      : ""
                  }`}
                  onClick={() => {
                    setProductoSeleccionado(String(producto.id));
                    setCantidad(1);
                    setError("");
                  }}
                  disabled={guardando}
                  aria-pressed={
                    Number(productoSeleccionado) === producto.id
                  }
                >
                  <span className="prod-emoji">
                    {producto.emoji}
                  </span>

                  <span className="prod-nombre">
                    {producto.nombre}
                  </span>

                  <span className="prod-precio">
                    {dinero(producto.precio)}
                  </span>
                </button>
              ))}
            </div>

            {productoActual && (
              <div className="cantidad-row">

                <span className="producto-seleccionado-nombre">
                  {productoActual.emoji} {productoActual.nombre} × {cantidad} ={" "}
                  {dinero(subtotalConsumo)}
                </span>

                <div className="cantidad-ctrl">

                  <button
                    type="button"
                    onClick={() =>
                      setCantidad(prev =>
                        Math.max(1, Number(prev || 1) - 1)
                      )
                    }
                    disabled={guardando || Number(cantidad) <= 1}
                  >
                    −
                  </button>

                  <span id="cantidad-val">
                    {cantidad}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      setCantidad(prev => Number(prev || 0) + 1)
                    }
                    disabled={guardando}
                  >
                    +
                  </button>

                </div>

              </div>
            )}

            {error && <p className="login-error">{error}</p>}

            <div className="modal-acciones">

              <button
                type="button"
                className="btn-secundario"
                onClick={cerrarConsumo}
                disabled={guardando}
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="btn-primario"
                disabled={guardando || !productoSeleccionado}
              >
                {guardando ? "Guardando..." : "Agregar"}
              </button>

            </div>

          </form>
        </Modal>
      )}

      {/* Modal de detalles */}
      {modalDetalles && mesaDetalle && (
        <Modal
          titulo={`📋 Estado — Mesa ${mesaDetalle.numero}`}
          onCerrar={cerrarDetalles}
          className="modal-estado"
        >
          <div className="mesa-detalles">

            <div className="estado-info">

              <div className="estado-dato">
                <span>👤 Cliente</span>
                <strong>{mesaDetalle.cliente}</strong>
              </div>

              <div className="estado-dato">
                <span>⏱ Inicio</span>
                <strong>
                  {mesaDetalle.inicio
                    ? new Date(mesaDetalle.inicio).toLocaleTimeString("es-CO")
                    : "—"}
                </strong>
              </div>

              <div className="estado-dato">
                <span>🕐 Tiempo</span>
                <strong>
                  {tiempoDetalle?.formato || "—"}
                </strong>
              </div>

              <div className="estado-dato">
                <span>🎱 Costo tiempo</span>
                <strong>
                  {dinero(tiempoDetalle?.costo)}
                </strong>
              </div>

            </div>

            <h3 className="modal-sub" style={{ marginTop: "16px" }}>
              Consumos registrados
            </h3>

            <div className="tabla-wrap">
              <table className="tabla-consumos">

                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Cant.</th>
                    <th>P. Unit</th>
                    <th>Subtotal</th>
                    <th></th>
                  </tr>
                </thead>

                <tbody>
                  {mesaDetalle.consumos.length > 0 ? (
                    mesaDetalle.consumos.map(consumo => (
                      <tr key={consumo.idDetalle}>

                        <td>
                          {consumo.emoji} {consumo.nombre}
                        </td>

                        <td className="txt-center">
                          {consumo.cantidad}
                        </td>

                        <td className="txt-right">
                          {dinero(consumo.precio)}
                        </td>

                        <td className="txt-right">
                          {dinero(consumo.subtotal)}
                        </td>

                        <td>
                          <button
                            type="button"
                            className="btn-eliminar-consumo"
                            onClick={() =>
                              eliminarConsumo(consumo.idDetalle)
                            }
                            disabled={
                              eliminandoId === consumo.idDetalle
                            }
                          >
                            {eliminandoId === consumo.idDetalle
                              ? "..."
                              : "✕"}
                          </button>
                        </td>

                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="txt-center muted">
                        Sin consumos registrados
                      </td>
                    </tr>
                  )}
                </tbody>

                <tfoot>
                  <tr>
                    <td colSpan="3" className="txt-right">
                      <strong>Total consumos</strong>
                    </td>

                    <td className="txt-right">
                      <strong>{dinero(totalConsumos)}</strong>
                    </td>

                    <td></td>
                  </tr>

                  <tr className="fila-gran-total">
                    <td colSpan="3" className="txt-right">
                      TOTAL ESTIMADO
                    </td>

                    <td className="txt-right">
                      {dinero(
                        Number(tiempoDetalle?.costo || 0) +
                        totalConsumos
                      )}
                    </td>

                    <td></td>
                  </tr>
                </tfoot>

              </table>
            </div>

            {error && <p className="login-error">{error}</p>}

            <div className="modal-acciones">

              <button
                type="button"
                className="btn-secundario"
                onClick={cerrarDetalles}
              >
                Cerrar
              </button>

              <button
                type="button"
                className="btn-primario"
                onClick={() => {
                  const numero = mesaSeleccionada;
                  cerrarDetalles();
                  abrirConsumo(numero);
                }}
              >
                + Consumo
              </button>

              <button
                type="button"
                className="btn-danger"
                onClick={() => {
                  const numero = mesaSeleccionada;
                  cerrarDetalles();
                  finalizarMesa(numero);
                }}
              >
                Finalizar mesa
              </button>

            </div>

          </div>
        </Modal>
      )}

      {/* Modal de historial */}
      {modalHistorial && (
        <Modal
          titulo="Historial de partidas"
          onCerrar={cerrarHistorial}
        >
          <Historial registros={Store.historial} />
        </Modal>
      )}

      {/* Modal de factura */}
      {modalFactura && facturaActual && (
        <Modal
          titulo="Factura de servicio"
          onCerrar={cerrarFactura}
        >
          <Factura
            factura={facturaActual}
            onCerrar={cerrarFactura}
          />
        </Modal>
      )}

    </main>
  );
}

export default App;
