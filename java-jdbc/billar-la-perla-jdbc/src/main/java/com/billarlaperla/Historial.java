
package com.billarlaperla;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

public class Historial {

    // Consultar el historial de partidas finalizadas
    public static void listarHistorial() {

        String sql =
            "SELECT f.id_factura, " +
            "f.fecha_factura, " +
            "m.numero_mesa, " +
            "s.nombre_cliente, " +
            "s.minutos_jugados, " +
            "f.total " +
            "FROM facturas f " +
            "INNER JOIN sesiones s ON f.id_sesion = s.id_sesion " +
            "INNER JOIN mesas m ON s.id_mesa = m.id_mesa " +
            "ORDER BY f.fecha_factura DESC";

        try (Connection conexion = Conexion.conectar();
             PreparedStatement consulta = conexion.prepareStatement(sql);
             ResultSet resultado = consulta.executeQuery()) {

            System.out.println("========== HISTORIAL DE PARTIDAS ==========");

            boolean hayRegistros = false;

            while (resultado.next()) {

                hayRegistros = true;

                int id = resultado.getInt("id_factura");
                String fecha = resultado.getString("fecha_factura");
                int mesa = resultado.getInt("numero_mesa");
                String cliente = resultado.getString("nombre_cliente");
                int minutos = resultado.getInt("minutos_jugados");
                double total = resultado.getDouble("total");

                int horas = minutos / 60;
                int minutosRestantes = minutos % 60;

                String tiempo = horas + " horas y "
                              + minutosRestantes + " minutos";

                System.out.println("------------------------------------------");
                System.out.println("ID: " + id);
                System.out.println("Fecha: " + fecha);
                System.out.println("Mesa: " + mesa);
                System.out.println("Cliente: " + cliente);
                System.out.println("Tiempo: " + tiempo);
                System.out.println("Total: $" + total);
            }

            if (!hayRegistros) {
                System.out.println("Todavía no hay partidas finalizadas.");
            }

            System.out.println("==========================================");

        } catch (SQLException e) {

            System.out.println("Error al consultar el historial:");
            e.printStackTrace();
        }
    }
}
