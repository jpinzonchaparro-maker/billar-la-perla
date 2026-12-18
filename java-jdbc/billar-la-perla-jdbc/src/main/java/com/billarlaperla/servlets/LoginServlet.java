
package com.billarlaperla.servlets;

import com.billarlaperla.Login;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;

@WebServlet("/login")
public class LoginServlet extends HttpServlet {

    // Mostrar el formulario JSP
    @Override
    protected void doGet(
            HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        request.getRequestDispatcher("/WEB-INF/views/inicio.jsp")
               .forward(request, response);
    }

    // Validar los datos enviados por el formulario JSP
    @Override
    protected void doPost(
            HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        request.setCharacterEncoding("UTF-8");

        String usuario = request.getParameter("usuario");
        String contrasena = request.getParameter("contrasena");

        boolean autenticado = false;

        if (usuario != null && contrasena != null) {
            autenticado = Login.autenticar(usuario, contrasena);
        }

        if (autenticado) {

            request.getSession().setAttribute("usuario", usuario);

            response.sendRedirect(request.getContextPath() + "/");

        } else {

            request.setAttribute(
                "error",
                "Usuario o contraseña incorrectos."
            );

            request.getRequestDispatcher("/WEB-INF/views/inicio.jsp")
                   .forward(request, response);
        }
    }
}
