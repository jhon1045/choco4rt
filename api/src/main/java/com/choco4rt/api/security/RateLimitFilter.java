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
 * Límite de peticiones por IP en ventana fija de un minuto.
 * El login es más estricto para frenar ataques de fuerza bruta.
 */
@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private static final int LIMITE_GENERAL = 120;
    private static final int LIMITE_LOGIN = 10;
    private static final long VENTANA_MS = 60_000;

    private final Map<String, long[]> ventanas = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String ip = ipDe(request);
        int limite = request.getRequestURI().startsWith("/api/auth/login") ? LIMITE_LOGIN : LIMITE_GENERAL;

        long ahora = System.currentTimeMillis();
        long[] ventana = ventanas.compute(ip, (clave, valor) -> {
            if (valor == null || ahora - valor[0] > VENTANA_MS) {
                return new long[]{ahora, 1};
            }
            valor[1]++;
            return valor;
        });

        if (ventana[1] > limite) {
            response.setStatus(429);
            response.setContentType("application/json");
            response.setHeader("Retry-After", "60");
            response.getWriter().write("{\"error\":\"Demasiadas peticiones, intenta en un minuto\"}");
            return;
        }

        if (ventanas.size() > 10_000) {
            ventanas.clear();
        }

        chain.doFilter(request, response);
    }

    private String ipDe(HttpServletRequest request) {
        String reenviada = request.getHeader("X-Forwarded-For");
        if (reenviada != null && !reenviada.isBlank()) {
            return reenviada.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
