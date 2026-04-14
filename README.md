# Backend — App de Facturas

API REST construida con **NestJS 11**, **Prisma 6**, **PostgreSQL** y autenticación **JWT**.

## Requisitos
- Node.js 20+
- PostgreSQL 14+ corriendo en local

## Configuración

1. Copia `.env.example` a `.env` y ajusta `DATABASE_URL` y `JWT_SECRET`.
2. Crea la base de datos:
   ```bash
   createdb facturas
   ```
3. Aplica las migraciones de Prisma:
   ```bash
   npx prisma migrate dev --name init
   ```
4. (Opcional) Abre Prisma Studio para inspeccionar datos:
   ```bash
   npx prisma studio
   ```

## Comandos

```bash
npm install            # Instalar dependencias
npm run start:dev      # Servidor en modo dev (puerto 3000)
npm run build          # Compilar a dist/
npm run start          # Ejecutar build
```

## Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/auth/registro` | Crear cuenta |
| POST | `/auth/login` | Login → `accessToken` |
| GET  | `/auth/yo` | Usuario actual (Bearer JWT) |
| GET  | `/facturas?estado=BORRADOR,PENDIENTE,PAGADA` | Listar facturas del usuario |
| POST | `/facturas` | Crear (`estado: BORRADOR` o `PENDIENTE`) |
| GET  | `/facturas/:id` | Detalle |
| PATCH | `/facturas/:id` | Editar |
| PATCH | `/facturas/:id/pagar` | Marcar pagada |
| DELETE | `/facturas/:id` | Eliminar |

Todos los endpoints de `/facturas` requieren cabecera `Authorization: Bearer <token>`.

## Validación

- Las facturas con `estado = BORRADOR` aceptan cualquier campo opcional.
- Las facturas con `estado = PENDIENTE` exigen todos los campos del remitente y cliente, descripción y al menos 1 artículo.
- Validación adicional con `class-validator` (email, mínimos numéricos, etc.).

## Estructura

```
src/
├── main.ts
├── app.module.ts
├── prisma/             # PrismaService global
├── auth/               # registro, login, JWT strategy, guard
└── facturas/           # CRUD + reglas de negocio
```
