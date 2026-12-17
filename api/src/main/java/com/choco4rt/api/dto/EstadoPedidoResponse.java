package com.choco4rt.api.dto;

import java.time.Instant;

public record EstadoPedidoResponse(String numero, String estado, Integer total, Instant creadoEn, String factura) {}
