package com.billarlaperla;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import org.mindrot.jbcrypt.BCrypt;

public class Login {

    public static boolean autenticar(String usuario, String contrasena) {

        String sql = "SELECT contrasena FROM usuarios "
                   + "WHERE usuario = ? AND estado = 'Activo'";

        try (Connection conexion = Conexion.conectar();
             PreparedStatement consulta = conexion.prepareStatement(sql)) {

            consulta.setString(1, usuario);

            try (ResultSet resultado = consulta.executeQuery()) {

                if (resultado.next()) {

                    String hashGuardado = resultado.getString("contrasena");

                    return BCrypt.checkpw(contrasena, hashGuardado);
                }
            }

        } catch (SQLException e) {
            System.out.println("Error al verificar el usuario:");
            e.printStackTrace();
        }

        return false;
    }
}