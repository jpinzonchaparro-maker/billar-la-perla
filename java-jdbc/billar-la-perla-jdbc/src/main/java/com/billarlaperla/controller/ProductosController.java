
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
@RequestMapping("/api/productos")
@CrossOrigin(origins = "*")
public class ProductosController {

    @GetMapping
    public List<Map<String, Object>> listarProductos() {

        List<Map<String, Object>> productos = new ArrayList<>();

        String sql = "SELECT id_producto, nombre, categoria, precio, estado "
                   + "FROM productos ORDER BY nombre";

        try (Connection conexion = Conexion.conectar();
             PreparedStatement consulta = conexion.prepareStatement(sql);
             ResultSet resultado = consulta.executeQuery()) {

            while (resultado.next()) {

                Map<String, Object> producto = new HashMap<>();

                producto.put("id", resultado.getInt("id_producto"));
                producto.put("nombre", resultado.getString("nombre"));
                producto.put("categoria", resultado.getString("categoria"));
                producto.put("precio", resultado.getDouble("precio"));
                producto.put("estado", resultado.getString("estado"));

                productos.add(producto);
            }

        } catch (Exception e) {
            throw new RuntimeException(
                "Error al consultar los productos.", e
            );
        }

        return productos;
    }
}
