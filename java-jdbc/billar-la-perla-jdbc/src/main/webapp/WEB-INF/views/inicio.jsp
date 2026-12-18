
<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Billar La Perla — Iniciar sesión</title>

    <link rel="stylesheet"
          href="${pageContext.request.contextPath}/style.css">
</head>

<body>

    <div id="pantalla-login">
        <div class="login-wrap">

            <div class="login-logo">
                <span class="login-icon">🎱</span>
                <div class="login-nombre">BILLAR LA PERLA</div>
            </div>

            <form id="login-form"
                  action="${pageContext.request.contextPath}/login"
                  method="post">

                <h2>¡Hola de nuevo!</h2>

                <div class="form-group">
                    <label>Usuario</label>
                    <input
                        type="text"
                        name="usuario"
                        placeholder="Ingresa tu usuario"
                        autocomplete="username"
                        required>
                </div>

                <div class="form-group">
                    <label>Contraseña</label>
                    <input
                        type="password"
                        name="contrasena"
                        placeholder="Ingresa tu contraseña"
                        autocomplete="current-password"
                        required>
                </div>

                <button class="btn-login" type="submit">
                    Ingresar al Sistema
                </button>

                <% if (request.getAttribute("error") != null) { %>
                    <div id="login-error">
                        <%= request.getAttribute("error") %>
                    </div>
                <% } %>

            </form>

        </div>
    </div>

</body>
</html>
