package com.choco4rt.api.service;

import com.choco4rt.api.domain.Pago;
import com.choco4rt.api.domain.Pedido;
import com.choco4rt.api.dto.CrearPagoRequest;
import com.choco4rt.api.dto.CrearPagoResponse;
import com.choco4rt.api.repo.PagoRepository;
import com.choco4rt.api.repo.PedidoRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.HexFormat;

@Service
public class PagoService {

    private static final Logger log = LoggerFactory.getLogger(PagoService.class);

    private final PagoRepository pagos;
    private final PedidoRepository pedidos;
    private final ObjectMapper mapper;
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

    private final String proveedor;
    private final String wompiPublicKey;
    private final String wompiIntegrity;
    private final String wompiEvents;
    private final String wompiCheckout;
    private final String nequiApiKey;
    private final String nequiClientId;
    private final String nequiBase;
    private final String nequiMerchant;
    private final String nequiWebhookToken;
    private final String publicSite;

    public PagoService(PagoRepository pagos, PedidoRepository pedidos, ObjectMapper mapper,
                       @Value("${app.payments.provider}") String proveedor,
                       @Value("${app.payments.wompi.public-key}") String wompiPublicKey,
                       @Value("${app.payments.wompi.integrity-secret}") String wompiIntegrity,
                       @Value("${app.payments.wompi.events-secret}") String wompiEvents,
                       @Value("${app.payments.wompi.checkout-url}") String wompiCheckout,
                       @Value("${app.payments.nequi.api-key}") String nequiApiKey,
                       @Value("${app.payments.nequi.client-id}") String nequiClientId,
                       @Value("${app.payments.nequi.api-base}") String nequiBase,
                       @Value("${app.payments.nequi.merchant-code}") String nequiMerchant,
                       @Value("${app.payments.nequi.webhook-token}") String nequiWebhookToken,
                       @Value("${app.public-site}") String publicSite) {
        this.pagos = pagos;
        this.pedidos = pedidos;
        this.mapper = mapper;
        this.proveedor = proveedor == null ? "demo" : proveedor.toLowerCase();
        this.wompiPublicKey = wompiPublicKey;
        this.wompiIntegrity = wompiIntegrity;
        this.wompiEvents = wompiEvents;
        this.wompiCheckout = wompiCheckout;
        this.nequiApiKey = nequiApiKey;
        this.nequiClientId = nequiClientId;
        this.nequiBase = nequiBase;
        this.nequiMerchant = nequiMerchant;
        this.nequiWebhookToken = nequiWebhookToken;
        this.publicSite = publicSite;
    }

    public CrearPagoResponse crear(CrearPagoRequest req) {
        String referencia = (req.referencia() == null || req.referencia().isBlank())
                ? "CH-" + System.currentTimeMillis()
                : req.referencia();

        return switch (proveedor) {
            case "wompi" -> crearWompi(referencia, req.monto());
            case "nequi" -> crearNequi(referencia, req.monto(), req.telefono());
            default -> new CrearPagoResponse("demo", referencia, null, "aprobado",
                    "Simulador: no se cobra dinero real");
        };
    }

    private CrearPagoResponse crearWompi(String referencia, int monto) {
        if (wompiPublicKey == null || wompiPublicKey.isBlank()) {
            throw new IllegalStateException("Faltan las llaves de Wompi");
        }
        long centavos = monto * 100L;
        String firma = sha256(referencia + centavos + "COP" + wompiIntegrity);
        String url = wompiCheckout
                + "?public-key=" + enc(wompiPublicKey)
                + "&currency=COP"
                + "&amount-in-cents=" + centavos
                + "&reference=" + enc(referencia)
                + "&signature:integrity=" + firma
                + "&redirect-url=" + enc(publicSite + "/pedido");
        return new CrearPagoResponse("wompi", referencia, url, "pendiente", null);
    }

