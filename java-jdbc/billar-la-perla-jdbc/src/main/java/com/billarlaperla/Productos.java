
package com.billarlaperla;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

public class Productos {

    public static void listarProductos() {

        String sql = "SELECT id_producto, nombre, categoria, precio, estado "
                   + "FROM productos ORDER BY nombre";

        try (Connection conexion = Conexion.conectar();
             PreparedStatement consulta = conexion.prepareStatement(sql);
             ResultSet resultado = consulta.executeQuery()) {

            System.out.println("===== PRODUCTOS DE BILLAR LA PERLA =====");

            boolean hayProductos = false;

            while (resultado.next()) {

                hayProductos = true;

                System.out.println(
                    "ID: " + resultado.getInt("id_producto")
                    + " | Nombre: " + resultado.getString("nombre")
                    + " | Categoría: " + resultado.getString("categoria")
                    + " | Precio: $" + resultado.getDouble("precio")
                    + " | Estado: " + resultado.getString("estado")
                );
            }

            if (!hayProductos) {
                System.out.println("Todavía no hay productos registrados.");
            }

        } catch (SQLException e) {
            System.out.println("Error al consultar los productos:");
            e.printStackTrace();
        }
    }
}
