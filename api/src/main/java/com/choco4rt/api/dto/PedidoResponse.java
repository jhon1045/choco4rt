package com.choco4rt.api.dto;

import java.util.UUID;

public record PedidoResponse(
        UUID pedidoId,
        String numero,
        String factura,
        Integer subtotal,
        Integer envio,
        Integer ivaIncluido,
        Integer total,
        String estado
) {}
