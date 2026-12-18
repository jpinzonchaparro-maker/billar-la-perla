
package com.billarlaperla.controller;

import com.billarlaperla.Conexion;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/historial")
@CrossOrigin(origins = "*")
public class HistorialController {

    @GetMapping
    public List<Map<String, Object>> listarHistorial() {

        List<Map<String, Object>> historial = new ArrayList<>();

        String sql =
            "SELECT f.id_factura, " +
            "f.fecha_factura, " +
            "m.numero_mesa, " +
            "s.nombre_cliente, " +
            "s.minutos_jugados, " +
            "f.valor_tiempo, " +
            "f.subtotal_consumos, " +
            "f.total " +
            "FROM facturas f " +
            "INNER JOIN sesiones s ON f.id_sesion = s.id_sesion " +
            "INNER JOIN mesas m ON s.id_mesa = m.id_mesa " +
            "ORDER BY f.fecha_factura DESC";

        try (Connection conexion = Conexion.conectar();
             PreparedStatement consulta = conexion.prepareStatement(sql);
             ResultSet resultado = consulta.executeQuery()) {

            while (resultado.next()) {

                Map<String, Object> factura = new HashMap<>();

                factura.put("id", resultado.getInt("id_factura"));
                factura.put("fecha", resultado.getString("fecha_factura"));
                factura.put("mesa", resultado.getInt("numero_mesa"));
                factura.put("cliente", resultado.getString("nombre_cliente"));
                factura.put("minutos", resultado.getInt("minutos_jugados"));
                factura.put("costoTiempo", resultado.getBigDecimal("valor_tiempo"));
                factura.put("costoConsumos", resultado.getBigDecimal("subtotal_consumos"));
                factura.put("total", resultado.getBigDecimal("total"));

                historial.add(factura);
            }

        } catch (Exception e) {
            throw new RuntimeException(
                "Error al consultar el historial.", e
            );
        }

        return historial;
    }
}
