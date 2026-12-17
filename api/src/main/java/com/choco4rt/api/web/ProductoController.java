package com.choco4rt.api.web;

import com.choco4rt.api.domain.Producto;
import com.choco4rt.api.repo.ProductoRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/productos")
public class ProductoController {

    private final ProductoRepository productos;

    public ProductoController(ProductoRepository productos) {
        this.productos = productos;
    }

    @GetMapping
    public List<Producto> catalogo() {
        return productos.findByActivoTrueOrderByCategoriaAscNombreAsc();
    }
}
