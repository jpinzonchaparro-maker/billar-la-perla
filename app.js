// =============================================================================
// app.js — Punto de entrada de la aplicación
// =============================================================================
// Inicializa el sistema cuando carga la página y maneja la autenticación
// del cajero/dueño antes de mostrar el panel principal.
// =============================================================================

/**
 * Se ejecuta automáticamente cuando el DOM está listo.
 * Inicializa el Store (carga datos de localStorage) y prepara el login.
 */
document.addEventListener("DOMContentLoaded", function () {

  // 1. Inicializar la base de datos en memoria
  Store.init();

  // 2. Enfocar el campo de usuario automáticamente
  document.getElementById("input-usuario").focus();

  // 3. Permitir hacer login presionando Enter
  document.getElementById("input-password").addEventListener("keydown", function (e) {
    if (e.key === "Enter") login();
  });
  document.getElementById("input-usuario").addEventListener("keydown", function (e) {
    if (e.key === "Enter") document.getElementById("input-password").focus();
  });
});

// =============================================================================
// Autenticación
// =============================================================================

/**
 * Valida las credenciales del cajero contra las definidas en config.js.
 * Si son correctas, muestra el panel principal.
 * Si son incorrectas, muestra un mensaje de error con animación de sacudida.
 */
function login() {
  var usuario  = document.getElementById("input-usuario").value.trim();
  var password = document.getElementById("input-password").value;
  var errorEl  = document.getElementById("login-error");

  // Validar que los campos no estén vacíos
  if (!usuario || !password) {
    mostrarErrorLogin("⚠ Completa ambos campos.");
    return;
  }

  // Comparar con las credenciales de config.js
  if (usuario === CONFIG.USUARIO && password === CONFIG.PASSWORD) {
    // ✅ Credenciales correctas
    errorEl.textContent = "";
    UI.mostrarPanel();
  } else {
    // ❌ Credenciales incorrectas
    mostrarErrorLogin("❌ Usuario o contraseña incorrectos.");
    document.getElementById("input-password").value = "";
    document.getElementById("input-password").focus();
  }
}

/**
 * Muestra el mensaje de error en el formulario de login con animación.
 * @param {string} mensaje - Texto a mostrar
 */
function mostrarErrorLogin(mensaje) {
  var errorEl = document.getElementById("login-error");
  errorEl.textContent = mensaje;

  // Animación de sacudida en el formulario
  var form = document.getElementById("login-form");
  form.classList.remove("shake");
  void form.offsetWidth; // forzar reflow
  form.classList.add("shake");
}

// =============================================================================
// Acciones del menú principal (llamadas desde botones del HTML)
// =============================================================================

/** Abre el modal de historial */
function verHistorial() {
  UI.abrirHistorial();
}

/** Cierra la sesión del cajero y vuelve al login */
function cerrarSesion() {
  UI.cerrarSesion();
}

/** Cierra el modal overlay al hacer clic fuera del contenido */
document.addEventListener("click", function (e) {
  if (e.target.id === "modal-overlay") {
    UI.cerrarModal();
  }
});