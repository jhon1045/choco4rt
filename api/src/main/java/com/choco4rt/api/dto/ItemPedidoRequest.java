package com.choco4rt.api.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record ItemPedidoRequest(
        @NotBlank String slug,
        @Min(value = 1, message = "La cantidad mínima es 1") Integer cantidad
) {}
