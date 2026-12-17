# choco4RT

Tienda en línea y panel de administración de **choco4RT**, chocolatería artesanal de Sabaneta, Antioquia. Corazones, rosas, fresas y cajas personalizadas, con carrito real, checkout, factura y un panel para manejar pedidos, productos y pagos.

| | |
| --- | --- |
| **Tienda en vivo** | <https://choco4rt-web.onrender.com> |
| **API** | <https://choco4rt-api.onrender.com> |
| **Panel** | <https://choco4rt-web.onrender.com/admin> |
| **Repositorio** | <https://github.com/jhon1045/choco4rt> |

> El API corre en el plan gratuito de Render. Si lleva un rato sin visitas se duerme y la primera petición puede tardar hasta dos minutos en responder; después va normal.

## Capturas

Tomadas del sitio en vivo el 17 de diciembre de 2026.

![Portada en escritorio](docs/capturas/01-tienda-escritorio.jpg)

| Catálogo | Carrito en escritorio |
| --- | --- |
| ![Catálogo](docs/capturas/03-catalogo.jpg) | ![Carrito](docs/capturas/04-carrito.jpg) |

| Portada en celular | Carrito en celular |
| --- | --- |
| ![Portada en celular](docs/capturas/02-tienda-celular.jpg) | ![Carrito en celular](docs/capturas/08-carrito-celular.jpg) |

![Bloque de cajas personalizadas](docs/capturas/06-bloque-cajas-personalizadas.jpg)

| Login del panel | Panel: resumen operativo |
| --- | --- |
| ![Login del panel](docs/capturas/05-panel-login.jpg) | ![Panel del administrador](docs/capturas/07-panel-escritorio.jpg) |

## Qué incluye

**Tienda**

- Portada con banner, franja de beneficios, favoritos de la temporada (15 productos publicados, en 3 filas de 5 en escritorio) y bloque de cajas personalizadas con enlace directo a WhatsApp.
- El catálogo sale de la base de datos: los productos que se crean desde el panel aparecen en la tienda con su precio y su stock, sin tocar código.
- Catálogo con buscador y filtros por categoría, y ficha de producto en ventana modal.
- Carrito real: cantidades, quitar líneas, selector de ciudad de entrega, envío gratis desde $ 120.000, resumen con subtotal, envío y total.
- Carrito en el celular con su propio diseño: sin el encabezado de la tienda, lista a todo el ancho con un margen de 12 px a cada lado, sugerencia de compra en una sola línea y una única barra fija abajo con el total y el botón **Finalizar pedido**.
- En escritorio el resumen del pedido queda fijo dentro de su columna al hacer scroll, sin taparse con el resto del contenido.
- Checkout con datos del cliente, dirección, método de pago y confirmación con factura.
- Diseño responsive propio, sin plantilla: escritorio, tablet y celular.

**Panel de administración** (`/admin`, protegido con JWT)

- Barra lateral en escritorio y cabecera con barra inferior en el celular.
- Resumen operativo con cuatro indicadores calculados desde la base de datos: Pedidos hoy, Ventas del día, Por despachar y Stock bajo, más los pedidos recientes y los cinco productos con menos stock.
- Pedidos: listado, detalle y cambio de estado.
- Precios e inventario: precio, stock, activo, precio anterior y fecha de cierre de la oferta.
- **Nuevo producto** (botón en la versión de escritorio): formulario que guarda en la base con `POST /api/admin/productos`. Pide nombre, categoría, precio, stock, foto elegida entre las fotos reales del catálogo y si se publica en la tienda; al crearlo aparece de una vez en el catálogo.
- Clientes, facturas, pagos, base de datos e integraciones.

**API**

- REST sobre PostgreSQL, con migraciones Flyway, validación de entrada, límite de peticiones, CORS cerrado y webhooks de pago firmados.

## Stack

| Capa | Tecnología |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, React Router |
| Backend | Java 21, Spring Boot 3, Spring Security, Spring Data JPA, Flyway, Bean Validation |
| Base de datos | PostgreSQL (Neon en producción) |
| Despliegue | Render: sitio estático para la tienda y servicio Docker para el API |
| Detalles de UI | Material Symbols, tipografías Instrument Sans, Alata y Fraunces |

## Estructura

