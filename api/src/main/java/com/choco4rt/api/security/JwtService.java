package com.choco4rt.api.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Firma y valida los tokens del panel.
 *
 * Cada token lleva emisor, audiencia, identificador único (jti) y tipo, así que
 * un token de otra aplicación o de otro tipo no sirve acá. Los tokens que se
 * cierran de sesión quedan en una lista negra hasta que vencen solos.
 */
@Service
public class JwtService {

    private static final String EMISOR = "choco4rt-api";
    private static final String AUDIENCIA = "choco4rt-panel";
    private static final String TIPO = "access";

    private final SecretKey key;
    private final long ttlMinutes;
    /** jti -> instante en que el token deja de existir por su propia fecha. */
    private final Map<String, Instant> cerrados = new ConcurrentHashMap<>();

    public JwtService(@Value("${app.jwt.secret}") String secret,
                      @Value("${app.jwt.ttl-minutes}") long ttlMinutes) {
        byte[] bytes = secret == null ? new byte[0] : secret.getBytes(StandardCharsets.UTF_8);
        if (bytes.length < 32) {
            throw new IllegalStateException("JWT_SECRET debe tener al menos 32 caracteres");
        }
        this.key = Keys.hmacShaKeyFor(bytes);
        this.ttlMinutes = Math.max(5, ttlMinutes);
    }

    public String generar(String email, String rol) {
        Instant ahora = Instant.now();
        return Jwts.builder()
                .id(UUID.randomUUID().toString())
                .issuer(EMISOR)
                .audience().add(AUDIENCIA).and()
                .subject(email)
                .claim("rol", rol)
                .claim("typ", TIPO)
                .issuedAt(Date.from(ahora))
                .notBefore(Date.from(ahora))
                .expiration(Date.from(ahora.plus(Duration.ofMinutes(ttlMinutes))))
                .signWith(key, Jwts.SIG.HS256)
                .compact();
    }

    public Optional<Claims> validar(String token) {
        if (token == null || token.isBlank()) return Optional.empty();
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(key)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            if (!EMISOR.equals(claims.getIssuer())) return Optional.empty();
            if (claims.getAudience() == null || !claims.getAudience().contains(AUDIENCIA)) return Optional.empty();
            if (!TIPO.equals(claims.get("typ", String.class))) return Optional.empty();
            String jti = claims.getId();
            if (jti == null || cerrados.containsKey(jti)) return Optional.empty();
            return Optional.of(claims);
        } catch (JwtException | IllegalArgumentException e) {
            return Optional.empty();
        }
    }

    /** Cierra la sesión del token: su jti queda bloqueado hasta la fecha de vencimiento. */
    public void cerrar(Claims claims) {
        if (claims == null || claims.getId() == null || claims.getExpiration() == null) return;
        limpiar();
        cerrados.put(claims.getId(), claims.getExpiration().toInstant());
    }

    private void limpiar() {
        if (cerrados.size() < 500) return;
        Instant ahora = Instant.now();
        cerrados.entrySet().removeIf(entrada -> entrada.getValue().isBefore(ahora));
    }

    public long getTtlSeconds() {
        return ttlMinutes * 60;
    }
}
