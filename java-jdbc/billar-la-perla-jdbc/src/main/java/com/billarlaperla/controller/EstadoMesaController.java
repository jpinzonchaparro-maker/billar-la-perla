package com.billarlaperla.controller;

import com.billarlaperla.Conexion;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/estado-mesa")
@CrossOrigin(origins = "*")
public class EstadoMesaController {

    @GetMapping("/{idSesion}")
    public Map<String, Object> consultarEstado(
            @PathVariable int idSesion) {

        String sqlSesion =
            "SELECT s.nombre_cliente, s.fecha_inicio, s.tarifa_hora, " +
            "TIMESTAMPDIFF(MINUTE, s.fecha_inicio, NOW()) AS minutos " +
            "FROM sesiones s " +
            "WHERE s.id_sesion = ? AND s.estado = 'Activa'";

        String sqlConsumos =
            "SELECT p.nombre, dc.cantidad, dc.precio_unitario, dc.subtotal " +
            "FROM detalle_consumos dc " +
            "INNER JOIN productos p ON dc.id_producto = p.id_producto " +
            "WHERE dc.id_sesion = ? " +
            "ORDER BY dc.id_detalle";

        try (Connection conexion = Conexion.conectar()) {

            String cliente;
            Timestamp inicio;
            int minutos;
            BigDecimal tarifa;

            try (PreparedStatement consulta =
                     conexion.prepareStatement(sqlSesion)) {

                consulta.setInt(1, idSesion);

                try (ResultSet resultado = consulta.executeQuery()) {

                    if (!resultado.next()) {
                        return Map.of(
                            "exito", false,
                            "mensaje", "No se encontró una partida activa."
                        );
                    }

                    cliente = resultado.getString("nombre_cliente");
                    inicio = resultado.getTimestamp("fecha_inicio");
                    minutos = resultado.getInt("minutos");
                    tarifa = resultado.getBigDecimal("tarifa_hora");
                }
            }

            BigDecimal valorBruto = tarifa
                .multiply(BigDecimal.valueOf(minutos))
                .divide(BigDecimal.valueOf(60), 2, RoundingMode.HALF_UP);

            BigDecimal valorTiempo = valorBruto
                .divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP)
                .multiply(BigDecimal.valueOf(100));

            BigDecimal totalConsumos = BigDecimal.ZERO;

            List<Map<String, Object>> consumos = new ArrayList<>();

            try (PreparedStatement consulta =
                     conexion.prepareStatement(sqlConsumos)) {

                consulta.setInt(1, idSesion);

                try (ResultSet resultado = consulta.executeQuery()) {

                    while (resultado.next()) {

                        Map<String, Object> consumo = new HashMap<>();

                        consumo.put("nombre", resultado.getString("nombre"));
                        consumo.put("cantidad", resultado.getInt("cantidad"));
                        consumo.put("precio", resultado.getBigDecimal("precio_unitario"));
                        consumo.put("subtotal", resultado.getBigDecimal("subtotal"));

                        consumos.add(consumo);

                        totalConsumos = totalConsumos.add(
                            resultado.getBigDecimal("subtotal")
                        );
                    }
                }
            }

            BigDecimal totalEstimado = valorTiempo.add(totalConsumos);

            Map<String, Object> respuesta = new HashMap<>();

            respuesta.put("exito", true);
            respuesta.put("cliente", cliente);
            respuesta.put("inicio", inicio);
            respuesta.put("minutos", minutos);
            respuesta.put("tarifaHora", tarifa);
            respuesta.put("valorTiempo", valorTiempo);
            respuesta.put("consumos", consumos);
            respuesta.put("totalConsumos", totalConsumos);
            respuesta.put("totalEstimado", totalEstimado);

            return respuesta;

        } catch (Exception e) {
            throw new RuntimeException(
                "Error al consultar el estado de la partida.", e
            );
        }
    }
}