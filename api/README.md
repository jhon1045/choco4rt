# choco4RT API (Spring Boot)

Backend de la tienda: pedidos, facturas, clientes y pagos sobre Postgres.
Reemplaza la versión Node anterior; el contrato de la API es el mismo.

## Requisitos

- Java 21 y Maven 3.9+
- Postgres (el proyecto ya tiene una base en Neon, ver `.env`)

## Arrancar en local

```bash
cp .env.example .env        # y llenar los valores
export $(grep -v '^#' .env | xargs)
mvn spring-boot:run
```

En local sin Neon: `docker compose up -d` levanta un Postgres en el puerto 5432
y `DB_URL=jdbc:postgresql://localhost:5432/choco4rt` apunta ahí.

## Endpoints

| Método | Ruta | Quién |
| --- | --- | --- |
| GET | `/api/productos` | público |
| POST | `/api/pedidos` | público |
| GET | `/api/pedidos/{numero}` | público |
| POST | `/api/pagos/crear` | público |
| POST | `/api/pagos/wompi/eventos` | webhook |
| POST | `/api/pagos/nequi/eventos` | webhook |
| POST | `/api/auth/login` | público (limitado a 10 por minuto) |
| GET/PATCH | `/api/admin/**` | JWT con rol ADMIN |
| GET | `/actuator/health` | público |

## Seguridad aplicada

- **HTTPS**: la app corre detrás de un proxy con TLS (Render, Fly, Railway o Nginx) y
  se fuerza HSTS por cabecera, con `server.forward-headers-strategy=framework`.
- **Credenciales en variables de entorno**: no hay llaves en el código ni en el frontend.
  `.env` está fuera del control de versiones.
- **Login del panel con JWT y BCrypt**: contraseñas con BCrypt (costo 12), token HMAC
  firmado con `JWT_SECRET` (mínimo 32 caracteres, si no la app no arranca), expiración
  configurable. El panel usa `ROLE_ADMIN`.
- **Validación de entrada**: Bean Validation en cada DTO; los precios y el envío se
  recalculan en el servidor, el monto del navegador nunca se usa para cobrar.
- **Consultas parametrizadas**: JPA/Hibernate con parámetros nombrados y bloqueo
  pesimista al descontar stock; la única SQL nativa usa nombres de secuencia constantes.
- **Límite de intentos y rate limiting**: 120 peticiones por minuto por IP y 10 en el
  login, con cabecera `Retry-After`.
- **CORS cerrado**: solo los orígenes de `ALLOWED_ORIGINS`.
- **Webhooks firmados**: Wompi con SHA-256 sobre las propiedades del evento y el
  `events_secret`; Nequi con token compartido en cabecera.
- **Errores sin fugas**: el handler global devuelve mensajes controlados, sin stack traces.

## Base de datos

`src/main/resources/db/migration/V1__esquema.sql` la aplica Flyway al arrancar.
Ya está aplicada en la base de Neon del proyecto.

Tablas: `usuarios`, `clientes`, `productos`, `pedidos`, `pedido_items`, `facturas`, `pagos`.
Numeración consecutiva con las secuencias `pedido_numero_seq` (desde 1001) y
`factura_numero_seq` (desde 1).

## Despliegue

1. Subir el proyecto a un repositorio.
2. En Render/Fly/Railway: build `mvn -q package`, arranque `java -jar target/choco4rt-api-1.0.0.jar`.
3. Cargar las variables de `.env.example` en el panel del proveedor.
4. Configurar el webhook de la pasarela apuntando a `/api/pagos/...`.
5. Poner la URL del API en la tienda (`src/config.ts`, `api.baseUrl` y `api.enabled = true`).

## Pendiente

- Generar `ADMIN_PASSWORD_HASH` (BCrypt) para el usuario del panel.
- Llaves de producción de Nequi o Wompi.
- Facturación electrónica DIAN si la factura debe tener validez fiscal.
