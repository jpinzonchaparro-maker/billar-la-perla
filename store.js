// =============================================================================
// store.js — Capa de datos y persistencia
// =============================================================================
// Maneja todo el estado del programa (mesas, sesiones, historial) y lo
// guarda automáticamente en localStorage para que los datos no se pierdan
// al recargar la página.
// =============================================================================

const Store = {

  // ── Estado en memoria ─────────────────────────────────────────────────────

  // mesas: array de 6 objetos, uno por mesa
  mesas: [],

  // historial: array de todas las sesiones finalizadas
  historial: [],

  // ── Inicializar el store ──────────────────────────────────────────────────
  /**
   * Carga los datos guardados en localStorage.
   * Si no hay datos previos, crea las 6 mesas vacías.
   */
  init() {
    const guardado = localStorage.getItem("billar_mesas");
    const hist     = localStorage.getItem("billar_historial");

    if (guardado) {
      this.mesas = JSON.parse(guardado);
    } else {
      // Primera vez: crear las 6 mesas libres
      this.mesas = [];
      for (var i = 1; i <= CONFIG.TOTAL_MESAS; i++) {
        this.mesas.push(this.crearMesaVacia(i));
      }
    }

    this.historial = hist ? JSON.parse(hist) : [];
  },

  // ── Crear estructura de una mesa vacía ───────────────────────────────────
  /**
   * Devuelve el objeto base de una mesa libre, sin sesión activa.
   * @param {number} numero - Número de la mesa (1-6)
   */
  crearMesaVacia(numero) {
    return {
      numero   : numero,
      estado   : "libre",      // "libre" | "ocupada"
      cliente  : null,         // Nombre del cliente
      inicio   : null,         // Timestamp de inicio (milisegundos)
      consumos : [],           // Array de { nombre, precio, cantidad, subtotal }
    };
  },

  // ── Guardar en localStorage ───────────────────────────────────────────────
  /**
   * Persiste el estado actual en localStorage.
   * Se llama automáticamente después de cada modificación.
   */
  guardar() {
    localStorage.setItem("billar_mesas",     JSON.stringify(this.mesas));
    localStorage.setItem("billar_historial", JSON.stringify(this.historial));
  },

  // ── Asignar mesa a un cliente ─────────────────────────────────────────────
  /**
   * Marca una mesa como ocupada y registra la hora de inicio.
   * @param {number} numero   - Número de mesa
   * @param {string} cliente  - Nombre del cliente
   * @returns {boolean} true si se asignó, false si ya estaba ocupada
   */
  asignarMesa(numero, cliente) {
    const mesa = this.mesas[numero - 1];
    if (mesa.estado === "ocupada") return false;

    mesa.estado   = "ocupada";
    mesa.cliente  = cliente.trim();
    mesa.inicio   = Date.now();  // guardamos el timestamp exacto
    mesa.consumos = [];

    this.guardar();
    return true;
  },

  // ── Agregar consumo a una mesa ────────────────────────────────────────────
  /**
   * Busca si el producto ya está en la lista y suma la cantidad,
   * o lo agrega como nuevo item.
   * @param {number} numero   - Número de mesa
   * @param {object} producto - { nombre, precio, emoji }
   * @param {number} cantidad - Unidades a agregar
   */
  agregarConsumo(numero, producto, cantidad) {
    const mesa     = this.mesas[numero - 1];
    const existente = mesa.consumos.find(c => c.nombre === producto.nombre);

    if (existente) {
      // Ya existe: solo sumar cantidad y recalcular subtotal
      existente.cantidad += cantidad;
      existente.subtotal  = existente.precio * existente.cantidad;
    } else {
      // Nuevo producto en la mesa
      mesa.consumos.push({
        nombre   : producto.nombre,
        emoji    : producto.emoji,
        precio   : producto.precio,
        cantidad : cantidad,
        subtotal : producto.precio * cantidad,
      });
    }

    this.guardar();
  },

  // ── Eliminar un consumo de una mesa ──────────────────────────────────────
  /**
   * Elimina completamente un producto del listado de consumos de la mesa.
   * @param {number} numero   - Número de mesa
   * @param {string} nombre   - Nombre del producto a eliminar
   */
  eliminarConsumo(numero, nombre) {
    const mesa    = this.mesas[numero - 1];
    mesa.consumos = mesa.consumos.filter(c => c.nombre !== nombre);
    this.guardar();
  },

  // ── Finalizar mesa y generar factura ─────────────────────────────────────
  /**
   * Calcula el cobro total, guarda la sesión en el historial,
   * libera la mesa y devuelve el objeto de factura.
   * @param {number} numero - Número de mesa
   * @returns {object} factura con todos los detalles
   */
  finalizarMesa(numero) {
    const mesa   = this.mesas[numero - 1];
    const fin    = Date.now();
    const minutos = Math.ceil((fin - mesa.inicio) / 60000); // redondeado arriba
    const horas   = minutos / 60;

    // Costo por tiempo de juego
    const costoTiempo = Math.ceil(horas * CONFIG.PRECIO_X_HORA);

    // Costo de consumos
    const costoConsumos = mesa.consumos.reduce((acc, c) => acc + c.subtotal, 0);

    // Total
    const total = costoTiempo + costoConsumos;

    // Construir objeto de factura
    const factura = {
      id           : "FAC-" + Date.now(),
      fecha        : new Date().toLocaleString("es-CO"),
      mesa         : numero,
      cliente      : mesa.cliente,
      inicio       : new Date(mesa.inicio).toLocaleTimeString("es-CO"),
      fin          : new Date(fin).toLocaleTimeString("es-CO"),
      minutos      : minutos,
      costoTiempo  : costoTiempo,
      consumos     : [...mesa.consumos],
      costoConsumos: costoConsumos,
      total        : total,
    };

    // Guardar en historial
    this.historial.push(factura);

    // Liberar la mesa
    this.mesas[numero - 1] = this.crearMesaVacia(numero);

    this.guardar();
    return factura;
  },

  // ── Calcular tiempo transcurrido de una mesa ──────────────────────────────
  /**
   * Devuelve un objeto con minutos, horas formateadas y costo acumulado.
   * Se usa para mostrar el estado en tiempo real.
   * @param {number} numero - Número de mesa
   */
  tiempoMesa(numero) {
    const mesa    = this.mesas[numero - 1];
    if (mesa.estado !== "ocupada") return null;

    const totalSegundos = Math.floor((Date.now() - mesa.inicio) / 1000);
    const horas   = Math.floor(totalSegundos / 3600);
    const minutos = Math.floor((totalSegundos % 3600) / 60);
    const segundos = totalSegundos % 60;

    // Costo basado en segundos para mayor precisión
    const costo = Math.ceil((totalSegundos / 3600) * CONFIG.PRECIO_X_HORA);

    return {
      totalSegundos : totalSegundos,
      formato       : horas + "h " + String(minutos).padStart(2, "0") + "m " + String(segundos).padStart(2, "0") + "s",
      costo         : costo,
    };
  },

  // ── Verificar si estamos en horario de operación ──────────────────────────
  /**
   * Comprueba si la hora actual está dentro del horario permitido.
   * @returns {boolean}
   */
  enHorario() {
    // Con HORA_APERTURA=0 y HORA_CIERRE=24 siempre está abierto
    const hora = new Date().getHours();
    return hora >= CONFIG.HORA_APERTURA && hora <= CONFIG.HORA_CIERRE;
  },

  // ── Limpiar todos los datos (para pruebas) ────────────────────────────────
  resetear() {
    localStorage.removeItem("billar_mesas");
    localStorage.removeItem("billar_historial");
    this.init();
  },
};