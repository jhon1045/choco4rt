package com.choco4rt.api.web;

import com.choco4rt.api.domain.Factura;
import com.choco4rt.api.domain.Pago;
import com.choco4rt.api.domain.Pedido;
import com.choco4rt.api.domain.Producto;
import com.choco4rt.api.domain.Cliente;
import com.choco4rt.api.dto.ActualizarEstadoRequest;
import com.choco4rt.api.dto.ProductoRequest;
import com.choco4rt.api.repo.FacturaRepository;
import com.choco4rt.api.repo.PagoRepository;
import com.choco4rt.api.repo.PedidoRepository;
import com.choco4rt.api.repo.ProductoRepository;
import com.choco4rt.api.repo.ClienteRepository;
import com.choco4rt.api.service.PedidoService;
import jakarta.validation.Valid;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.constraints.Pattern;

import java.util.List;
import java.util.Map;

@RestController
@Validated
@RequestMapping("/api/admin")
public class AdminController {

    private final PedidoRepository pedidos;
    private final ProductoRepository productos;
    private final FacturaRepository facturas;
    private final PagoRepository pagos;
    private final PedidoService pedidoService;
    private final ClienteRepository clientes;
    private final String proveedorPago;

    public AdminController(PedidoRepository pedidos, ProductoRepository productos, FacturaRepository facturas,
                           PagoRepository pagos, PedidoService pedidoService,
                           ClienteRepository clientes,
                           @Value("${app.payments.provider:demo}") String proveedorPago) {
        this.pedidos = pedidos;
        this.productos = productos;
        this.facturas = facturas;
        this.pagos = pagos;
        this.pedidoService = pedidoService;
        this.clientes = clientes;
        this.proveedorPago = proveedorPago;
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
    public Map<String, String> cambiarEstado(
            @PathVariable @Pattern(regexp = "^CH-[0-9]{1,10}$", message = "Número de pedido no válido") String numero,
            @Valid @RequestBody ActualizarEstadoRequest request) {
        pedidoService.actualizarEstado(numero, request.estado());
        return Map.of("numero", numero, "estado", request.estado());
    }

    /** Una oferta solo existe si el precio anterior es mayor y la fecha de cierre es futura. */
    private void validarOferta(Integer precio, Integer precioAnterior, java.time.Instant ofertaHasta) {
        if (precioAnterior == null && ofertaHasta == null) return;
        if (precioAnterior == null || ofertaHasta == null) {
            throw new IllegalArgumentException("Para publicar una oferta hacen falta el precio anterior y la fecha de cierre");
        }
        if (precioAnterior <= precio) {
            throw new IllegalArgumentException("El precio anterior tiene que ser mayor que el precio actual");
        }
        if (!ofertaHasta.isAfter(java.time.Instant.now())) {
            throw new IllegalArgumentException("La fecha de cierre de la oferta tiene que ser futura");
        }
    }

    @GetMapping("/productos")
    public List<Producto> productos() {
        return productos.findAll();
    }

    public record NuevoProductoRequest(@jakarta.validation.constraints.NotBlank @jakarta.validation.constraints.Pattern(regexp = "^[a-z0-9][a-z0-9-]{0,79}$", message = "Slug no válido") String slug,
                                       @jakarta.validation.constraints.NotBlank String nombre,
                                       @jakarta.validation.constraints.NotBlank String categoria,
                                       @jakarta.validation.constraints.NotNull @jakarta.validation.constraints.Min(0) Integer precio,
                                       @jakarta.validation.constraints.NotNull @jakarta.validation.constraints.Min(0) Integer stock,
                                       Boolean activo,
                                       String foto) {}

    @PostMapping("/productos")
    @Transactional
    public Producto crearProducto(@Valid @RequestBody NuevoProductoRequest request) {
        productos.findBySlug(request.slug()).ifPresent(existente -> {
            throw new IllegalArgumentException("Ya existe un producto con ese slug");
        });
        return productos.save(Producto.builder()
                .slug(request.slug())
                .nombre(request.nombre())
                .categoria(request.categoria())
                .precio(request.precio())
                .stock(request.stock())
                .activo(request.activo() == null || request.activo())
                .foto(request.foto())
                .build());
    }

    @PatchMapping("/productos/{slug}")
    @Transactional
    public Producto actualizarProducto(
            @PathVariable @Pattern(regexp = "^[a-z0-9][a-z0-9-]{0,79}$", message = "Slug no válido") String slug,
            @Valid @RequestBody ProductoRequest request) {
        Producto producto = productos.findBySlug(slug)
                .orElseThrow(() -> new IllegalArgumentException("Producto no encontrado"));
        validarOferta(request.precio(), request.precioAnterior(), request.ofertaHasta());
        producto.setPrecio(request.precio());
        producto.setStock(request.stock());
        producto.setActivo(request.activo());
        producto.setPrecioAnterior(request.precioAnterior());
        producto.setOfertaHasta(request.ofertaHasta());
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
                "productos", productos.findByActivoTrueOrderByCategoriaAscNombreAsc().size()
        );
    }

    public record AdminClienteDto(String nombre, String telefono, String email, String ciudad,
                                  java.time.Instant creadoEn, long pedidos, int totalComprado) {}

    @GetMapping("/clientes")
    @Transactional(readOnly = true)
    public List<AdminClienteDto> clientes() {
        Map<java.util.UUID, long[]> acumulado = new java.util.HashMap<>();
        for (Pedido pedido : pedidos.findAllByOrderByCreadoEnDesc()) {
            if (pedido.getCliente() == null) continue;
            long[] fila = acumulado.computeIfAbsent(pedido.getCliente().getId(), clave -> new long[]{0, 0});
            fila[0] = fila[0] + 1;
            if (!"cancelado".equals(pedido.getEstado())) fila[1] = fila[1] + pedido.getTotal();
        }
        return clientes.findAll().stream().map(cliente -> {
            long[] fila = acumulado.getOrDefault(cliente.getId(), new long[]{0, 0});
            return new AdminClienteDto(cliente.getNombre(), cliente.getTelefono(), cliente.getEmail(),
                    cliente.getCiudad(), cliente.getCreadoEn(), fila[0], (int) fila[1]);
        }).toList();
    }

    public record AdminIntegracionDto(String proveedor, boolean llavesReales, long pagos, long aprobados,
                                      long pendientes, long rechazados, int montoAprobado,
                                      java.time.Instant ultimoPagoEn) {}

    @GetMapping("/integraciones")
    public AdminIntegracionDto integraciones() {
        List<Pago> todos = pagos.findAllByOrderByCreadoEnDesc();
        long aprobados = todos.stream().filter(pago -> "aprobado".equals(pago.getEstado())).count();
        long pendientes = todos.stream().filter(pago -> "pendiente".equals(pago.getEstado())).count();
        long rechazados = todos.stream().filter(pago -> "rechazado".equals(pago.getEstado())).count();
        int montoAprobado = todos.stream().filter(pago -> "aprobado".equals(pago.getEstado()))
                .mapToInt(Pago::getMonto).sum();
        java.time.Instant ultimo = todos.isEmpty() ? null : todos.get(0).getCreadoEn();
        boolean llavesReales = proveedorPago != null && !"demo".equalsIgnoreCase(proveedorPago);
        return new AdminIntegracionDto(proveedorPago, llavesReales, todos.size(), aprobados, pendientes,
                rechazados, montoAprobado, ultimo);
    }
}
