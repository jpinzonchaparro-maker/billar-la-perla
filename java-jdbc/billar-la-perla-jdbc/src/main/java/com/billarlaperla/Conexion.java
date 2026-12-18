package com.billarlaperla;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public class Conexion {

    private static final String URL =
        "jdbc:mysql://localhost:3306/billar_la_perla_v2";

    private static final String USUARIO = "root";

    private static final String CONTRASENA =
        System.getenv("DB_PASSWORD");

    public static Connection conectar() throws SQLException {

        if (CONTRASENA == null || CONTRASENA.isBlank()) {
            throw new SQLException(
                "No se ha configurado la contraseña de MySQL."
            );
        }

        return DriverManager.getConnection(
            URL, USUARIO, CONTRASENA
        );
    }
}