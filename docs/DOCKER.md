# Docker

El proyecto incluye configuración Docker optimizada para producción.

## Archivos de Configuración

```
├── Dockerfile           # Build multi-stage para producción
├── docker-compose.yml   # Orquestación de servicios
└── .dockerignore        # Archivos excluidos del build
```

## Build de Producción

### 1. Build de la Imagen

```bash
docker build -t my-app .
```

### 2. Ejecutar el Contenedor

```bash
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_API_URL=https://api.example.com \
  -e AUTH_API_URL=https://api.example.com \
  my-app
```

## Docker Compose

### Producción

```bash
# Iniciar en producción
docker compose up -d

# Ver logs
docker compose logs -f

# Detener
docker compose down
```

### Desarrollo (con hot reload)

```bash
# Iniciar en modo desarrollo
docker compose --profile dev up

# El código se monta como volumen, los cambios se reflejan automáticamente
```

## Variables de Entorno

Crear un archivo `.env` para Docker:

```env
# API Backend
NEXT_PUBLIC_API_URL=https://api.example.com
AUTH_API_URL=https://api.example.com

# URL del sitio
NEXT_PUBLIC_BASE_URL=https://example.com

# Node environment
NODE_ENV=production
```

## Dockerfile Explicado

```dockerfile
# 1. Base - Node 20 Alpine con pnpm
FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@latest --activate

# 2. Dependencies - Instalar dependencias
FROM base AS deps
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# 3. Builder - Build de Next.js
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm build

# 4. Runner - Imagen final mínima
FROM base AS runner
ENV NODE_ENV=production

# Usuario no-root para seguridad
RUN addgroup --system nodejs && adduser --system nextjs
USER nextjs

# Copiar solo lo necesario
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE 3000
CMD ["node", "server.js"]
```

### Características de Seguridad

- **Usuario no-root**: El contenedor corre con usuario `nextjs`
- **Standalone output**: Solo los archivos necesarios
- **Multi-stage build**: Imagen final ~150MB

## docker-compose.yml

```yaml
services:
  app:
    build: .
    ports:
      - '3000:3000'
    environment:
      - NODE_ENV=production
      - NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
      - AUTH_API_URL=${AUTH_API_URL}
    healthcheck:
      test: ['CMD', 'curl', '-f', 'http://localhost:3000/api/health']
      interval: 30s
      timeout: 10s
      retries: 3

  # Servicio de desarrollo (opcional)
  dev:
    profiles: ['dev']
    build:
      context: .
      target: deps
    volumes:
      - .:/app
      - /app/node_modules
    ports:
      - '3000:3000'
    command: pnpm dev
```

## Comandos Útiles

```bash
# Build sin cache
docker build --no-cache -t my-app .

# Ver tamaño de la imagen
docker images my-app

# Inspeccionar el contenedor
docker exec -it <container_id> sh

# Limpiar imágenes no usadas
docker image prune -a
```

## Deploy en Servicios Cloud

### AWS ECS / Fargate

```bash
# Subir imagen a ECR
aws ecr get-login-password | docker login --username AWS --password-stdin <account>.dkr.ecr.<region>.amazonaws.com
docker tag my-app:latest <account>.dkr.ecr.<region>.amazonaws.com/my-app:latest
docker push <account>.dkr.ecr.<region>.amazonaws.com/my-app:latest
```

### Google Cloud Run

```bash
# Build y push a GCR
gcloud builds submit --tag gcr.io/<project>/my-app

# Deploy
gcloud run deploy my-app \
  --image gcr.io/<project>/my-app \
  --platform managed \
  --port 3000
```

### DigitalOcean App Platform

1. Conectar repositorio de GitHub
2. Seleccionar Dockerfile como método de build
3. Configurar variables de entorno
4. Deploy automático en cada push

## Health Check

El contenedor incluye health check. Para agregar un endpoint personalizado:

```typescript
// app/api/health/route.ts
export async function GET() {
  return Response.json({ status: 'ok', timestamp: new Date().toISOString() });
}
```

## Troubleshooting

### Error: "Cannot find module"

```bash
# Limpiar y reconstruir
docker compose down
docker compose build --no-cache
docker compose up
```

### Memoria insuficiente durante build

```bash
# Aumentar memoria de Docker
# En Docker Desktop: Settings > Resources > Memory

# O usar buildkit con límites
DOCKER_BUILDKIT=1 docker build --memory=4g -t my-app .
```

### Hot reload no funciona en desarrollo

Verificar que los volúmenes estén correctamente montados:

```yaml
volumes:
  - .:/app
  - /app/node_modules # Importante: excluir node_modules
  - /app/.next # Excluir .next también
```
