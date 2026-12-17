package com.choco4rt.api.web;

import com.choco4rt.api.dto.LoginRequest;
import com.choco4rt.api.dto.LoginResponse;
import com.choco4rt.api.security.RateLimitFilter;
import com.choco4rt.api.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService auth;

    public AuthController(AuthService auth) {
        this.auth = auth;
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request, HttpServletRequest http) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(auth.login(request, RateLimitFilter.ipDe(http)));
    }

    /** Cambia un token que sigue vigente por uno nuevo, sin volver a pedir la clave. */
    @PostMapping("/refresh")
    public ResponseEntity<LoginResponse> refrescar(@RequestHeader("Authorization") String authorization) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(auth.refrescar(authorization));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> cerrar(@RequestHeader("Authorization") String authorization) {
        auth.cerrarSesion(authorization);
        return ResponseEntity.noContent().cacheControl(CacheControl.noStore()).build();
    }
}
