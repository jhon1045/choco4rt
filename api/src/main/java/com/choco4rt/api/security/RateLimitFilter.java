package com.choco4rt.api.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Límite de peticiones por IP, con cupos distintos según lo que se esté pidiendo.
 * El login es el más estricto para frenar fuerza bruta; crear pedidos y pagos
 * también tiene su propio cupo para que nadie inunde la base de datos.
 */
@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private record Cupo(int peticiones, long ventanaMs) {}

    private static final Cupo LOGIN = new Cupo(10, 60_000);
    private static final Cupo ESCRITURA = new Cupo(30, 60_000);
    private static final Cupo GENERAL = new Cupo(180, 60_000);
    private static final int MAX_LLAVES = 10_000;

    private final Map<String, long[]> ventanas = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            chain.doFilter(request, response);
            return;
        }

        Cupo cupo = cupoDe(request);
        String llave = cupoNombre(cupo) + "|" + ipDe(request);
        long ahora = System.currentTimeMillis();

        long[] ventana = ventanas.compute(llave, (clave, valor) -> {
            if (valor == null || ahora - valor[0] > cupo.ventanaMs()) {
                return new long[]{ahora, 1};
            }
            valor[1]++;
            return valor;
        });

        int restantes = Math.max(0, cupo.peticiones() - (int) ventana[1]);
        response.setHeader("X-RateLimit-Limit", String.valueOf(cupo.peticiones()));
        response.setHeader("X-RateLimit-Remaining", String.valueOf(restantes));

        if (ventana[1] > cupo.peticiones()) {
            long segundos = Math.max(1, (cupo.ventanaMs() - (ahora - ventana[0])) / 1000);
            response.setStatus(429);
            response.setContentType("application/json");
            response.setCharacterEncoding("UTF-8");
            response.setHeader("Retry-After", String.valueOf(segundos));
            response.getWriter().write("{\"error\":\"Demasiadas peticiones, espera unos segundos\"}");
            return;
        }

        if (ventanas.size() > MAX_LLAVES) {
            ventanas.entrySet().removeIf(entrada -> ahora - entrada.getValue()[0] > 60_000);
        }

        chain.doFilter(request, response);
    }

    private Cupo cupoDe(HttpServletRequest request) {
        String uri = request.getRequestURI();
        if (uri.startsWith("/api/auth/login")) return LOGIN;
        boolean escribe = "POST".equalsIgnoreCase(request.getMethod()) || "PATCH".equalsIgnoreCase(request.getMethod());
        if (escribe && (uri.startsWith("/api/pedidos") || uri.startsWith("/api/pagos/crear"))) return ESCRITURA;
        return GENERAL;
    }

    private String cupoNombre(Cupo cupo) {
        if (cupo == LOGIN) return "login";
        if (cupo == ESCRITURA) return "escritura";
        return "general";
    }

    /**
     * IP del cliente detrás del proxy de Render. Se toma la última dirección de
     * X-Forwarded-For, que es la que agrega el proxy; las anteriores las puede
     * escribir el cliente para intentar saltarse el límite.
     */
    public static String ipDe(HttpServletRequest request) {
        String reenviada = request.getHeader("X-Forwarded-For");
        if (reenviada != null && !reenviada.isBlank()) {
            String[] partes = reenviada.split(",");
            for (int i = partes.length - 1; i >= 0; i--) {
                String ip = partes[i].trim();
                if (!ip.isEmpty()) return ip;
            }
        }
        return request.getRemoteAddr();
    }
}
