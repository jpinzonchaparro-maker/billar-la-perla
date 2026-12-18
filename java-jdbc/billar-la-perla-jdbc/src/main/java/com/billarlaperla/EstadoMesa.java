
package com.billarlaperla;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;

public class EstadoMesa {

    // Consultar el estado completo de una partida activa
    public static void consultarEstado(int idSesion) {

        String sqlSesion =
            "SELECT s.nombre_cliente, s.fecha_inicio, s.tarifa_hora, " +
            "TIMESTAMPDIFF(MINUTE, s.fecha_inicio, NOW()) AS minutos " +
            "FROM sesiones s " +
            "WHERE s.id_sesion = ? AND s.estado = 'Activa'";

        String sqlConsumos =
            "SELECT p.nombre, dc.cantidad, dc.precio_unitario, dc.subtotal " +
            "FROM detalle_consumos dc " +
            "INNER JOIN productos p ON dc.id_producto = p.id_producto " +
            "WHERE dc.id_sesion = ? " +
            "ORDER BY dc.id_detalle";

        try (Connection conexion = Conexion.conectar()) {

            String cliente;
            Timestamp inicio;
            int minutos;
            BigDecimal tarifa;

            // 1. Consultar los datos de la partida
            try (PreparedStatement consulta =
                     conexion.prepareStatement(sqlSesion)) {

                consulta.setInt(1, idSesion);

                try (ResultSet resultado = consulta.executeQuery()) {

                    if (!resultado.next()) {
                        System.out.println(
                            "No se encontró una partida activa con ese ID."
                        );
                        return;
                    }

                    cliente = resultado.getString("nombre_cliente");
                    inicio = resultado.getTimestamp("fecha_inicio");
                    minutos = resultado.getInt("minutos");
                    tarifa = resultado.getBigDecimal("tarifa_hora");
                }
            }

            // 2. Calcular el valor del tiempo
            BigDecimal valorBruto = tarifa
                .multiply(BigDecimal.valueOf(minutos))
                .divide(BigDecimal.valueOf(60), 2, RoundingMode.HALF_UP);

            BigDecimal valorTiempo = valorBruto
                .divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP)
                .multiply(BigDecimal.valueOf(100));

            // 3. Consultar y sumar los consumos
            BigDecimal totalConsumos = BigDecimal.ZERO;

            System.out.println("========== ESTADO DE LA PARTIDA ==========");
            System.out.println("Cliente: " + cliente);
            System.out.println("Hora de inicio: " + inicio);
            System.out.println("Tiempo jugado: " + (minutos / 60)
                               + " horas y " + (minutos % 60) + " minutos");
            System.out.println("Tarifa por hora: $" + tarifa);
            System.out.println("Valor de la mesa: $" + valorTiempo);

            System.out.println("------------------------------------------");
            System.out.println("CONSUMOS:");

            try (PreparedStatement consulta =
                     conexion.prepareStatement(sqlConsumos)) {

                consulta.setInt(1, idSesion);

                try (ResultSet resultado = consulta.executeQuery()) {

                    boolean hayConsumos = false;

                    while (resultado.next()) {

                        hayConsumos = true;

                        String nombre = resultado.getString("nombre");
                        int cantidad = resultado.getInt("cantidad");
                        BigDecimal precio =
                            resultado.getBigDecimal("precio_unitario");
                        BigDecimal subtotal =
                            resultado.getBigDecimal("subtotal");

                        System.out.println(
                            nombre + " | Cantidad: " + cantidad +
                            " | Precio: $" + precio +
                            " | Subtotal: $" + subtotal
                        );

                        totalConsumos = totalConsumos.add(subtotal);
                    }

                    if (!hayConsumos) {
                        System.out.println("Todavía no hay consumos.");
                    }
                }
            }

            // 4. Calcular el total estimado
            BigDecimal totalEstimado = valorTiempo.add(totalConsumos);

            System.out.println("------------------------------------------");
            System.out.println("Total de consumos: $" + totalConsumos);
            System.out.println("TOTAL ESTIMADO: $" + totalEstimado);
            System.out.println("==========================================");

        } catch (SQLException e) {

            System.out.println("Error al consultar el estado de la partida:");
            e.printStackTrace();
        }
    }
}
