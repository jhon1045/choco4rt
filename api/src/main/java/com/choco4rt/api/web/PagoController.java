package com.choco4rt.api.web;

import com.choco4rt.api.dto.CrearPagoRequest;
import com.choco4rt.api.dto.CrearPagoResponse;
import com.choco4rt.api.service.PagoService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/pagos")
public class PagoController {

    private final PagoService pagos;

    public PagoController(PagoService pagos) {
        this.pagos = pagos;
    }

    @PostMapping("/crear")
    public CrearPagoResponse crear(@Valid @RequestBody CrearPagoRequest request) {
        return pagos.crear(request);
    }

    @PostMapping("/wompi/eventos")
    public ResponseEntity<Void> eventoWompi(@RequestBody String cuerpo,
                                            @RequestHeader(value = "X-Event-Checksum", required = false) String checksum) {
        pagos.confirmarWompi(cuerpo, checksum);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/nequi/eventos")
    public ResponseEntity<Void> eventoNequi(@RequestBody String cuerpo,
                                            @RequestHeader(value = "X-Webhook-Token", required = false) String token) {
        pagos.confirmarNequi(cuerpo, token);
        return ResponseEntity.ok().build();
    }
}
