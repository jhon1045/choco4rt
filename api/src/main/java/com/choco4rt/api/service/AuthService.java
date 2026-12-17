package com.choco4rt.api.service;

import com.choco4rt.api.domain.Usuario;
import com.choco4rt.api.dto.LoginRequest;
import com.choco4rt.api.dto.LoginResponse;
import com.choco4rt.api.repo.UsuarioRepository;
import com.choco4rt.api.security.JwtService;
import io.jsonwebtoken.Claims;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Locale;
import java.util.Optional;
import java.util.UUID;

@Service
public class AuthService {

    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final LoginGuard guard;
    /**
     * Hash de relleno: cuando el correo no existe se compara igual contra este
     * hash, para que responder tarde o temprano no delate qué correos existen.
     */
    private final String hashRelleno;

    public AuthService(UsuarioRepository usuarios, PasswordEncoder encoder, JwtService jwt, LoginGuard guard) {
        this.usuarios = usuarios;
        this.encoder = encoder;
        this.jwt = jwt;
        this.guard = guard;
        this.hashRelleno = encoder.encode("relleno-" + UUID.randomUUID());
    }

    public LoginResponse login(LoginRequest request, String ip) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);

        long bloqueo = guard.bloqueoSegundos(email, ip);
        if (bloqueo > 0) {
            throw new DemasiadosIntentosException(bloqueo);
        }

        Optional<Usuario> encontrado = usuarios.findByEmail(email)
                .filter(usuario -> Boolean.TRUE.equals(usuario.getActivo()));

        if (encontrado.isEmpty()) {
            encoder.matches(request.password(), hashRelleno);
            guard.fallo(email, ip);
            throw new CredencialesInvalidasException();
        }

        Usuario usuario = encontrado.get();
        if (!encoder.matches(request.password(), usuario.getPasswordHash())) {
            guard.fallo(email, ip);
            throw new CredencialesInvalidasException();
        }

        guard.exito(email, ip);
        return sesion(usuario.getEmail(), usuario.getRol());
    }

    /** Renueva el token de una sesión que sigue abierta. */
    public LoginResponse refrescar(String authorization) {
        Claims claims = jwt.validar(tokenDe(authorization))
                .orElseThrow(() -> new CredencialesInvalidasException());
        return sesion(claims.getSubject(), claims.get("rol", String.class));
    }

    /** Cierra la sesión: el token actual queda en la lista negra hasta que venza. */
    public void cerrarSesion(String authorization) {
        jwt.validar(tokenDe(authorization)).ifPresent(jwt::cerrar);
    }

    private LoginResponse sesion(String email, String rol) {
        String token = jwt.generar(email, rol == null ? "ADMIN" : rol);
        return new LoginResponse(token, jwt.getTtlSeconds(), email);
    }

    private String tokenDe(String authorization) {
        if (authorization == null || !authorization.startsWith("Bearer ")) {
            throw new CredencialesInvalidasException();
        }
        return authorization.substring(7).trim();
    }

    public static class CredencialesInvalidasException extends RuntimeException {
        public CredencialesInvalidasException() {
            super("Correo o contraseña incorrectos");
        }
    }

    public static class DemasiadosIntentosException extends RuntimeException {
        private final long segundos;

        public DemasiadosIntentosException(long segundos) {
            super("Demasiados intentos fallidos. Espera " + ((segundos + 59) / 60) + " minutos y vuelve a intentar");
            this.segundos = segundos;
        }

        public long getSegundos() {
            return segundos;
        }
    }
}
