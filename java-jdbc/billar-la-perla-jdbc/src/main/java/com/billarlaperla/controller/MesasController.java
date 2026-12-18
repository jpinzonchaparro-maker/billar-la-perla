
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
@RequestMapping("/api/mesas")
@CrossOrigin(origins = "*")
public class MesasController {

    @GetMapping
    public List<Map<String, Object>> listarMesas() {

        List<Map<String, Object>> mesas = new ArrayList<>();

        String sql =
            "SELECT m.numero_mesa, m.estado, m.precio_hora, " +
            "s.id_sesion, s.nombre_cliente, s.fecha_inicio, s.tarifa_hora " +
            "FROM mesas m " +
            "LEFT JOIN sesiones s ON m.id_mesa = s.id_mesa " +
            "AND s.estado = 'Activa' " +
            "ORDER BY m.numero_mesa";

        try (Connection conexion = Conexion.conectar();
             PreparedStatement consulta = conexion.prepareStatement(sql);
             ResultSet resultado = consulta.executeQuery()) {

            while (resultado.next()) {

                Map<String, Object> mesa = new HashMap<>();

                mesa.put("numero", resultado.getInt("numero_mesa"));
                mesa.put("estado", resultado.getString("estado"));
                mesa.put("precioHora", resultado.getDouble("precio_hora"));

                int idSesion = resultado.getInt("id_sesion");

                if (resultado.wasNull()) {
                    mesa.put("idSesion", null);
                    mesa.put("cliente", null);
                    mesa.put("inicio", null);
                    mesa.put("tarifaHora", null);
                } else {
                    mesa.put("idSesion", idSesion);
                    mesa.put("cliente", resultado.getString("nombre_cliente"));
                    mesa.put("inicio", resultado.getTimestamp("fecha_inicio"));
                    mesa.put("tarifaHora", resultado.getDouble("tarifa_hora"));
                }

                mesas.add(mesa);
            }

        } catch (Exception e) {
            throw new RuntimeException(
                "Error al consultar las mesas.", e
            );
        }

        return mesas;
    }
}
