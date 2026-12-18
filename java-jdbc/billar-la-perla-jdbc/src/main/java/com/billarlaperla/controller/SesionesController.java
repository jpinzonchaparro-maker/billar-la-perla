package com.billarlaperla.controller;

import com.billarlaperla.Sesiones;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/sesiones")
@CrossOrigin(origins = "*")
public class SesionesController {

    @PostMapping("/iniciar")
    public Map<String, Object> iniciarSesion(
            @RequestBody Map<String, Object> datos) {

        int numeroMesa = ((Number) datos.get("numeroMesa")).intValue();
        String nombreCliente = (String) datos.get("nombreCliente");

        if (nombreCliente == null || nombreCliente.trim().isEmpty()) {
            return Map.of(
                "exito", false,
                "mensaje", "Debes ingresar el nombre del cliente."
            );
        }

        boolean iniciada = Sesiones.iniciarSesion(
            numeroMesa,
            nombreCliente.trim()
        );

        if (iniciada) {
            return Map.of(
                "exito", true,
                "mensaje", "Partida iniciada correctamente."
            );
        }

        return Map.of(
            "exito", false,
            "mensaje", "No fue posible iniciar la partida. Verifica que la mesa esté libre."
        );
    }
}