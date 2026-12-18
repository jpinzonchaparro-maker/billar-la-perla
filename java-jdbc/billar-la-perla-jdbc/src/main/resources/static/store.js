
const Store = {

  mesas: [],
  historial: [],
  productos: [],

  API: "http://localhost:8080/api",

  // Inicializar información desde MySQL
  async init() {
    await this.cargarProductos();
    await this.cargarMesas();
    await this.cargarHistorial();
  },

  // Consultar mesas
  async cargarMesas() {
    const respuesta = await fetch(`${this.API}/mesas`);

    if (!respuesta.ok) {
      throw new Error("No fue posible consultar las mesas.");
    }

    const datos = await respuesta.json();

    this.mesas = datos.map(m => ({
      numero: Number(m.numero),
      estado: m.estado.toLowerCase(),
      idSesion: m.idSesion,
      cliente: m.cliente,
      inicio: m.inicio,
      tarifaHora: Number(m.tarifaHora ?? m.precioHora),
      consumos: []
    }));

    await Promise.all(
      this.mesas
        .filter(m => m.estado === "ocupada")
        .map(m => this.cargarConsumos(m.numero))
    );
  },

  // Consultar catálogo de productos
  async cargarProductos() {
    const respuesta = await fetch(`${this.API}/productos`);

    if (!respuesta.ok) {
      throw new Error("No fue posible consultar los productos.");
    }

    this.productos = await respuesta.json();

    this.productos = this.productos.map(p => {
      const configurado = CONFIG.PRODUCTOS.find(
        c => c.nombre === p.nombre
      );

      return {
        id: Number(p.id),
        nombre: p.nombre,
        precio: Number(p.precio),
        emoji: configurado ? configurado.emoji : "🛒"
      };
    });
  },

  // Consultar historial
  async cargarHistorial() {
    const respuesta = await fetch(`${this.API}/historial`);

    if (!respuesta.ok) {
      throw new Error("No fue posible consultar el historial.");
    }

    this.historial = await respuesta.json();
  },

  // Consultar consumos de una sesión
  async cargarConsumos(numero) {
    const mesa = this.mesas.find(
      m => m.numero === Number(numero)
    );

    if (!mesa || !mesa.idSesion) return;

    const respuesta = await fetch(
      `${this.API}/consumos/${mesa.idSesion}`
    );

    if (!respuesta.ok) {
      throw new Error("No fue posible consultar los consumos.");
    }

    const datos = await respuesta.json();

    if (!datos.exito) {
      throw new Error("No fue posible cargar los consumos.");
    }

    mesa.consumos = datos.consumos.map(c => {
      const producto = this.productos.find(
        p => p.nombre === c.nombre
      );

      return {
        idDetalle: c.idDetalle,
        nombre: c.nombre,
        emoji: producto ? producto.emoji : "🛒",
        precio: Number(c.precio),
        cantidad: Number(c.cantidad),
        subtotal: Number(c.subtotal)
      };
    });
  },

  // Asignar mesa
  async asignarMesa(numero, cliente) {
    const respuesta = await fetch(
      `${this.API}/sesiones/iniciar`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          numeroMesa: Number(numero),
          nombreCliente: cliente.trim()
        })
      }
    );

    if (!respuesta.ok) {
      throw new Error("No fue posible asignar la mesa.");
    }

    const datos = await respuesta.json();

    if (!datos.exito) return false;

    await this.cargarMesas();

    return true;
  },

  // Agregar consumo
  async agregarConsumo(numero, producto, cantidad) {
    const mesa = this.mesas.find(
      m => m.numero === Number(numero)
    );

    if (!mesa || !mesa.idSesion) return false;

    const respuesta = await fetch(
      `${this.API}/consumos/${mesa.idSesion}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          [producto.id]: Number(cantidad)
        })
      }
    );

    if (!respuesta.ok) {
      throw new Error("No fue posible agregar el consumo.");
    }

    const datos = await respuesta.json();

    if (!datos.exito) return false;

    await this.cargarConsumos(numero);

    return true;
  },

  // Eliminar consumo individual
  async eliminarConsumo(numero, idDetalle) {
    const mesa = this.mesas.find(
      m => m.numero === Number(numero)
    );

    if (!mesa || !mesa.idSesion) return false;

    const respuesta = await fetch(
      `${this.API}/consumos/${mesa.idSesion}/${idDetalle}`,
      {
        method: "DELETE"
      }
    );

    if (!respuesta.ok) {
      throw new Error("No fue posible eliminar el consumo.");
    }

    const datos = await respuesta.json();

    if (!datos.exito) return false;

    await this.cargarConsumos(numero);

    return true;
  },

  // Finalizar mesa y generar factura
  async finalizarMesa(numero) {
    const mesa = this.mesas.find(
      m => m.numero === Number(numero)
    );

    if (!mesa || !mesa.idSesion) {
      throw new Error("No se encontró una partida activa.");
    }

    const respuesta = await fetch(
      `${this.API}/facturas/finalizar/${mesa.idSesion}`,
      {
        method: "POST"
      }
    );

    const factura = await respuesta.json();

    if (!respuesta.ok || !factura.exito) {
      throw new Error(
        factura.mensaje || "No fue posible finalizar la partida."
      );
    }

    factura.fecha = new Date(factura.fecha).toLocaleString("es-CO");
    factura.inicio = new Date(factura.inicio).toLocaleTimeString("es-CO");
    factura.fin = new Date(factura.fin).toLocaleTimeString("es-CO");

    factura.id = "FAC-" + factura.id;
    factura.tarifaHora = Number(factura.tarifaHora);
    factura.costoTiempo = Number(factura.costoTiempo);
    factura.costoConsumos = Number(factura.costoConsumos);
    factura.total = Number(factura.total);

    factura.consumos = factura.consumos.map(c => {
      const producto = this.productos.find(
        p => p.nombre === c.nombre
      );

      return {
        ...c,
        emoji: producto ? producto.emoji : "🛒",
        precio: Number(c.precio),
        subtotal: Number(c.subtotal)
      };
    });

    await this.cargarMesas();
    await this.cargarHistorial();

    return factura;
  },

  // Calcular tiempo transcurrido
  tiempoMesa(numero) {
    const mesa = this.mesas.find(
      m => m.numero === Number(numero)
    );

    if (!mesa || mesa.estado !== "ocupada") return null;

    const inicio = new Date(mesa.inicio).getTime();

    const totalSegundos = Math.max(
      0,
      Math.floor((Date.now() - inicio) / 1000)
    );

    const horas = Math.floor(totalSegundos / 3600);
    const minutos = Math.floor((totalSegundos % 3600) / 60);
    const segundos = totalSegundos % 60;

    const minutosCobro = Math.floor(totalSegundos / 60);

    const valorBruto =
      (minutosCobro * mesa.tarifaHora) / 60;

    const costo =
      Math.round(valorBruto / 100) * 100;

    return {
      totalSegundos,
      formato:
        horas + "h " +
        String(minutos).padStart(2, "0") + "m " +
        String(segundos).padStart(2, "0") + "s",
      costo
    };
  },

  // Horario de operación
  enHorario() {
    const hora = new Date().getHours();

    return hora >= CONFIG.HORA_APERTURA &&
           hora < CONFIG.HORA_CIERRE;
  },

  // Guardar ya no es necesario: MySQL conserva los datos
  guardar() {
  },

  // Reiniciar ya no debe borrar datos de la base de datos
  resetear() {
    console.warn(
      "Los datos ahora se administran desde MySQL."
    );
  }

};
