package com.billarlaperla;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

public class Mesas {

    public static void listarMesas() {

        String sql = "SELECT numero_mesa, estado, precio_hora "
                   + "FROM mesas ORDER BY numero_mesa";

        try (Connection conexion = Conexion.conectar();
             PreparedStatement consulta = conexion.prepareStatement(sql);
             ResultSet resultado = consulta.executeQuery()) {

            System.out.println("===== MESAS DE BILLAR LA PERLA =====");

            while (resultado.next()) {

                int numero = resultado.getInt("numero_mesa");
                String estado = resultado.getString("estado");
                double precio = resultado.getDouble("precio_hora");

                System.out.println(
                    "Mesa " + numero
                    + " | Estado: " + estado
                    + " | Precio por hora: $" + precio
                );
            }

        } catch (SQLException e) {
            System.out.println("Error al consultar las mesas:");
            e.printStackTrace();
        }
    }
}