    private CrearPagoResponse crearNequi(String referencia, int monto, String telefono) {
        if (nequiApiKey == null || nequiApiKey.isBlank()) {
            throw new IllegalStateException("Faltan las llaves de Nequi");
        }
        String cuerpo = """
                {
                  "RequestMessage": {
                    "RequestHeader": {
                      "Channel": "PDA",
                      "RequestDate": "%s",
                      "MessageID": "%s",
                      "ClientID": "%s",
                      "Version": "1.0"
                    },
                    "RequestBody": {
                      "any": {
                        "transferAmount": { "value": %d, "currency": "COP" },
                        "merchantCode": "%s",
                        "reference": "%s",
                        "description": "Pedido choco4RT %s",
                        "clientPhone": "%s"
                      }
                    }
                  }
                }
                """.formatted(java.time.OffsetDateTime.now(), referencia, nequiClientId,
                monto, nequiMerchant, referencia, referencia, telefono);

        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(nequiBase + "/payments/v2/-services-paymentservice-unregisteredpayment"))
                    .timeout(Duration.ofSeconds(20))
                    .header("Content-Type", "application/json")
                    .header("Authorization", "Bearer " + nequiApiKey)
                    .header("x-api-key", nequiApiKey)
                    .POST(HttpRequest.BodyPublishers.ofString(cuerpo))
                    .build();
            HttpResponse<String> respuesta = http.send(request, HttpResponse.BodyHandlers.ofString());
            boolean ok = respuesta.statusCode() >= 200 && respuesta.statusCode() < 300;
            return new CrearPagoResponse("nequi", referencia, null, ok ? "pendiente" : "rechazado",
                    ok ? "Solicitud enviada a la app del cliente" : "Nequi rechazó la solicitud (" + respuesta.statusCode() + ")");
        } catch (Exception e) {
            log.error("Error creando pago Nequi", e);
            throw new IllegalStateException("No se pudo crear el pago con Nequi");
        }
    }

    @Transactional
    public void confirmarWompi(String cuerpo, String checksum) {
        try {
            JsonNode evento = mapper.readTree(cuerpo);
            if (wompiEvents != null && !wompiEvents.isBlank()) {
                JsonNode propiedades = evento.path("signature").path("properties");
                StringBuilder crudo = new StringBuilder();
                for (JsonNode propiedad : propiedades) {
                    String[] partes = propiedad.asText().split("\\.");
                    JsonNode valor = evento;
                    for (String parte : partes) valor = valor.path(parte);
                    crudo.append(valor.asText());
                }
                crudo.append(evento.path("timestamp").asText()).append(wompiEvents);
                String esperado = sha256(crudo.toString());
                if (checksum == null || !MessageDigest.isEqual(esperado.getBytes(StandardCharsets.UTF_8), checksum.getBytes(StandardCharsets.UTF_8))) {
                    throw new IllegalStateException("Firma del evento no válida");
                }
            }
            JsonNode transaccion = evento.path("data").path("transaction");
            String referencia = transaccion.path("reference").asText(null);
            if (referencia == null) return;
            String estadoWompi = transaccion.path("status").asText("");
            String estado = switch (estadoWompi) {
                case "APPROVED" -> "aprobado";
                case "DECLINED", "ERROR", "VOIDED" -> "rechazado";
                default -> "pendiente";
            };
            String ultimos4 = transaccion.path("payment_method").path("extra").path("last_four").asText(null);
            aplicar(referencia, estado, ultimos4);
        } catch (IllegalStateException e) {
            throw e;
        } catch (Exception e) {
            throw new IllegalArgumentException("Evento de Wompi inválido");
        }
    }

    @Transactional
    public void confirmarNequi(String cuerpo, String token) {
        if (nequiWebhookToken != null && !nequiWebhookToken.isBlank()
                && !MessageDigest.isEqual(nequiWebhookToken.getBytes(StandardCharsets.UTF_8),
                String.valueOf(token).getBytes(StandardCharsets.UTF_8))) {
            throw new IllegalStateException("Token de webhook no válido");
        }
        try {
            JsonNode evento = mapper.readTree(cuerpo);
            String referencia = evento.path("reference").asText(evento.path("messageId").asText(null));
            if (referencia == null) return;
            String estadoNequi = evento.path("status").asText("").toUpperCase();
            String estado = estadoNequi.contains("APPROVED") || estadoNequi.contains("SUCCESS") ? "aprobado"
                    : estadoNequi.contains("REJECT") || estadoNequi.contains("FAIL") ? "rechazado" : "pendiente";
            aplicar(referencia, estado, null);
        } catch (IllegalStateException e) {
            throw e;
        } catch (Exception e) {
            throw new IllegalArgumentException("Evento de Nequi inválido");
        }
    }

    @Transactional
    protected void aplicar(String referencia, String estado, String ultimos4) {
        Pago pago = pagos.findByReferencia(referencia).orElse(null);
        if (pago == null) {
            log.warn("Webhook sin pago asociado: {}", referencia);
            return;
        }
        pago.setEstado(estado);
        if (ultimos4 != null) pago.setUltimos4(ultimos4);
        Pedido pedido = pago.getPedido();
        if ("aprobado".equals(estado) && "pendiente".equals(pedido.getEstado())) {
            pedido.setEstado("pagado");
        } else if ("rechazado".equals(estado)) {
            pedido.setEstado("cancelado");
        }
    }

    private static String sha256(String valor) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(valor.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException("No se pudo firmar", e);
        }
    }

    private static String enc(String valor) {
        return URLEncoder.encode(valor, StandardCharsets.UTF_8);
    }
}