```
.
├── api/                        Backend Spring Boot (Java 21)
│   ├── src/main/java/com/choco4rt/api/
│   │   ├── config/             Seguridad, CORS, creación del usuario del panel
│   │   ├── domain/             Entidades JPA: producto, pedido, factura, pago, cliente
│   │   ├── dto/                Contratos de entrada y salida
│   │   ├── repo/               Repositorios Spring Data
│   │   ├── security/           JWT, filtro de autenticación, límite de peticiones
│   │   ├── service/            Reglas de negocio: pedidos, pagos, envíos, auth
│   │   └── web/                Controladores REST
│   ├── src/main/resources/
│   │   ├── application.yml     Configuración por variables de entorno
│   │   └── db/migration/       Migraciones Flyway (esquema y ofertas)
│   ├── Dockerfile              Build en dos etapas, corre como usuario sin privilegios
│   └── docker-compose.yml      Postgres local para desarrollo
├── web/                        Frontend React + TypeScript
│   ├── src/
│   │   ├── pages/              Portada, catálogo, carrito, checkout, panel
│   │   ├── photos/             Fotos de producto del taller
│   │   ├── store.tsx           Estado del carrito y del catálogo
│   │   ├── config.ts           Datos del negocio y configuración de pagos
│   │   └── styles.css          Estilos y sistema de diseño
│   └── vite.config.ts
├── docs/capturas/              Capturas usadas en este README
├── render.yaml                 Definición del servicio del API en Render
└── README.md
```

## Cómo correrlo en local

### Requisitos

- Java 21 y Maven 3.9 o superior
- Node 20 o superior
- PostgreSQL 16 (o Docker para levantarlo con el `docker-compose.yml` del API)

### 1. Base de datos

Con Docker, desde `api/`:

```bash
docker compose up -d
```

Eso levanta un Postgres en `localhost:5432` con la base `choco4rt`. Si ya tienes un Postgres propio, crea la base y apunta `DB_URL` ahí.

### 2. API

```bash
cd api
cp .env.example .env      # llena DB_URL, DB_USER, DB_PASSWORD y JWT_SECRET
export $(grep -v '^#' .env | xargs)
mvn spring-boot:run
```

Queda en <http://localhost:8080>. Flyway crea el esquema al arrancar y el usuario del panel se crea con `ADMIN_EMAIL` y `ADMIN_PASSWORD_HASH`. La salud del servicio está en `/actuator/health`.

Detalles del backend, tabla de endpoints y notas de seguridad: [`api/README.md`](api/README.md).

### 3. Tienda

```bash
cd web
npm install
echo "VITE_API_URL=http://localhost:8080" > .env.local
npm run dev
```

Abre <http://localhost:5173>. El panel queda en `/admin`.

Para compilar la versión de producción:

```bash
npm run build     # deja el resultado en web/dist
```

## Variables de entorno

Nada de esto va en el repositorio. Los archivos `.env.example` de `api/` y `web/` traen la lista completa con valores vacíos.

**Backend** (`api/.env`)

| Variable | Para qué |
| --- | --- |
| `DB_URL` | Cadena JDBC del Postgres |
| `DB_USER`, `DB_PASSWORD` | Credenciales de la base |
| `DB_POOL` | Tamaño del pool de conexiones (opcional, por defecto 8) |
| `JWT_SECRET` | Llave HMAC del token del panel, mínimo 32 caracteres |
| `JWT_TTL_MINUTES` | Vigencia del token en minutos (por defecto 120) |
| `ADMIN_EMAIL` | Correo del usuario del panel |
| `ADMIN_PASSWORD_HASH` | Hash BCrypt de la clave del panel (nunca la clave en texto) |
| `ALLOWED_ORIGINS` | Orígenes permitidos por CORS, separados por coma |
| `PUBLIC_SITE` | URL pública de la tienda, para los enlaces de regreso |
| `PAYMENT_PROVIDER` | `demo`, `nequi` o `wompi` |
| `WOMPI_PUBLIC_KEY`, `WOMPI_INTEGRITY_SECRET`, `WOMPI_EVENTS_SECRET` | Llaves de Wompi |
| `NEQUI_CLIENT_ID`, `NEQUI_CLIENT_SECRET`, `NEQUI_API_KEY`, `NEQUI_MERCHANT_CODE`, `NEQUI_WEBHOOK_TOKEN` | Llaves de Nequi |
| `PORT` | Puerto del servicio (por defecto 8080) |

**Frontend** (`web/.env.local`)

| Variable | Para qué |
| --- | --- |
| `VITE_API_URL` | URL base del API. Sin esta variable la tienda usa los datos de ejemplo locales. |

## API

Todas las rutas devuelven JSON. Las de administración piden `Authorization: Bearer <token>`.

