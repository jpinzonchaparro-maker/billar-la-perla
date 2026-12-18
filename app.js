
document.addEventListener("DOMContentLoaded", function () {

  document.getElementById("input-usuario").focus();

  document.getElementById("input-password").addEventListener("keydown", function (e) {
    if (e.key === "Enter") login();
  });

  document.getElementById("input-usuario").addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      document.getElementById("input-password").focus();
    }
  });

});

// =============================================================================
// Autenticación conectada con Java y MySQL
// =============================================================================

async function login() {

  const usuario = document.getElementById("input-usuario").value.trim();
  const password = document.getElementById("input-password").value;
  const errorEl = document.getElementById("login-error");

  if (!usuario || !password) {
    mostrarErrorLogin("⚠ Completa ambos campos.");
    return;
  }

  const boton = document.querySelector("#login-form button");

  try {

    if (boton) boton.disabled = true;

    errorEl.textContent = "Verificando credenciales...";

    const respuesta = await fetch("http://localhost:8080/api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        usuario: usuario,
        contrasena: password
      })
    });

    const datos = await respuesta.json();

    if (datos.autenticado) {

      errorEl.textContent = "Cargando información del sistema...";

      await UI.mostrarPanel();

    } else {

      mostrarErrorLogin("❌ " + datos.mensaje);

      document.getElementById("input-password").value = "";
      document.getElementById("input-password").focus();

    }

  } catch (error) {

    mostrarErrorLogin("⚠ No se pudo conectar o cargar la información del sistema.");

    console.error("Error:", error);

  } finally {

    if (boton) boton.disabled = false;

  }
}

// =============================================================================
// Mostrar errores del inicio de sesión
// =============================================================================

function mostrarErrorLogin(mensaje) {

  const errorEl = document.getElementById("login-error");

  errorEl.textContent = mensaje;

  const form = document.getElementById("login-form");

  form.classList.remove("shake");
  void form.offsetWidth;
  form.classList.add("shake");

}

// =============================================================================
// Acciones del menú principal
// =============================================================================

function verHistorial() {
  UI.abrirHistorial();
}

function cerrarSesion() {
  UI.cerrarSesion();
}

// =============================================================================
// Cerrar modal al pulsar fuera de la ventana
// =============================================================================

document.addEventListener("click", function (e) {

  if (e.target.id === "modal-overlay") {
    UI.cerrarModal();
  }

});
