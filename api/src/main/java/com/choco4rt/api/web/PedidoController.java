package com.choco4rt.api.web;

import com.choco4rt.api.dto.CrearPedidoRequest;
import com.choco4rt.api.dto.EstadoPedidoResponse;
import com.choco4rt.api.dto.PedidoResponse;
import com.choco4rt.api.service.PedidoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.constraints.Pattern;

@RestController
@Validated
@RequestMapping("/api/pedidos")
public class PedidoController {

    private final PedidoService pedidos;

    public PedidoController(PedidoService pedidos) {
        this.pedidos = pedidos;
    }

    @PostMapping
    public ResponseEntity<PedidoResponse> crear(@Valid @RequestBody CrearPedidoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(pedidos.crear(request));
    }

    @GetMapping("/{numero}")
    public EstadoPedidoResponse estado(
            @PathVariable @Pattern(regexp = "^CH-[0-9]{1,10}$", message = "Número de pedido no válido") String numero) {
        return pedidos.estado(numero);
    }
}
