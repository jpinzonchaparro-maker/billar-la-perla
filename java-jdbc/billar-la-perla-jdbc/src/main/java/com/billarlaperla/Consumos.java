
package com.billarlaperla;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Map;

public class Consumos {

    // Registrar varios productos
    public static boolean agregarConsumos(
            int idSesion,
            Map<Integer, Integer> productos) {

        if (productos == null || productos.isEmpty()) {
            System.out.println("No hay productos seleccionados.");
            return false;
        }

        String sqlSesion =
            "SELECT estado FROM sesiones WHERE id_sesion = ?";

        String sqlProducto =
            "SELECT precio, estado FROM productos WHERE id_producto = ?";

        String sqlInsertar =
            "INSERT INTO detalle_consumos " +
            "(id_sesion, id_producto, cantidad, precio_unitario, subtotal) " +
            "VALUES (?, ?, ?, ?, ?)";

        try (Connection conexion = Conexion.conectar()) {

            conexion.setAutoCommit(false);

            try {

                try (PreparedStatement consulta =
                         conexion.prepareStatement(sqlSesion)) {

                    consulta.setInt(1, idSesion);

                    try (ResultSet resultado = consulta.executeQuery()) {

                        if (!resultado.next() ||
                            !"Activa".equals(resultado.getString("estado"))) {

                            conexion.rollback();
                            return false;
                        }
                    }
                }

                try (PreparedStatement consultaProducto =
                         conexion.prepareStatement(sqlProducto);
                     PreparedStatement insertar =
                         conexion.prepareStatement(sqlInsertar)) {

                    for (Map.Entry<Integer, Integer> producto :
                            productos.entrySet()) {

                        int idProducto = producto.getKey();
                        int cantidad = producto.getValue();

                        if (cantidad <= 0) {
                            throw new SQLException(
                                "La cantidad debe ser mayor que cero."
                            );
                        }

                        consultaProducto.setInt(1, idProducto);

                        try (ResultSet resultado =
                                 consultaProducto.executeQuery()) {

                            if (!resultado.next() ||
                                !"Activo".equals(resultado.getString("estado"))) {

                                throw new SQLException(
                                    "El producto no existe o está inactivo."
                                );
                            }

                            double precio = resultado.getDouble("precio");
                            double subtotal = precio * cantidad;

                            insertar.setInt(1, idSesion);
                            insertar.setInt(2, idProducto);
                            insertar.setInt(3, cantidad);
                            insertar.setDouble(4, precio);
                            insertar.setDouble(5, subtotal);

                            insertar.addBatch();
                        }
                    }

                    insertar.executeBatch();
                }

                conexion.commit();
                return true;

            } catch (SQLException e) {

                conexion.rollback();
                throw e;

            } finally {

                conexion.setAutoCommit(true);
            }

        } catch (SQLException e) {

            System.out.println("Error al registrar los consumos:");
            e.printStackTrace();
            return false;
        }
    }

    // Eliminar un consumo específico
    public static boolean eliminarConsumo(
            int idSesion,
            int idDetalle) {

        String sql =
            "DELETE dc FROM detalle_consumos dc " +
            "INNER JOIN sesiones s ON dc.id_sesion = s.id_sesion " +
            "WHERE dc.id_detalle = ? " +
            "AND dc.id_sesion = ? " +
            "AND s.estado = 'Activa'";

        try (Connection conexion = Conexion.conectar();
             PreparedStatement consulta = conexion.prepareStatement(sql)) {

            consulta.setInt(1, idDetalle);
            consulta.setInt(2, idSesion);

            return consulta.executeUpdate() == 1;

        } catch (SQLException e) {

            System.out.println("Error al eliminar el consumo:");
            e.printStackTrace();
            return false;
        }
    }
}
