
package com.billarlaperla;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.LocalDateTime;

public class Sesiones {

    // Iniciar una partida
    public static boolean iniciarSesion(int numeroMesa, String nombreCliente) {

        String sqlMesa = "SELECT id_mesa, precio_hora, estado "
                       + "FROM mesas WHERE numero_mesa = ?";

        String sqlSesion = "INSERT INTO sesiones "
                         + "(id_mesa, nombre_cliente, fecha_inicio, tarifa_hora, estado) "
                         + "VALUES (?, ?, ?, ?, 'Activa')";

        String sqlActualizar = "UPDATE mesas SET estado = 'Ocupada' "
                             + "WHERE id_mesa = ? AND estado = 'Libre'";

        try (Connection conexion = Conexion.conectar()) {

            conexion.setAutoCommit(false);

            try {
                int idMesa;
                double tarifa;

                try (PreparedStatement consulta = conexion.prepareStatement(sqlMesa)) {

                    consulta.setInt(1, numeroMesa);

                    try (ResultSet resultado = consulta.executeQuery()) {

                        if (!resultado.next()) {
                            conexion.rollback();
                            System.out.println("La mesa no existe.");
                            return false;
                        }

                        idMesa = resultado.getInt("id_mesa");
                        tarifa = resultado.getDouble("precio_hora");

                        if (!resultado.getString("estado").equals("Libre")) {
                            conexion.rollback();
                            System.out.println("La mesa ya está ocupada.");
                            return false;
                        }
                    }
                }

                try (PreparedStatement consulta = conexion.prepareStatement(sqlActualizar)) {

                    consulta.setInt(1, idMesa);

                    if (consulta.executeUpdate() != 1) {
                        conexion.rollback();
                        System.out.println("No fue posible ocupar la mesa.");
                        return false;
                    }
                }

                try (PreparedStatement consulta = conexion.prepareStatement(sqlSesion)) {

                    consulta.setInt(1, idMesa);
                    consulta.setString(2, nombreCliente);
                    consulta.setTimestamp(3, Timestamp.valueOf(LocalDateTime.now()));
                    consulta.setDouble(4, tarifa);

                    consulta.executeUpdate();
                }

                conexion.commit();

                System.out.println("Partida iniciada correctamente.");
                return true;

            } catch (SQLException e) {
                conexion.rollback();
                throw e;

            } finally {
                conexion.setAutoCommit(true);
            }

        } catch (SQLException e) {
            System.out.println("Error al iniciar la partida:");
            e.printStackTrace();
            return false;
        }
    }

    // Consultar todas las partidas activas
    public static void listarSesionesActivas() {

        String sql = "SELECT s.id_sesion, m.numero_mesa, "
                   + "s.nombre_cliente, s.fecha_inicio, s.tarifa_hora "
                   + "FROM sesiones s "
                   + "INNER JOIN mesas m ON s.id_mesa = m.id_mesa "
                   + "WHERE s.estado = 'Activa' "
                   + "ORDER BY m.numero_mesa";

        try (Connection conexion = Conexion.conectar();
             PreparedStatement consulta = conexion.prepareStatement(sql);
             ResultSet resultado = consulta.executeQuery()) {

            System.out.println("===== PARTIDAS ACTIVAS =====");

            while (resultado.next()) {

                System.out.println(
                    "ID: " + resultado.getInt("id_sesion")
                    + " | Mesa: " + resultado.getInt("numero_mesa")
                    + " | Cliente: " + resultado.getString("nombre_cliente")
                    + " | Inicio: " + resultado.getTimestamp("fecha_inicio")
                    + " | Tarifa: $" + resultado.getDouble("tarifa_hora")
                );
            }

        } catch (SQLException e) {
            System.out.println("Error al consultar las partidas:");
            e.printStackTrace();
        }
    }

    // Consultar tiempo transcurrido y valor estimado de una partida
    public static void consultarTiempo(int idSesion) {

        String sql = "SELECT nombre_cliente, fecha_inicio, tarifa_hora, "
                   + "TIMESTAMPDIFF(MINUTE, fecha_inicio, NOW()) AS minutos "
                   + "FROM sesiones "
                   + "WHERE id_sesion = ? AND estado = 'Activa'";

        try (Connection conexion = Conexion.conectar();
             PreparedStatement consulta = conexion.prepareStatement(sql)) {

            consulta.setInt(1, idSesion);

            try (ResultSet resultado = consulta.executeQuery()) {

                if (resultado.next()) {

                    String cliente = resultado.getString("nombre_cliente");
                    Timestamp inicio = resultado.getTimestamp("fecha_inicio");
                    int minutos = resultado.getInt("minutos");
                    double tarifa = resultado.getDouble("tarifa_hora");

                    double valorSinRedondear = minutos * tarifa / 60.0;

                    double valorRedondeado =
                        Math.round(valorSinRedondear / 100.0) * 100.0;

                    int horas = minutos / 60;
                    int minutosRestantes = minutos % 60;

                    System.out.println("===== TIEMPO DE LA PARTIDA =====");
                    System.out.println("Cliente: " + cliente);
                    System.out.println("Hora de inicio: " + inicio);
                    System.out.println("Tiempo jugado: " + horas + " horas y "
                                       + minutosRestantes + " minutos");
                    System.out.println("Tarifa por hora: $" + tarifa);
                    System.out.println("Valor del tiempo: $" + valorRedondeado);

                } else {
                    System.out.println("No se encontró una partida activa con ese ID.");
                }
            }

        } catch (SQLException e) {
            System.out.println("Error al consultar el tiempo:");
            e.printStackTrace();
        }
    }
}
