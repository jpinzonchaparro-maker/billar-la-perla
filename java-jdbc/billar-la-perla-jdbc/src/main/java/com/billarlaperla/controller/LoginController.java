
package com.billarlaperla.controller;

import com.billarlaperla.Login;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/login")
@CrossOrigin(origins = "*")
public class LoginController {

    @PostMapping
    public Map<String, Object> iniciarSesion(
            @RequestBody Map<String, String> datos) {

        String usuario = datos.get("usuario");
        String contrasena = datos.get("contrasena");

        if (usuario == null || contrasena == null) {
            return Map.of(
                "autenticado", false,
                "mensaje", "Debes ingresar usuario y contraseña."
            );
        }

        boolean valido = Login.autenticar(usuario, contrasena);

        if (valido) {
            return Map.of(
                "autenticado", true,
                "mensaje", "Inicio de sesión exitoso."
            );
        }

        return Map.of(
            "autenticado", false,
            "mensaje", "Usuario o contraseña incorrectos."
        );
    }
}
