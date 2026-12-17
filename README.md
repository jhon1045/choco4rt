# choco4RT

Tienda de chocolates de Sabaneta, Antioquia.

- `web/`: tienda y panel en React + TypeScript + Tailwind (Vite).
- `api/`: backend en Spring Boot 3 (Java 21) con Postgres.

## Arrancar en local

API:

```bash
cd api
cp .env.example .env      # llenar la base y las llaves
export $(grep -v '^#' .env | xargs)
mvn spring-boot:run
```

Tienda:

```bash
cd web
npm install
echo "VITE_API_URL=http://localhost:8080" > .env.local
npm run dev
```

## Despliegue

- API: Render, servicio Docker con el `Dockerfile` de `api/` y el `render.yaml` de la raíz.
- Tienda: Vercel, con `web/` como directorio y `VITE_API_URL` apuntando al API.

Los secretos van en variables de entorno del proveedor. Nunca en el repositorio.
