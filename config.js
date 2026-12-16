// =============================================================================
// config.js — Configuración global del sistema de billar
// =============================================================================
// Todas las constantes del negocio están aquí. Si el dueño quiere cambiar
// el precio, el horario o las credenciales, solo toca este archivo.
// =============================================================================

const CONFIG = {

  // ── Negocio ───────────────────────────────────────────────────────────────
  NOMBRE_NEGOCIO : "BILLAR LA PERLA",
  NIT            : "123.00.000-0",
  DIRECCION      : "Cra 0 #00-00, Local 0",
  TELEFONO       : "321 123 1234",

  // ── Credenciales del cajero ───────────────────────────────────────────────
  USUARIO        : "admin",
  PASSWORD       : "billar123",

  // ── Mesas ─────────────────────────────────────────────────────────────────
  TOTAL_MESAS    : 6,
  PRECIO_X_HORA  : 8000,   // pesos colombianos por hora

  // ── Horario de operación — Abierto 24 horas ──────────────────────────────
  HORA_APERTURA  : 0,      // 12:00 AM (medianoche)
  HORA_CIERRE    : 24,     // Siempre abierto

  // ── Catálogo de productos disponibles ────────────────────────────────────
  PRODUCTOS: [
    { nombre: "Gaseosa",        precio: 3000, emoji: "🥤" },
    { nombre: "Cerveza",        precio: 5000, emoji: "🍺" },
    { nombre: "Agua",           precio: 2000, emoji: "💧" },
    { nombre: "Jugo natural",   precio: 4000, emoji: "🍊" },
    { nombre: "Café",           precio: 2500, emoji: "☕" },
    { nombre: "Empanada",       precio: 2000, emoji: "🥟" },
    { nombre: "Perro caliente", precio: 6000, emoji: "🌭" },
    { nombre: "Hamburguesa",    precio: 10000,emoji: "🍔" },
    { nombre: "Papas fritas",   precio: 5000, emoji: "🍟" },
    { nombre: "Maní",           precio: 2000, emoji: "🥜" },
  ],
};