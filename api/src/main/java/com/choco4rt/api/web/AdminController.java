package com.choco4rt.api.web;

import com.choco4rt.api.domain.Factura;
import com.choco4rt.api.domain.Pago;
import com.choco4rt.api.domain.Pedido;
import com.choco4rt.api.domain.Producto;
import com.choco4rt.api.dto.ActualizarEstadoRequest;
import com.choco4rt.api.dto.ProductoRequest;
import com.choco4rt.api.repo.FacturaRepository;
import com.choco4rt.api.repo.PagoRepository;
import com.choco4rt.api.repo.PedidoRepository;
import com.choco4rt.api.repo.ProductoRepository;
import com.choco4rt.api.service.PedidoService;
import jakarta.validation.Valid;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final PedidoRepository pedidos;
    private final ProductoRepository productos;
    private final FacturaRepository facturas;
    private final PagoRepository pagos;
    private final PedidoService pedidoService;

    public AdminController(PedidoRepository pedidos, ProductoRepository productos, FacturaRepository facturas,
                           PagoRepository pagos, PedidoService pedidoService) {
        this.pedidos = pedidos;
        this.productos = productos;
        this.facturas = facturas;
        this.pagos = pagos;
        this.pedidoService = pedidoService;
    }

    /** El panel recibe una forma plana: sin ciclos y sin proxies de Hibernate. */
    public record AdminItemDto(String nombre, Integer cantidad, Integer precioUnitario) {}

    public record AdminPedidoDto(String numero, String estado, Integer subtotal, Integer envio, Integer total,
                                 String metodoPago, String direccion, String ciudad, String notas,
                                 String referenciaPago, java.time.Instant creadoEn,
                                 String clienteNombre, String clienteTelefono, String clienteEmail,
                                 String factura, List<AdminItemDto> items) {}

    @GetMapping("/pedidos")
    @Transactional(readOnly = true)
    public List<AdminPedidoDto> pedidos() {
        Map<java.util.UUID, String> facturaPorPedido = new java.util.HashMap<>();
        for (Factura factura : facturas.findAll()) {
            facturaPorPedido.put(factura.getPedido().getId(), factura.getNumero());
        }
        return pedidos.findAllByOrderByCreadoEnDesc().stream().map(pedido -> new AdminPedidoDto(
                pedido.getNumero(),
                pedido.getEstado(),
                pedido.getSubtotal(),
                pedido.getEnvio(),
                pedido.getTotal(),
                pedido.getMetodoPago(),
                pedido.getDireccion(),
                pedido.getCiudad(),
                pedido.getNotas(),
                pedido.getReferenciaPago(),
                pedido.getCreadoEn(),
                pedido.getCliente() != null ? pedido.getCliente().getNombre() : null,
                pedido.getCliente() != null ? pedido.getCliente().getTelefono() : null,
                pedido.getCliente() != null ? pedido.getCliente().getEmail() : null,
                facturaPorPedido.get(pedido.getId()),
                pedido.getItems().stream()
                        .map(item -> new AdminItemDto(item.getNombre(), item.getCantidad(), item.getPrecioUnitario()))
                        .toList()
        )).toList();
    }

    @PatchMapping("/pedidos/{numero}/estado")
    @Transactional
    public Map<String, String> cambiarEstado(@PathVariable String numero, @Valid @RequestBody ActualizarEstadoRequest request) {
        pedidoService.actualizarEstado(numero, request.estado());
        return Map.of("numero", numero, "estado", request.estado());
    }

    @GetMapping("/productos")
    public List<Producto> productos() {
        return productos.findAll();
    }

    @PatchMapping("/productos/{slug}")
    @Transactional
    public Producto actualizarProducto(@PathVariable String slug, @Valid @RequestBody ProductoRequest request) {
        Producto producto = productos.findBySlug(slug)
                .orElseThrow(() -> new IllegalArgumentException("Producto no encontrado"));
        producto.setPrecio(request.precio());
        producto.setStock(request.stock());
        producto.setActivo(request.activo());
        return producto;
    }

    @GetMapping("/facturas")
    public List<Factura> facturas() {
        return facturas.findAllByOrderByFechaDesc();
    }

    @GetMapping("/pagos")
    public List<Pago> pagos() {
        return pagos.findAllByOrderByCreadoEnDesc();
    }

    @GetMapping("/resumen")
    public Map<String, Object> resumen() {
        List<Pedido> todos = pedidos.findAllByOrderByCreadoEnDesc();
        int ventas = todos.stream().filter(p -> !"cancelado".equals(p.getEstado())).mapToInt(Pedido::getTotal).sum();
        long porDespachar = todos.stream().filter(p -> "pagado".equals(p.getEstado()) || "alistando".equals(p.getEstado())).count();
        int ticket = todos.isEmpty() ? 0 : ventas / todos.size();
        return Map.of(
                "pedidos", todos.size(),
                "ventas", ventas,
                "ticketPromedio", ticket,
                "porDespachar", porDespachar,
                "productos", productos.count()
        );
    }
}
