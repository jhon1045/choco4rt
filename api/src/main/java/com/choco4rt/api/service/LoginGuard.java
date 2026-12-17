package com.choco4rt.api.service;

import org.springframework.stereotype.Service;

import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Frena la fuerza bruta contra el login: cuenta los intentos fallidos por correo
 * y por IP, y bloquea un rato cuando se pasa del cupo. Un login correcto limpia
 * la cuenta. El estado vive en memoria, así que un reinicio del servicio lo borra.
 */
@Service
public class LoginGuard {

    private static final int FALLOS_POR_CORREO = 5;
    private static final int FALLOS_POR_IP = 20;
    private static final long BLOQUEO_MS = 15 * 60_000L;
    private static final int MAX_LLAVES = 20_000;

    /** llave -> {fallos, instante hasta el que está bloqueado} */
    private final Map<String, long[]> estado = new ConcurrentHashMap<>();

    public long bloqueoSegundos(String email, String ip) {
        long ahora = System.currentTimeMillis();
        return Math.max(bloqueo("email:" + normalizar(email), ahora), bloqueo("ip:" + ip, ahora));
    }

    private long bloqueo(String llave, long ahora) {
        long[] fila = estado.get(llave);
        if (fila == null) return 0;
        long restante = fila[1] - ahora;
        return restante > 0 ? (restante + 999) / 1000 : 0;
    }

    public void fallo(String email, String ip) {
        if (estado.size() > MAX_LLAVES) limpiar();
        cuenta("email:" + normalizar(email), FALLOS_POR_CORREO);
        cuenta("ip:" + ip, FALLOS_POR_IP);
    }

    private void cuenta(String llave, int limite) {
        long ahora = System.currentTimeMillis();
        estado.compute(llave, (clave, fila) -> {
            if (fila == null || (fila[1] > 0 && fila[1] < ahora)) {
                return new long[]{1, 0};
            }
            long fallos = fila[0] + 1;
            return new long[]{fallos, fallos >= limite ? ahora + BLOQUEO_MS : 0};
        });
    }

    public void exito(String email, String ip) {
        estado.remove("email:" + normalizar(email));
        estado.remove("ip:" + ip);
    }

    private void limpiar() {
        long ahora = System.currentTimeMillis();
        estado.entrySet().removeIf(entrada -> entrada.getValue()[1] > 0 && entrada.getValue()[1] < ahora);
    }

    private String normalizar(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }
}
