package com.billarlaperla;

import org.mindrot.jbcrypt.BCrypt;

public class GenerarHash {

    public static void main(String[] args) {

        String contrasena = "billar123";

        String hash = BCrypt.hashpw(contrasena, BCrypt.gensalt());

        System.out.println("Contraseña cifrada:");
        System.out.println(hash);
    }
}
