package com.choco4rt.api.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;

public record ProductoRequest(@NotNull @Min(0) Integer precio,
                              @NotNull @Min(0) Integer stock,
                              @NotNull Boolean activo,
                              Integer precioAnterior,
                              Instant ofertaHasta) {}
