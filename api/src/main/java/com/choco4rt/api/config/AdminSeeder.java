package com.choco4rt.api.config;

import com.choco4rt.api.domain.Usuario;
import com.choco4rt.api.repo.UsuarioRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Crea el usuario del panel si no existe. Se guarda solo el hash BCrypt,
 * que llega por variable de entorno; nunca se guarda la clave en texto.
 */
@Component
public class AdminSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminSeeder.class);

    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;
    private final String email;
    private final String passwordHash;
    private final String passwordPlano;

    public AdminSeeder(UsuarioRepository usuarios, PasswordEncoder encoder,
                       @Value("${app.admin.email}") String email,
                       @Value("${app.admin.password-hash}") String passwordHash,
                       @Value("${app.admin.password:}") String passwordPlano) {
        this.usuarios = usuarios;
        this.encoder = encoder;
        this.email = email;
        this.passwordHash = passwordHash;
        this.passwordPlano = passwordPlano;
    }

    @Override
    public void run(String... args) {
        final String hash = (passwordHash != null && !passwordHash.isBlank())
                ? passwordHash
                : (passwordPlano != null && !passwordPlano.isBlank() ? encoder.encode(passwordPlano) : null);

        if (email == null || email.isBlank() || hash == null) {
            log.warn("Sin ADMIN_EMAIL y contraseña: el panel no tiene usuario creado");
            return;
        }

        usuarios.findByEmail(email).ifPresentOrElse(
                existente -> {
                    // La clave del panel vive en la variable de entorno: si cambia, manda ella.
                    if (passwordPlano != null && !passwordPlano.isBlank()) {
                        existente.setPasswordHash(encoder.encode(passwordPlano));
                        existente.setActivo(true);
                        usuarios.save(existente);
                        log.info("Clave del panel sincronizada desde ADMIN_PASSWORD: {}", email);
                    } else {
                        log.info("Usuario del panel ya existe: {}", email);
                    }
                },
                () -> {
                    usuarios.save(Usuario.builder()
                            .email(email)
                            .passwordHash(hash)
                            .rol("ADMIN")
                            .activo(true)
                            .build());
                    log.info("Usuario del panel creado: {}", email);
                });
    }
}
