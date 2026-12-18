
const UI = {

  _intervalo: null,
  _intervaloMesas: null,

  // ── Mostrar panel principal ───────────────────────────────────────────────
  async mostrarPanel() {
    try {
      // Primero cargar productos, después mesas y consumos
      await Store.cargarProductos();
      await Store.cargarMesas();
      await Store.cargarHistorial();

      document.getElementById("pantalla-login").classList.add("hidden");
      document.getElementById("pantalla-principal").classList.remove("hidden");

      this.renderMesas();
      this.actualizarReloj();

      clearInterval(this._intervalo);
      clearInterval(this._intervaloMesas);

      this._intervalo = setInterval(() => {
        this.actualizarReloj();
      }, 1000);

      // Actualizar las mesas desde MySQL cada 30 segundos
      this._intervaloMesas = setInterval(async () => {
        try {
          await Store.cargarMesas();
          this.renderMesas();
        } catch (error) {
          console.error("Error actualizando mesas:", error);
        }
      }, 30000);

    } catch (error) {
      console.error(error);
      this.toast("❌ No se pudo cargar la información del sistema.", "error");
    }
  },

  // ── Actualizar reloj ─────────────────────────────────────────────────────
  actualizarReloj() {
    const ahora = new Date();

    const hora = ahora.toLocaleTimeString("es-CO", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });

    const fecha = ahora.toLocaleDateString("es-CO", {
      weekday: "long",
      day: "numeric",
      month: "long"
    });

    document.getElementById("reloj").textContent = hora;
    document.getElementById("fecha").textContent = fecha;

    const enHorario = Store.enHorario();
    const banner = document.getElementById("banner-horario");

    banner.className = enHorario ? "banner-ok" : "banner-cerrado";

    banner.textContent = enHorario
      ? "✅ Local abierto — Horario: 24 horas al día, 7 días a la semana"
      : "⛔ Fuera del horario de operación";
  },

  // ── Renderizar mesas ─────────────────────────────────────────────────────
  renderMesas() {
    const grid = document.getElementById("grid-mesas");
    grid.innerHTML = "";

    Store.mesas.forEach(mesa => {
      const tiempo = Store.tiempoMesa(mesa.numero);
      const ocupada = mesa.estado === "ocupada";

      const totalConsumos = mesa.consumos.reduce(
        (a, c) => a + Number(c.subtotal), 0
      );

      const card = document.createElement("div");

      card.className = "mesa-card " + (ocupada ? "ocupada" : "libre");

      card.innerHTML = `
        <div class="mesa-header">
          <div class="mesa-num">Mesa ${mesa.numero}</div>
          <div class="mesa-badge ${ocupada ? "badge-ocupada" : "badge-libre"}">
            ${ocupada ? "● OCUPADA" : "○ LIBRE"}
          </div>
        </div>

        ${ocupada ? `
          <div class="mesa-cliente">👤 ${mesa.cliente}</div>
          <div class="mesa-tiempo">
            <span class="tiempo-val">${tiempo ? tiempo.formato : "—"}</span>
            <span class="tiempo-label">tiempo jugado</span>
          </div>
          <div class="mesa-costos">
            <div class="costo-item">
              <span>🎱 Tiempo</span>
              <span>${formatPesos(tiempo ? tiempo.costo : 0)}</span>
            </div>
            <div class="costo-item">
              <span>🛒 Consumos (${mesa.consumos.length} items)</span>
              <span>${formatPesos(totalConsumos)}</span>
            </div>
            <div class="costo-total">
              <span>TOTAL</span>
              <span>${formatPesos((tiempo ? tiempo.costo : 0) + totalConsumos)}</span>
            </div>
          </div>
          <div class="mesa-acciones">
            <button class="btn-consumo" onclick="UI.abrirModalConsumo(${mesa.numero})">+ Consumo</button>
            <button class="btn-estado" onclick="UI.abrirModalEstado(${mesa.numero})">Ver estado</button>
            <button class="btn-cerrar" onclick="UI.confirmarCierre(${mesa.numero})">Finalizar</button>
          </div>
        ` : `
          <div class="mesa-libre-icon">🎱</div>
          <div class="mesa-libre-txt">Mesa disponible</div>
          <div class="mesa-acciones">
            <button class="btn-asignar" onclick="UI.abrirModalAsignar(${mesa.numero})">Asignar mesa</button>
          </div>
        `}
      `;

      grid.appendChild(card);
    });

    const ocupadas = Store.mesas.filter(
      m => m.estado === "ocupada"
    ).length;

    document.getElementById("resumen-ocupadas").textContent = ocupadas;
    document.getElementById("resumen-libres").textContent =
      CONFIG.TOTAL_MESAS - ocupadas;
  },

  // ── Asignar mesa ─────────────────────────────────────────────────────────
  abrirModalAsignar(numero) {
    if (!Store.enHorario()) {
      this.toast("⛔ No se puede asignar fuera del horario de operación.", "error");
      return;
    }

    this.abrirModal(`
      <h2 class="modal-titulo">🎱 Asignar Mesa ${numero}</h2>
      <p class="modal-sub">Ingresa el nombre del cliente</p>
      <input type="text" id="input-cliente" class="modal-input" placeholder="Nombre del cliente" maxlength="40" autofocus>
      <div class="modal-acciones">
        <button class="btn-secundario" onclick="UI.cerrarModal()">Cancelar</button>
        <button class="btn-primario" onclick="UI.confirmarAsignar(${numero})">Confirmar</button>
      </div>
    `);

    setTimeout(() => {
      document.getElementById("input-cliente").focus();
    }, 100);
  },

  async confirmarAsignar(numero) {
    const cliente = document.getElementById("input-cliente").value.trim();

    if (!cliente) {
      this.toast("⚠ Ingresa el nombre del cliente.", "warn");
      return;
    }

    try {
      const ok = await Store.asignarMesa(numero, cliente);

      if (ok) {
        this.cerrarModal();
        this.renderMesas();
        this.toast(`✅ Mesa ${numero} asignada a ${cliente}`, "ok");
      } else {
        this.toast("⚠ La mesa ya está ocupada.", "warn");
      }

    } catch (error) {
      console.error(error);
      this.toast("❌ No se pudo asignar la mesa.", "error");
    }
  },

  // ── Agregar consumo ──────────────────────────────────────────────────────
  abrirModalConsumo(numero) {
    const productos = Store.productos.map((p, i) => `
      <div class="prod-item" onclick="UI.seleccionarProducto(${i})">
        <span class="prod-emoji">${p.emoji}</span>
        <span class="prod-nombre">${p.nombre}</span>
        <span class="prod-precio">${formatPesos(p.precio)}</span>
      </div>
    `).join("");

    this.abrirModal(`
      <h2 class="modal-titulo">🛒 Agregar Consumo — Mesa ${numero}</h2>
      <p class="modal-sub">Selecciona un producto</p>
      <div class="prod-grid" id="prod-grid">${productos}</div>
      <div class="cantidad-row hidden" id="cantidad-row">
        <span id="prod-seleccionado-nombre">—</span>
        <div class="cantidad-ctrl">
          <button onclick="UI.cambiarCantidad(-1)">−</button>
          <span id="cantidad-val">1</span>
          <button onclick="UI.cambiarCantidad(1)">+</button>
        </div>
      </div>
      <div class="modal-acciones">
        <button class="btn-secundario" onclick="UI.cerrarModal()">Cancelar</button>
        <button class="btn-primario" id="btn-agregar-consumo" onclick="UI.confirmarConsumo(${numero})" disabled>Agregar</button>
      </div>
    `);

    this._productoSelIdx = null;
    this._cantidad = 1;
  },

  seleccionarProducto(idx) {
    this._productoSelIdx = idx;
    this._cantidad = 1;

    document.querySelectorAll(".prod-item").forEach((el, i) => {
      el.classList.toggle("prod-selected", i === idx);
    });

    const prod = Store.productos[idx];

    document.getElementById("prod-seleccionado-nombre").textContent =
      `${prod.emoji} ${prod.nombre} × 1 = ${formatPesos(prod.precio)}`;

    document.getElementById("cantidad-val").textContent = 1;
    document.getElementById("cantidad-row").classList.remove("hidden");
    document.getElementById("btn-agregar-consumo").disabled = false;
  },

  cambiarCantidad(delta) {
    this._cantidad = Math.max(1, (this._cantidad || 1) + delta);

    document.getElementById("cantidad-val").textContent = this._cantidad;

    const prod = Store.productos[this._productoSelIdx];

    document.getElementById("prod-seleccionado-nombre").textContent =
      `${prod.emoji} ${prod.nombre} × ${this._cantidad} = ${formatPesos(prod.precio * this._cantidad)}`;
  },

  async confirmarConsumo(numero) {
    if (this._productoSelIdx === null) return;

    const prod = Store.productos[this._productoSelIdx];
    const cantidad = this._cantidad || 1;

    try {
      const ok = await Store.agregarConsumo(numero, prod, cantidad);

      if (!ok) {
        this.toast("❌ No se pudo agregar el consumo.", "error");
        return;
      }

      this.cerrarModal();
      this.renderMesas();

      this.toast(
        `✅ ${prod.emoji} ${prod.nombre} ×${cantidad} agregado a Mesa ${numero}`,
        "ok"
      );

    } catch (error) {
      console.error(error);
      this.toast("❌ Error al registrar el consumo.", "error");
    }
  },

  // ── Ver estado de mesa ────────────────────────────────────────────────────
  abrirModalEstado(numero) {
    const mesa = Store.mesas[numero - 1];

    if (!mesa || mesa.estado !== "ocupada") return;

    const tiempo = Store.tiempoMesa(numero);

    const total = mesa.consumos.reduce(
      (a, c) => a + Number(c.subtotal), 0
    );

    const filaConsumos = mesa.consumos.length
      ? mesa.consumos.map(c => `
          <tr>
            <td>${c.emoji} ${c.nombre}</td>
            <td class="txt-center">${c.cantidad}</td>
            <td class="txt-right">${formatPesos(c.precio)}</td>
            <td class="txt-right">${formatPesos(c.subtotal)}</td>
            <td>
              <button class="btn-eliminar-consumo" onclick="UI.eliminarConsumo(${numero}, ${c.idDetalle})">✕</button>
            </td>
          </tr>
        `).join("")
      : `<tr><td colspan="5" class="txt-center muted">Sin consumos registrados</td></tr>`;

    this.abrirModal(`
      <h2 class="modal-titulo">📋 Estado — Mesa ${numero}</h2>
      <div class="estado-info">
        <div class="estado-dato"><span>👤 Cliente</span><strong>${mesa.cliente}</strong></div>
        <div class="estado-dato"><span>⏱ Inicio</span><strong>${new Date(mesa.inicio).toLocaleTimeString("es-CO")}</strong></div>
        <div class="estado-dato"><span>🕐 Tiempo</span><strong>${tiempo ? tiempo.formato : "—"}</strong></div>
        <div class="estado-dato"><span>🎱 Costo tiempo</span><strong>${formatPesos(tiempo ? tiempo.costo : 0)}</strong></div>
      </div>
      <h3 class="modal-sub" style="margin-top:16px">Consumos registrados</h3>
      <div class="tabla-wrap">
        <table class="tabla-consumos">
          <thead>
            <tr><th>Producto</th><th>Cant.</th><th>P. Unit</th><th>Subtotal</th><th></th></tr>
          </thead>
          <tbody>${filaConsumos}</tbody>
          <tfoot>
            <tr>
              <td colspan="3" class="txt-right"><strong>Total consumos</strong></td>
              <td class="txt-right"><strong>${formatPesos(total)}</strong></td>
              <td></td>
            </tr>
            <tr class="fila-gran-total">
              <td colspan="3" class="txt-right">TOTAL ESTIMADO</td>
              <td class="txt-right">${formatPesos((tiempo ? tiempo.costo : 0) + total)}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>
      <div class="modal-acciones">
        <button class="btn-secundario" onclick="UI.cerrarModal()">Cerrar</button>
        <button class="btn-primario" onclick="UI.cerrarModal(); UI.abrirModalConsumo(${numero})">+ Consumo</button>
        <button class="btn-danger" onclick="UI.cerrarModal(); UI.confirmarCierre(${numero})">Finalizar mesa</button>
      </div>
    `);
  },

  async eliminarConsumo(numero, idDetalle) {
    try {
      const ok = await Store.eliminarConsumo(numero, idDetalle);

      if (!ok) {
        this.toast("❌ No se pudo eliminar el consumo.", "error");
        return;
      }

      this.cerrarModal();
      this.renderMesas();
      this.toast(`🗑 Consumo eliminado de Mesa ${numero}`, "warn");

    } catch (error) {
      console.error(error);
      this.toast("❌ Error al eliminar el consumo.", "error");
    }
  },

  // ── Finalizar mesa ───────────────────────────────────────────────────────
  confirmarCierre(numero) {
    const mesa = Store.mesas[numero - 1];

    if (!mesa || mesa.estado !== "ocupada") return;

    this.abrirModal(`
      <h2 class="modal-titulo">⚠️ Finalizar Mesa ${numero}</h2>
      <p class="modal-sub">¿Confirmas el cierre de la mesa de <strong>${mesa.cliente}</strong>?<br>Se generará la factura automáticamente.</p>
      <div class="modal-acciones">
        <button class="btn-secundario" onclick="UI.cerrarModal()">Cancelar</button>
        <button class="btn-danger" onclick="UI.ejecutarCierre(${numero})">Sí, finalizar</button>
      </div>
    `);
  },

  async ejecutarCierre(numero) {
    try {
      const factura = await Store.finalizarMesa(numero);

      this.cerrarModal();
      this.renderMesas();
      this.mostrarFactura(factura);

      this.toast("✅ Partida finalizada correctamente.", "ok");

    } catch (error) {
      console.error(error);
      this.toast(error.message || "❌ No se pudo finalizar la mesa.", "error");
    }
  },

  // ── Mostrar factura ──────────────────────────────────────────────────────
  mostrarFactura(factura) {
    const filasConsumos = factura.consumos.length
      ? factura.consumos.map(c => `
          <tr>
            <td>${c.emoji} ${c.nombre}</td>
            <td class="txt-center">${c.cantidad}</td>
            <td class="txt-right">${formatPesos(c.precio)}</td>
            <td class="txt-right">${formatPesos(c.subtotal)}</td>
          </tr>
        `).join("")
      : `<tr><td colspan="4" class="txt-center muted">Sin consumos</td></tr>`;

    const horas = Math.floor(factura.minutos / 60);
    const mins = factura.minutos % 60;
    const tarifaHora = Number(factura.tarifaHora || CONFIG.PRECIO_X_HORA);

    const html = `
      <div class="factura" id="factura-imprimible">
        <div class="factura-header">
          <div class="factura-logo">🎱</div>
          <div class="factura-negocio">${CONFIG.NOMBRE_NEGOCIO}</div>
          <div class="factura-datos-neg">
            NIT: ${CONFIG.NIT} | ${CONFIG.DIRECCION}<br>${CONFIG.TELEFONO}
          </div>
        </div>
        <div class="factura-linea"></div>
        <div class="factura-meta">
          <div><span>Factura N°:</span> <strong>${factura.id}</strong></div>
          <div><span>Fecha:</span> <strong>${factura.fecha}</strong></div>
          <div><span>Mesa:</span> <strong>${factura.mesa}</strong></div>
          <div><span>Cliente:</span> <strong>${factura.cliente}</strong></div>
          <div><span>Entrada:</span> <strong>${factura.inicio}</strong></div>
          <div><span>Salida:</span> <strong>${factura.fin}</strong></div>
          <div><span>Tiempo:</span> <strong>${horas}h ${String(mins).padStart(2, "0")}m (${factura.minutos} min)</strong></div>
        </div>
        <div class="factura-linea"></div>
        <table class="tabla-factura">
          <thead>
            <tr><th>Concepto</th><th>Cant.</th><th>V. Unit.</th><th>Subtotal</th></tr>
          </thead>
          <tbody>
            <tr class="fila-tiempo">
              <td>🎱 Tiempo de juego</td>
              <td class="txt-center">${factura.minutos} min</td>
              <td class="txt-right">${formatPesos(tarifaHora)}/h</td>
              <td class="txt-right">${formatPesos(factura.costoTiempo)}</td>
            </tr>
            ${filasConsumos}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="3" class="txt-right">Subtotal tiempo</td>
              <td class="txt-right">${formatPesos(factura.costoTiempo)}</td>
            </tr>
            <tr>
              <td colspan="3" class="txt-right">Subtotal consumos</td>
              <td class="txt-right">${formatPesos(factura.costoConsumos)}</td>
            </tr>
            <tr class="fila-total-factura">
              <td colspan="3">TOTAL A PAGAR</td>
              <td>${formatPesos(factura.total)}</td>
            </tr>
          </tfoot>
        </table>
        <div class="factura-linea"></div>
        <div class="factura-pie">¡Gracias por su visita! 🎱<br>Vuelva pronto.</div>
      </div>
    `;

    this.abrirModal(`
      <h2 class="modal-titulo">🧾 Factura generada</h2>
      ${html}
      <div class="modal-acciones">
        <button class="btn-secundario" onclick="UI.cerrarModal()">Cerrar</button>
        <button class="btn-primario" onclick="window.print()">🖨 Imprimir</button>
      </div>
    `, "modal-grande");
  },

  // ── Historial ────────────────────────────────────────────────────────────
  async abrirHistorial() {
    try {
      await Store.cargarHistorial();

      const hist = Store.historial;

      const filas = hist.length
        ? [...hist].reverse().map(f => {
            const fecha = new Date(f.fecha);
            const fechaTexto = isNaN(fecha.getTime())
              ? f.fecha
              : fecha.toLocaleString("es-CO");

            return `
              <tr>
                <td>FAC-${f.id}</td>
                <td>${fechaTexto}</td>
                <td class="txt-center">Mesa ${f.mesa}</td>
                <td>${f.cliente}</td>
                <td class="txt-center">${f.minutos} min</td>
                <td class="txt-right">${formatPesos(f.total)}</td>
              </tr>
            `;
          }).join("")
        : `<tr><td colspan="6" class="txt-center muted">Sin historial aún</td></tr>`;

      const totalRecaudado = hist.reduce(
        (a, f) => a + Number(f.total), 0
      );

      this.abrirModal(`
        <h2 class="modal-titulo">📂 Historial de sesiones</h2>
        <div class="tabla-wrap">
          <table class="tabla-consumos">
            <thead>
              <tr><th>ID</th><th>Fecha</th><th>Mesa</th><th>Cliente</th><th>Tiempo</th><th>Total</th></tr>
            </thead>
            <tbody>${filas}</tbody>
            <tfoot>
              <tr class="fila-gran-total">
                <td colspan="5" class="txt-right">TOTAL RECAUDADO</td>
                <td class="txt-right">${formatPesos(totalRecaudado)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <div class="modal-acciones">
          <button class="btn-secundario" onclick="UI.cerrarModal()">Cerrar</button>
        </div>
      `, "modal-grande");

    } catch (error) {
      console.error(error);
      this.toast("❌ No se pudo cargar el historial.", "error");
    }
  },

  // ── Helpers de modales ───────────────────────────────────────────────────
  abrirModal(contenido, claseExtra = "") {
    const overlay = document.getElementById("modal-overlay");
    const caja = document.getElementById("modal-caja");

    caja.className = "modal-caja " + claseExtra;
    caja.innerHTML = contenido;
    overlay.classList.remove("hidden");

    const inp = caja.querySelector(".modal-input");

    if (inp) {
      inp.addEventListener("keydown", e => {
        if (e.key === "Enter") {
          const btnConfirmar = caja.querySelector(".btn-primario");
          if (btnConfirmar) btnConfirmar.click();
        }
      });
    }
  },

  cerrarModal() {
    document.getElementById("modal-overlay").classList.add("hidden");
  },

  // ── Toast ─────────────────────────────────────────────────────────────────
  toast(msg, tipo = "ok") {
    const contenedor = document.getElementById("toast-contenedor");
    const el = document.createElement("div");

    el.className = "toast toast-" + tipo;
    el.textContent = msg;

    contenedor.appendChild(el);

    setTimeout(() => {
      el.classList.add("toast-salir");
      setTimeout(() => el.remove(), 400);
    }, 3000);
  },

  // ── Cerrar sesión ────────────────────────────────────────────────────────
  cerrarSesion() {
    clearInterval(this._intervalo);
    clearInterval(this._intervaloMesas);

    document.getElementById("pantalla-principal").classList.add("hidden");
    document.getElementById("pantalla-login").classList.remove("hidden");

    document.getElementById("input-usuario").value = "";
    document.getElementById("input-password").value = "";
    document.getElementById("login-error").textContent = "";
  },
};

// ── Formato de pesos colombianos ────────────────────────────────────────────
function formatPesos(valor) {
  return "$ " + Math.round(Number(valor) || 0).toLocaleString("es-CO");
}
