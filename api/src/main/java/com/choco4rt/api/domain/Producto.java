package com.choco4rt.api.domain;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "productos")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Producto {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, unique = true)
    private String slug;

    @Column(nullable = false)
    private String nombre;

    @Column(nullable = false)
    private String categoria;

    @Column(nullable = false)
    private Integer precio;

    @Column(nullable = false)
    private Integer stock;

    @Column(nullable = false)
    private Boolean activo;

    /** Precio anterior real, solo cuando hay una oferta vigente. */
    @Column(name = "precio_anterior")
    private Integer precioAnterior;

    /** Fecha y hora reales de cierre de la oferta. */
    @Column(name = "oferta_hasta")
    private Instant ofertaHasta;

    /** Clave de la foto real del catálogo que muestra la tienda (por ejemplo "rosa-blanca"). */
    @Column(name = "foto")
    private String foto;

    @Column(name = "creado_en", nullable = false, updatable = false)
    private Instant creadoEn;

    @PrePersist
    void antesDeGuardar() {
        if (creadoEn == null) creadoEn = Instant.now();
        if (activo == null) activo = true;
    }
}
