package com.billarlaperla;

import org.mindrot.jbcrypt.BCrypt;

public class GenerarHash {

    public static void main(String[] args) {

        String contrasena = "billar123";

        String hashGuardado = "$2a$10$xViP4u.VlQmou/aD06xsf.VoGd/gu8Fn8dR6C6aMnt3IsoqX3M32u";

        boolean coincide = BCrypt.checkpw(contrasena, hashGuardado);

        System.out.println("¿La contraseña coincide? " + coincide);
    }
}