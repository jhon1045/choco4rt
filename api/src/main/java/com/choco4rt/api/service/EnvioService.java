package com.choco4rt.api.service;

import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class EnvioService {

    private static final int ENVIO_GRATIS_DESDE = 120_000;
    private static final Map<String, Integer> TARIFAS = Map.of(
            "Sabaneta", 6_000,
            "Envigado", 9_000,
            "Itagüí", 9_000,
            "La Estrella", 9_000,
            "Medellín", 9_000,
            "Caldas", 12_000
    );

    public int calcular(String ciudad, int subtotal) {
        if (ciudad == null) return 14_000;
        if (ciudad.equalsIgnoreCase("Recoger en Sabaneta")) return 0;
        if (subtotal >= ENVIO_GRATIS_DESDE) return 0;
        return TARIFAS.getOrDefault(ciudad, 14_000);
    }
}