| Método | Ruta | Quién |
| --- | --- | --- |
| GET | `/api/productos` | público |
| POST | `/api/pedidos` | público |
| GET | `/api/pedidos/{numero}` | público |
| POST | `/api/pagos/crear` | público |
| POST | `/api/pagos/wompi/eventos` | webhook de Wompi |
| POST | `/api/pagos/nequi/eventos` | webhook de Nequi |
| POST | `/api/auth/login` | público, limitado a 10 intentos por minuto |
| GET | `/api/admin/pedidos` | JWT, rol ADMIN |
| PATCH | `/api/admin/pedidos/{numero}/estado` | JWT, rol ADMIN |
| GET | `/api/admin/productos` | JWT, rol ADMIN |
| POST | `/api/admin/productos` | JWT, rol ADMIN, crea producto desde el panel |
| PATCH | `/api/admin/productos/{slug}` | JWT, rol ADMIN |
| GET | `/api/admin/facturas` | JWT, rol ADMIN |
| GET | `/api/admin/pagos` | JWT, rol ADMIN |
| GET | `/api/admin/clientes` | JWT, rol ADMIN |
| GET | `/api/admin/resumen` | JWT, rol ADMIN |
| GET | `/api/admin/integraciones` | JWT, rol ADMIN |
| GET | `/actuator/health` | público |

Los precios y el costo de envío se recalculan en el servidor al crear el pedido: el monto que llega del navegador nunca se usa para cobrar.

## Despliegue

**Base de datos.** PostgreSQL en Neon. Las migraciones de `api/src/main/resources/db/migration` se aplican solas al arrancar el API.

**API.** Servicio web de Render con el `Dockerfile` de `api/` (Java 21, build en dos etapas, corre con usuario sin privilegios). El `render.yaml` de la raíz ya trae la definición: `rootDir: api`, salud en `/actuator/health`, despliegue automático desde la rama `main`. Las variables sensibles se cargan en el panel de Render, no en el repositorio.

**Tienda.** Sitio estático de Render apuntando a `web/`, con `npm ci && npm run build` y `dist` como carpeta publicada. La URL del API entra por `VITE_API_URL`. Los assets llevan hash en el nombre y el HTML se sirve con `s-maxage=300`, así que después de un despliegue puede tardar hasta cinco minutos en verse el cambio.

## Seguridad

- HTTPS y HSTS en el borde, con `server.forward-headers-strategy=framework` para leer bien el esquema detrás del proxy.
- Credenciales solo en variables de entorno. El repositorio no tiene llaves, tokens ni `.env` reales.
- Login del panel con JWT firmado (emisor, audiencia, identificador y vencimiento) y contraseñas en BCrypt costo 12. El panel exige rol ADMIN en cada ruta y la sesión se renueva o se cierra desde el panel.
- Bloqueo de fuerza bruta: 5 intentos fallidos por correo o 20 por IP bloquean el login 15 minutos.
- Validación de entrada con Bean Validation en cada DTO y en los parámetros de ruta; errores controlados, sin trazas ni mensajes internos hacia el cliente.
- Consultas por JPA con parámetros y bloqueo pesimista al descontar stock; las dos SQL nativas son constantes del código.
- Límite de 180 peticiones por minuto por IP, 10 en el login y 30 en pedidos y pagos, con `Retry-After`.
- CORS cerrado a los orígenes de `ALLOWED_ORIGINS`, con métodos y cabeceras explícitos y sin cookies.
- Cabeceras de seguridad en el API (HSTS, CSP sin contenido, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) y en el sitio publicado.
- Webhooks de pago con firma: SHA-256 en Wompi y token compartido en Nequi.

## Estado del proyecto

Lo que está funcionando: tienda, catálogo, carrito, checkout, pedidos, factura, panel con sus secciones y API con base de datos real.

Lo que falta o está en modo de prueba:

- **Pagos en modo demo.** La pasarela está simulada: no cobra dinero real. Falta vincular Nequi Negocios o Wompi, cargar las llaves de producción y configurar los webhooks.
- **Datos de ejemplo.** Los precios, pesos, costos de envío y el NIT de la factura son de referencia; el perfil de la marca no publica precios. Se cargan los reales desde el panel.
- **Factura sin validez fiscal.** No es factura electrónica ni está radicada ante la DIAN.
- **Pedidos de prueba.** Los pedidos CH-1005 a CH-1008 son pruebas de la integración y siguen en la base.
- **Productos de prueba.** Tres productos creados para probar el panel (`prueba-panel`, `prueba-panel-2` y `caja-de-prueba-del-panel-3`) siguen en la base, apagados: no se ven en la tienda ni cuentan como stock.
- **Nuevo producto solo en escritorio.** En el celular el botón todavía no aparece; el formulario existe, falta el acceso desde la barra inferior.
- **Cambio de contraseña del panel.** Se hace por la variable `ADMIN_PASSWORD_HASH`; no hay pantalla de autoservicio.

## Créditos

Fotos de producto del taller de choco4RT. Código hecho para el negocio; no se distribuye con licencia abierta.
