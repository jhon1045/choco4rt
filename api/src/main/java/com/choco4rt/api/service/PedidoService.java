package com.choco4rt.api.service;

import com.choco4rt.api.domain.*;
import com.choco4rt.api.dto.CrearPedidoRequest;
import com.choco4rt.api.dto.EstadoPedidoResponse;
import com.choco4rt.api.dto.ItemPedidoRequest;
import com.choco4rt.api.dto.PedidoResponse;
import com.choco4rt.api.repo.*;
import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class PedidoService {

    private static final String SQL_PEDIDO = "select nextval('pedido_numero_seq')";
    private static final String SQL_FACTURA = "select nextval('factura_numero_seq')";

    private final ClienteRepository clientes;
    private final ProductoRepository productos;
    private final PedidoRepository pedidos;
    private final FacturaRepository facturas;
    private final PagoRepository pagos;
    private final EnvioService envio;
    private final EntityManager em;

    public PedidoService(ClienteRepository clientes, ProductoRepository productos, PedidoRepository pedidos,
                         FacturaRepository facturas, PagoRepository pagos, EnvioService envio, EntityManager em) {
        this.clientes = clientes;
        this.productos = productos;
        this.pedidos = pedidos;
        this.facturas = facturas;
        this.pagos = pagos;
        this.envio = envio;
        this.em = em;
    }

    /**
     * Crea el pedido completo. Los precios y el envío se recalculan aquí:
     * el monto que llega del navegador nunca se usa para cobrar.
     */
    @Transactional
    public PedidoResponse crear(CrearPedidoRequest req) {
        Cliente cliente = clientes.findByTelefono(req.telefono().trim())
                .map(existente -> {
                    existente.setNombre(req.nombre().trim());
                    if (req.email() != null) existente.setEmail(req.email().trim());
                    if (req.ciudad() != null) existente.setCiudad(req.ciudad());
                    return existente;
                })
                .orElseGet(() -> clientes.save(Cliente.builder()
                        .nombre(req.nombre().trim())
                        .telefono(req.telefono().trim())
                        .email(req.email())
                        .ciudad(req.ciudad())
                        .build()));

        List<PedidoItem> items = new ArrayList<>();
        int subtotal = 0;

        for (ItemPedidoRequest linea : req.items()) {
            Producto producto = productos.buscarParaActualizar(linea.slug())
                    .orElseThrow(() -> new IllegalArgumentException("Producto no disponible: " + linea.slug()));
            if (!Boolean.TRUE.equals(producto.getActivo())) {
                throw new IllegalArgumentException("Producto no disponible: " + producto.getNombre());
            }
            if (producto.getStock() < linea.cantidad()) {
                throw new IllegalArgumentException("Sin stock suficiente de " + producto.getNombre()
                        + " (quedan " + producto.getStock() + ")");
            }
            producto.setStock(producto.getStock() - linea.cantidad());
            subtotal += producto.getPrecio() * linea.cantidad();
            items.add(PedidoItem.builder()
                    .producto(producto)
                    .nombre(producto.getNombre())
                    .cantidad(linea.cantidad())
                    .precioUnitario(producto.getPrecio())
                    .build());
        }

        int costoEnvio = envio.calcular(req.ciudad(), subtotal);
        int total = subtotal + costoEnvio;
        String numero = "CH-" + siguientePedido();
        String estadoPedido = "contraentrega".equals(req.metodoPago()) ? "pendiente" : "pagado";

        Pedido pedido = Pedido.builder()
                .numero(numero)
                .cliente(cliente)
                .estado(estadoPedido)
                .subtotal(subtotal)
                .envio(costoEnvio)
                .total(total)
                .metodoPago(req.metodoPago())
                .direccion(req.direccion())
                .ciudad(req.ciudad())
                .notas(req.notas())
                .referenciaPago(req.referenciaPago())
                .items(new ArrayList<>())
                .build();

        items.forEach(item -> {
            item.setPedido(pedido);
            pedido.getItems().add(item);
        });
        pedidos.save(pedido);

        String numeroFactura = "FE-" + String.format("%04d", siguienteFactura());
        int ivaIncluido = (int) Math.round(total - (total / 1.19));

        facturas.save(Factura.builder()
                .pedido(pedido)
                .numero(numeroFactura)
                .fecha(LocalDate.now())
                .subtotal(subtotal)
                .ivaIncluido(ivaIncluido)
                .total(total)
                .estado("emitida")
                .build());

        String proveedor = switch (req.metodoPago()) {
            case "contraentrega" -> "contraentrega";
            case "nequi" -> "nequi";
            default -> "wompi";
        };

        pagos.save(Pago.builder()
                .pedido(pedido)
                .referencia(req.referenciaPago())
                .proveedor(proveedor)
                .metodo(req.metodoPago())
                .monto(total)
                .estado(req.pagoEstado() == null ? "pendiente" : req.pagoEstado())
                .ultimos4(req.ultimos4())
                .build());

        return new PedidoResponse(pedido.getId(), numero, numeroFactura, subtotal, costoEnvio, ivaIncluido, total, estadoPedido);
    }

    @Transactional(readOnly = true)
    public EstadoPedidoResponse estado(String numero) {
        Pedido pedido = pedidos.findByNumero(numero)
                .orElseThrow(() -> new IllegalArgumentException("Pedido no encontrado"));
        String numeroFactura = facturas.findAllByOrderByFechaDesc().stream()
                .filter(f -> f.getPedido().getId().equals(pedido.getId()))
                .map(Factura::getNumero)
                .findFirst()
                .orElse(null);
        return new EstadoPedidoResponse(pedido.getNumero(), pedido.getEstado(), pedido.getTotal(), pedido.getCreadoEn(), numeroFactura);
    }

    @Transactional
    public void actualizarEstado(String numero, String estado) {
        Pedido pedido = pedidos.findByNumero(numero)
                .orElseThrow(() -> new IllegalArgumentException("Pedido no encontrado"));
        pedido.setEstado(estado);
    }

    /**
     * Los consecutivos salen de secuencias fijas de la base. La consulta es una
     * constante del código: no se arma con texto que venga de la petición.
     */
    private long siguientePedido() {
        return siguiente(SQL_PEDIDO);
    }

    private long siguienteFactura() {
        return siguiente(SQL_FACTURA);
    }

    private long siguiente(String consulta) {
        Object valor = em.createNativeQuery(consulta).getSingleResult();
        return ((Number) valor).longValue();
    }
}
