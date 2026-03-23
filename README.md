# Biblioteca Viva

Aplicación web para gestionar saberes locales con multimedia y **Realidad Aumentada** (WebAR) mediante **`<model-viewer>`** (Google).

## Arquitectura

| Capa        | Tecnología                          |
|------------|-------------------------------------|
| Frontend   | React (Vite), React Router, Axios   |
| API REST   | Node.js + Express + TypeScript      |
| Base datos | PostgreSQL (esquema vía Prisma)     |
| Auth admin | JWT (Bearer)                        |
| RA         | `@google/model-viewer`              |

El documento técnico original plantea **Laravel** como backend. En este repositorio la API está implementada en **Express** (mismos conceptos: rutas REST, validación, roles, logs). Si necesitas Laravel, puedes portar las tablas y endpoints descritos en `backend/prisma/schema.prisma` y en `backend/src/index.ts`.

## Requisitos

- Node.js 18+
- PostgreSQL 14+

## Configuración rápida

### 1. Base de datos

Crea una base PostgreSQL y copia variables:

```bash
cd backend
copy .env.example .env
```

Edita `DATABASE_URL` y `JWT_SECRET` en `backend/.env`.

### 2. Migraciones y datos iniciales

```bash
cd backend
npm install
npx prisma migrate dev --name init
npm run db:seed
```

Por defecto el seed crea un administrador `admin@bibliotecaviva.local` / `admin123456` (solo desarrollo). Puedes sobreescribir con `SEED_ADMIN_EMAIL` y `SEED_ADMIN_PASSWORD` en `.env`.

### 3. API

```bash
cd backend
npm run dev
```

API en `http://localhost:3001` (también sirve `/uploads`).

### 4. Frontend

```bash
cd frontend
npm install
npm run dev
```

Interfaz en `http://localhost:5173` con proxy a `/api` y `/uploads`.

## Módulos principales (UI)

- **Landing**: bienvenida, buscador, enlaces a módulos, tutorial RA.
- **Galería**: listado, filtros por categoría, búsqueda.
- **Ficha de saber**: detalle, multimedia, visor 3D + RA.
- **Administración**: login, métricas, CRUD de saberes, logs, categorías.
- **Subida**: formulario por pasos (datos → archivos `.glb`/`.usdz`/…).

## Archivos 3D

La API valida extensiones `.glb`, `.gltf`, `.usdz` (y multimedia habitual). Los archivos se guardan en `backend/uploads/` y se exponen por URL pública. Para producción puedes sustituir esto por **Cloudinary** u otro almacenamiento (variables opcionales en `.env.example`).

## Próximos pasos sugeridos

- Optimización de modelos 3D (compresión Draco/Meshopt).
- Tests de API (p. ej. Vitest) y E2E del flujo RA en dispositivo.
- Despliegue: frontend estático + API en VPS o contenedores; HTTPS en producción.
