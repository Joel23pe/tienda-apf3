# Tienda APF3

Aplicación web de gestión de tienda con **back-end en Spring Boot** y **front-end en Angular**, conectados mediante una API REST protegida con **JWT**.

- **Back-end:** Spring Boot 4.1.2, Java 21, Spring Data JPA, Spring Security, PostgreSQL
- **Front-end:** Angular 21 (standalone components), SASS, formularios reactivos, Vitest
- **Documentación de la API:** Swagger UI en `http://localhost:8080/swagger-ui.html`

## Funcionalidades

- Autenticación con JWT (login y registro) y control de roles `ROLE_ADMIN` y `ROLE_USER`.
- CRUD de **productos** y **categorías**.
- Registro de **ventas en formato maestro-detalle**: una venta con varias líneas, total calculado, validación de stock en el cliente y en el servidor, y descuento de stock en una sola transacción.
- Lista de ventas con el detalle de cada una desplegable.
- Solo el rol ADMIN puede eliminar (DELETE); el botón *Eliminar* se oculta para los demás usuarios.
- Manejo de errores del servidor mostrado en pantalla (401, 403, 404, 409 y errores de validación).

## Estructura del repositorio

```
tienda/
├── src/                 Back-end Spring Boot (controller, service, repository, model, security)
├── frontend/            Front-end Angular
│   └── src/app/
│       ├── core/        modelos, servicios, interceptores (JWT y errores) y guard
│       ├── features/    login, productos, categorías y ventas
│       └── shared/      componentes reutilizables (alerta)
├── postman/             Colecciones de pruebas de la API
├── Dockerfile           Imagen del back-end
└── .github/workflows/   Integración continua (back-end y front-end)
```

## Requisitos

- Java 21 o superior
- Node.js 22 y npm
- PostgreSQL (se probó con la versión 18)
- Angular CLI: `npm install -g @angular/cli`

## Cómo ejecutarlo en local

### 1. Base de datos

Crea una base de datos vacía llamada `tienda` en PostgreSQL (con pgAdmin o con `CREATE DATABASE tienda;`).
Las tablas se crean solas al iniciar el back-end (`ddl-auto=update`).

### 2. Back-end

Desde la raíz del proyecto:

```powershell
# Solo si tu contraseña de PostgreSQL no es "admin"
$env:DB_PASSWORD="tu_clave"

.\mvnw.cmd spring-boot:run
```

En Linux o macOS usa `export DB_PASSWORD=tu_clave` y `./mvnw spring-boot:run`.

El servidor queda en `http://localhost:8080`. Al primer arranque se crean los usuarios de prueba.

### 3. Front-end

En otra terminal:

```powershell
cd frontend
npm install
ng serve --proxy-config proxy.conf.json
```

Abre `http://localhost:4200`. El archivo `proxy.conf.json` redirige las llamadas `/api` al back-end en el puerto 8080.

## Usuarios de prueba

| Usuario | Contraseña | Rol |
|---|---|---|
| `admin` | `admin123` | ROLE_ADMIN |
| `user`  | `user123`  | ROLE_USER |

## Variables de entorno

| Variable | Descripción | Valor por defecto (solo local) |
|---|---|---|
| `DB_URL` | URL JDBC de PostgreSQL | `jdbc:postgresql://localhost:5432/tienda` |
| `DB_USER` | Usuario de la base de datos | `postgres` |
| `DB_PASSWORD` | Contraseña de la base de datos | `admin` |
| `JWT_SECRET` | Clave JWT en Base64 (mínimo 256 bits) | clave de pruebas |

En producción define siempre `DB_PASSWORD` y `JWT_SECRET` con valores propios. El perfil por defecto es `dev`; para producción se usa `SPRING_PROFILES_ACTIVE=prod`.

## Endpoints principales

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/api/auth/login`, `/api/auth/register` | Público |
| GET, POST, PUT | `/api/productos`, `/api/categorias` | Autenticado |
| GET | `/api/productos/buscar`, `/api/productos/stock-bajo`, `/api/productos/valor-inventario` | Autenticado |
| GET, POST | `/api/ventas` | Autenticado |
| DELETE | `/api/**` | Solo ADMIN |

Detalle completo en Swagger UI o en la colección de la carpeta `postman/`.

## Pruebas

**Front-end** (Vitest):

```powershell
cd frontend
npx ng test --watch=false
```

**Back-end:**

```powershell
.\mvnw.cmd clean verify
```

## Integración continua

El workflow de GitHub Actions (`.github/workflows/ci.yml`) ejecuta dos jobs en cada push:

- `build`: compila y verifica el back-end con Maven.
- `frontend`: instala dependencias, ejecuta las pruebas con Vitest y compila el front-end con `ng build`.

## Docker

El `Dockerfile` construye el back-end en dos etapas (compilación con JDK 21 y ejecución con JRE 21) y arranca con el perfil `prod`.

## Autor

Joel Portillo — Proyecto Final, Avance 3 (APF3).