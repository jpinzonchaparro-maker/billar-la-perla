package com.billarlaperla.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class PruebaController {

    @GetMapping("/api/estado")
    public String estado() {
        return "El servidor de Billar La Perla funciona correctamente.";
    }
}