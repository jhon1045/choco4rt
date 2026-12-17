package com.choco4rt.api.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CrearPagoRequest(
        @Min(value = 1000, message = "El monto mínimo es 1000") Integer monto,
        @NotBlank @Pattern(regexp = "^[0-9]{10}$", message = "Celular de 10 dígitos") String telefono,
        @Size(max = 80) String referencia
) {}
