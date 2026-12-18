
package com.billarlaperla.controller;

import com.billarlaperla.Consumos;
import com.billarlaperla.Conexion;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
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
@RequestMapping("/api/consumos")
@CrossOrigin(origins = "*")
public class ConsumosController {

    @PostMapping("/{idSesion}")
    public Map<String, Object> agregarConsumos(
            @PathVariable int idSesion,
            @RequestBody Map<String, Integer> productos) {

        if (productos == null || productos.isEmpty()) {
            return Map.of(
                "exito", false,
                "mensaje", "No hay productos seleccionados."
            );
        }

        Map<Integer, Integer> seleccionados = new HashMap<>();

        for (Map.Entry<String, Integer> producto : productos.entrySet()) {

            try {
                int idProducto = Integer.parseInt(producto.getKey());
                Integer cantidad = producto.getValue();

                if (cantidad == null || cantidad <= 0) {
                    return Map.of(
                        "exito", false,
                        "mensaje", "Las cantidades deben ser mayores que cero."
                    );
                }

                seleccionados.put(idProducto, cantidad);

            } catch (NumberFormatException e) {
                return Map.of(
                    "exito", false,
                    "mensaje", "Hay un identificador de producto inválido."
                );
            }
        }

        boolean registrado = Consumos.agregarConsumos(
            idSesion,
            seleccionados
        );

        return Map.of(
            "exito", registrado,
            "mensaje", registrado
                ? "Consumos registrados correctamente."
                : "No fue posible registrar los consumos."
        );
    }

    @GetMapping("/{idSesion}")
    public Map<String, Object> listarConsumos(
            @PathVariable int idSesion) {

        String sql =
            "SELECT dc.id_detalle, p.nombre, dc.cantidad, " +
            "dc.precio_unitario, dc.subtotal " +
            "FROM detalle_consumos dc " +
            "INNER JOIN productos p ON dc.id_producto = p.id_producto " +
            "WHERE dc.id_sesion = ? " +
            "ORDER BY dc.id_detalle";

        List<Map<String, Object>> consumos = new ArrayList<>();
        double total = 0;

        try (Connection conexion = Conexion.conectar();
             PreparedStatement consulta = conexion.prepareStatement(sql)) {

            consulta.setInt(1, idSesion);

            try (ResultSet resultado = consulta.executeQuery()) {

                while (resultado.next()) {

                    Map<String, Object> consumo = new HashMap<>();

                    consumo.put("idDetalle", resultado.getInt("id_detalle"));
                    consumo.put("nombre", resultado.getString("nombre"));
                    consumo.put("cantidad", resultado.getInt("cantidad"));
                    consumo.put("precio", resultado.getDouble("precio_unitario"));
                    consumo.put("subtotal", resultado.getDouble("subtotal"));

                    consumos.add(consumo);
                    total += resultado.getDouble("subtotal");
                }
            }

            Map<String, Object> respuesta = new HashMap<>();
            respuesta.put("exito", true);
            respuesta.put("consumos", consumos);
            respuesta.put("total", total);

            return respuesta;

        } catch (Exception e) {
            throw new RuntimeException(
                "Error al consultar los consumos.", e
            );
        }
    }

    @DeleteMapping("/{idSesion}/{idDetalle}")
    public Map<String, Object> eliminarConsumo(
            @PathVariable int idSesion,
            @PathVariable int idDetalle) {

        boolean eliminado = Consumos.eliminarConsumo(
            idSesion,
            idDetalle
        );

        return Map.of(
            "exito", eliminado,
            "mensaje", eliminado
                ? "Consumo eliminado correctamente."
                : "No fue posible eliminar el consumo."
        );
    }
}
