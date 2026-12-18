
package com.billarlaperla;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class Facturas {

    public static Map<String, Object> finalizarSesion(int idSesion) {

        String sqlSesion =
            "SELECT s.id_mesa, m.numero_mesa, s.nombre_cliente, " +
            "s.fecha_inicio, s.tarifa_hora, " +
            "TIMESTAMPDIFF(MINUTE, s.fecha_inicio, NOW()) AS minutos, " +
            "NOW() AS fecha_fin " +
            "FROM sesiones s " +
            "INNER JOIN mesas m ON s.id_mesa = m.id_mesa " +
            "WHERE s.id_sesion = ? AND s.estado = 'Activa' " +
            "FOR UPDATE";

        String sqlConsumos =
            "SELECT COALESCE(SUM(subtotal), 0) AS total_consumos " +
            "FROM detalle_consumos WHERE id_sesion = ?";

        String sqlDetalle =
            "SELECT p.nombre, dc.cantidad, dc.precio_unitario, dc.subtotal " +
            "FROM detalle_consumos dc " +
            "INNER JOIN productos p ON dc.id_producto = p.id_producto " +
            "WHERE dc.id_sesion = ? ORDER BY dc.id_detalle";

        String sqlActualizarSesion =
            "UPDATE sesiones SET fecha_fin = ?, minutos_jugados = ?, " +
            "valor_tiempo = ?, estado = 'Finalizada' " +
            "WHERE id_sesion = ? AND estado = 'Activa'";

        String sqlFactura =
            "INSERT INTO facturas " +
            "(id_sesion, fecha_factura, minutos_jugados, tarifa_hora, " +
            "valor_tiempo, subtotal_consumos, total) " +
            "VALUES (?, ?, ?, ?, ?, ?, ?)";

        String sqlLiberarMesa =
            "UPDATE mesas SET estado = 'Libre' " +
            "WHERE id_mesa = ? AND estado = 'Ocupada'";

        try (Connection conexion = Conexion.conectar()) {

            conexion.setAutoCommit(false);

            try {

                int idMesa;
                int numeroMesa;
                String nombreCliente;
                int minutos;
                Timestamp fechaInicio;
                Timestamp fechaFin;
                BigDecimal tarifa;

                // 1. Consultar la partida activa
                try (PreparedStatement consulta =
                         conexion.prepareStatement(sqlSesion)) {

                    consulta.setInt(1, idSesion);

                    try (ResultSet resultado = consulta.executeQuery()) {

                        if (!resultado.next()) {
                            conexion.rollback();

                            return Map.of(
                                "exito", false,
                                "mensaje", "No se encontró una partida activa."
                            );
                        }

                        idMesa = resultado.getInt("id_mesa");
                        numeroMesa = resultado.getInt("numero_mesa");
                        nombreCliente = resultado.getString("nombre_cliente");
                        fechaInicio = resultado.getTimestamp("fecha_inicio");
                        fechaFin = resultado.getTimestamp("fecha_fin");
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

                // 3. Consultar el total de consumos
                BigDecimal subtotalConsumos;

                try (PreparedStatement consulta =
                         conexion.prepareStatement(sqlConsumos)) {

                    consulta.setInt(1, idSesion);

                    try (ResultSet resultado = consulta.executeQuery()) {
                        resultado.next();
                        subtotalConsumos =
                            resultado.getBigDecimal("total_consumos");
                    }
                }

                // 4. Consultar el detalle de los consumos
                List<Map<String, Object>> consumos = new ArrayList<>();

                try (PreparedStatement consulta =
                         conexion.prepareStatement(sqlDetalle)) {

                    consulta.setInt(1, idSesion);

                    try (ResultSet resultado = consulta.executeQuery()) {

                        while (resultado.next()) {

                            Map<String, Object> consumo = new HashMap<>();

                            consumo.put("nombre", resultado.getString("nombre"));
                            consumo.put("cantidad", resultado.getInt("cantidad"));
                            consumo.put("precio", resultado.getBigDecimal("precio_unitario"));
                            consumo.put("subtotal", resultado.getBigDecimal("subtotal"));

                            consumos.add(consumo);
                        }
                    }
                }

                // 5. Calcular el total
                BigDecimal total = valorTiempo.add(subtotalConsumos);

                // 6. Finalizar la sesión
                try (PreparedStatement actualizar =
                         conexion.prepareStatement(sqlActualizarSesion)) {

                    actualizar.setTimestamp(1, fechaFin);
                    actualizar.setInt(2, minutos);
                    actualizar.setBigDecimal(3, valorTiempo);
                    actualizar.setInt(4, idSesion);

                    if (actualizar.executeUpdate() != 1) {
                        throw new SQLException(
                            "No fue posible finalizar la partida."
                        );
                    }
                }

                // 7. Registrar la factura
                int idFactura;

                try (PreparedStatement insertar =
                         conexion.prepareStatement(
                             sqlFactura,
                             PreparedStatement.RETURN_GENERATED_KEYS
                         )) {

                    insertar.setInt(1, idSesion);
                    insertar.setTimestamp(2, fechaFin);
                    insertar.setInt(3, minutos);
                    insertar.setBigDecimal(4, tarifa);
                    insertar.setBigDecimal(5, valorTiempo);
                    insertar.setBigDecimal(6, subtotalConsumos);
                    insertar.setBigDecimal(7, total);

                    insertar.executeUpdate();

                    try (ResultSet claves = insertar.getGeneratedKeys()) {

                        if (!claves.next()) {
                            throw new SQLException(
                                "No se pudo obtener el número de factura."
                            );
                        }

                        idFactura = claves.getInt(1);
                    }
                }

                // 8. Liberar la mesa
                try (PreparedStatement actualizar =
                         conexion.prepareStatement(sqlLiberarMesa)) {

                    actualizar.setInt(1, idMesa);

                    if (actualizar.executeUpdate() != 1) {
                        throw new SQLException(
                            "No fue posible liberar la mesa."
                        );
                    }
                }

                // 9. Confirmar la transacción
                conexion.commit();

                // 10. Preparar los datos de la factura
                Map<String, Object> factura = new HashMap<>();

                factura.put("exito", true);
                factura.put("mensaje", "Partida finalizada y factura generada correctamente.");
                factura.put("id", idFactura);
                factura.put("fecha", fechaFin);
                factura.put("mesa", numeroMesa);
                factura.put("cliente", nombreCliente);
                factura.put("inicio", fechaInicio);
                factura.put("fin", fechaFin);
                factura.put("minutos", minutos);
                factura.put("tarifaHora", tarifa);
                factura.put("costoTiempo", valorTiempo);
                factura.put("consumos", consumos);
                factura.put("costoConsumos", subtotalConsumos);
                factura.put("total", total);

                System.out.println("Factura generada correctamente: " + idFactura);

                return factura;

            } catch (SQLException e) {

                conexion.rollback();
                throw e;
            }

        } catch (SQLException e) {

            e.printStackTrace();

            return Map.of(
                "exito", false,
                "mensaje", "Error al finalizar la partida: " + e.getMessage()
            );
        }
    }
}
