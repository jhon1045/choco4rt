package com.choco4rt.api.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

public record CrearPedidoRequest(
        @NotBlank @Size(min = 3, max = 120) String nombre,
        @NotBlank @Pattern(regexp = "^[0-9+()\\-\\s]{7,20}$", message = "Teléfono no válido") String telefono,
        @Email @Size(max = 160) String email,
        @NotBlank @Size(min = 6, max = 200) String direccion,
        @NotBlank @Size(max = 80) String ciudad,
        @Size(max = 400) String notas,
        @NotBlank @Pattern(regexp = "tarjeta|nequi|contraentrega") String metodoPago,
        @NotEmpty @Valid List<ItemPedidoRequest> items,
        @Size(max = 80) String referenciaPago,
        @Pattern(regexp = "aprobado|pendiente|rechazado") String pagoEstado,
        @Size(max = 4) String ultimos4
) {}
