
document.addEventListener("DOMContentLoaded", function () {
  inicializarAplicacion();
});


// =============================================================================
// Comprobar la sesión iniciada en Java
// =============================================================================

async function inicializarAplicacion() {

  const pantallaPrincipal = document.getElementById("pantalla-principal");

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

    if (datos.autenticado) {

      pantallaPrincipal.classList.remove("hidden");

      await UI.mostrarPanel();

    } else {

      window.location.replace("/login");

    }

  } catch (error) {

    console.error("Error verificando sesión:", error);

    window.location.replace("/login");

  }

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
// Cerrar modal al pulsar fuera
// =============================================================================

document.addEventListener("click", function (e) {

  if (e.target.id === "modal-overlay") {
    UI.cerrarModal();
  }

});
