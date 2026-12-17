package com.choco4rt.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record ActualizarEstadoRequest(
        @NotBlank @Pattern(regexp = "pendiente|pagado|alistando|enviado|entregado|cancelado") String estado
) {}
