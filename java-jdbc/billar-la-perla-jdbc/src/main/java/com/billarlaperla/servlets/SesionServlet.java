
package com.billarlaperla.servlets;

import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;

@WebServlet("/api/sesion")
public class SesionServlet extends HttpServlet {

    @Override
    protected void doGet(
            HttpServletRequest request,
            HttpServletResponse response)
            throws IOException {

        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        var sesion = request.getSession(false);

        boolean autenticado = sesion != null
                && sesion.getAttribute("usuario") != null;

        response.getWriter().write(
                "{\"autenticado\":" + autenticado + "}"
        );
    }

    @Override
    protected void doPost(
            HttpServletRequest request,
            HttpServletResponse response)
            throws IOException {

        var sesion = request.getSession(false);

        if (sesion != null) {
            sesion.invalidate();
        }

        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        response.getWriter().write("{\"cerrada\":true}");
    }
}
