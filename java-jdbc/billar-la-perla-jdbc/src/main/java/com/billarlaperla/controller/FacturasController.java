
package com.billarlaperla.controller;

import com.billarlaperla.Facturas;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/facturas")
@CrossOrigin(origins = "*")
public class FacturasController {

    @PostMapping("/finalizar/{idSesion}")
    public Map<String, Object> finalizarSesion(
            @PathVariable int idSesion) {

        return Facturas.finalizarSesion(idSesion);
    }
}
