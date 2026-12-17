package com.choco4rt.api.service;

import com.choco4rt.api.domain.Usuario;
import com.choco4rt.api.dto.LoginRequest;
import com.choco4rt.api.dto.LoginResponse;
import com.choco4rt.api.repo.UsuarioRepository;
import com.choco4rt.api.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthService(UsuarioRepository usuarios, PasswordEncoder encoder, JwtService jwt) {
        this.usuarios = usuarios;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    public LoginResponse login(LoginRequest request) {
        Usuario usuario = usuarios.findByEmail(request.email().trim().toLowerCase())
                .filter(u -> Boolean.TRUE.equals(u.getActivo()))
                .orElseThrow(() -> new CredencialesInvalidasException());

        if (!encoder.matches(request.password(), usuario.getPasswordHash())) {
            throw new CredencialesInvalidasException();
        }

        String token = jwt.generar(usuario.getEmail(), usuario.getRol());
        return new LoginResponse(token, jwt.getTtlSeconds(), usuario.getEmail());
    }

    public static class CredencialesInvalidasException extends RuntimeException {
        public CredencialesInvalidasException() {
            super("Correo o contraseña incorrectos");
        }
    }
}
