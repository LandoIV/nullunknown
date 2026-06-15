# 🏆 SportClub – SPA con React

Aplicación de tipo **Single Page Application (SPA)** desarrollada con **React + Vite**,
que implementa autenticación, autorización por roles, dashboards diferenciados y un
módulo administrativo de gestión de usuarios (CRUD), conectada al backend
**Backend API - Gestión de Usuarios** (Node.js + Express + JWT + SQLite).

Este proyecto corresponde a la **Evaluación N°3 (35%) – Unidad 3: Desarrollo de
Aplicaciones Web SPA con React** de la asignatura de Front End.

---

## 👤 Integrante

- (Orlando Antonio Iribarren Villarroel)

---

## 🧱 Tecnologías utilizadas

- **React 18** – librería principal de la SPA
- **Vite** – build tool y servidor de desarrollo
- **React Router DOM v6** – enrutamiento y rutas protegidas
- **React-Bootstrap** + **Bootstrap 5** – componentes UI (Modales, formularios, etc.)
- **SweetAlert2** – confirmaciones, eliminaciones y mensajes de éxito/error
- **Fetch API** – consumo de servicios del backend
- **JWT** (manejado por el backend) – autenticación y autorización
- **localStorage** – persistencia de sesión (token + datos de usuario)

---

## 📂 Estructura del proyecto

```text
SportClub-React/
├── index.html
├── package.json
├── vite.config.js
├── .gitignore
├── README.md
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── components/
    ├── layouts/
    │   ├── AdminLayout.jsx     # Header + Navbar morado (Administrador)
    │   ├── CoachLayout.jsx     # Header + Navbar verde (Coach)
    │   └── UserLayout.jsx      # Header + Navbar azul (Usuario)
    ├── pages/
    │   ├── Login.jsx
    │   ├── Register.jsx
    │   ├── admin/
    │   │   └── AdminDashboard.jsx   # Incluye CRUD de Gestión de Usuarios
    │   ├── coach/
    │   │   └── CoachDashboard.jsx
    │   └── user/
    │       ├── UserDashboard.jsx
    │       └── UserProfile.jsx       # Mi Perfil (todos los roles)
    ├── routes/
    │   └── ProtectedRoute.jsx        # Protección de rutas por sesión y rol
    └── services/
        ├── auth.service.js           # login, registro, perfil, contraseña
        └── user.service.js           # CRUD de usuarios (admin)
```

---

## ⚙️ Instalación de dependencias

Desde la raíz del proyecto `SportClub-React/`:

```bash
pnpm install
```

> Si `pnpm` no está instalado: `npm install -g pnpm`

---

## ▶️ Cómo ejecutar el Frontend

```bash
pnpm dev
```

La aplicación quedará disponible en:

```
http://localhost:5173
```

---

## 🖥️ Cómo ejecutar el Backend

Este frontend consume la **API del backend** ya entregada para la asignatura
(`FrontEnd-Backend-ClubDeportivo-main`). **No se modificó ninguna parte del
backend** — el frontend consume los endpoints exactamente como están definidos.

1. Entrar a la carpeta del backend (por ejemplo `backend_api_v2/` o
   `FrontEnd-Backend-ClubDeportivo-main/`).
2. Instalar dependencias:

   ```bash
   pnpm install
   ```

3. Configurar el archivo `.env` (ya incluido como ejemplo en `.env.example`):

   ```env
   DB_DIALECT=sqlite
   SQLITE_STORAGE=./storage/database.sqlite
   JWT_SECRET=super_secret_change_me
   JWT_EXPIRES_IN=2h
   ```

4. Levantar el servidor:

   ```bash
   pnpm dev
   ```

5. El backend quedará disponible en:

   ```
   http://localhost:3000
   ```

⚠️ **Importante:** el frontend está configurado para apuntar a
`http://localhost:3000`. El backend debe estar corriendo **antes** de iniciar
sesión o registrar usuarios, de lo contrario aparecerá el mensaje
*"No se pudo conectar con el servidor"*.

---

## 🔐 Usuarios de prueba (seeders del backend)

Si la base de datos está vacía, el backend crea automáticamente estos usuarios:

| Rol           | Correo               | Contraseña |
|---------------|----------------------|------------|
| Usuario       | `user1@demo.cl`      | `12345678` |
| Coach         | `coach1@demo.cl`     | `12345678` |
| Administrador | `admin1@demo.cl`     | `12345678` |

En la pantalla de **Login** se incluyen botones de acceso rápido que
autocompletan estas credenciales para facilitar las pruebas.

---

## ✨ Funcionalidades implementadas

### 1. Autenticación
- Login funcional conectado a `POST /api/auth/login`.
- Registro funcional conectado a `POST /api/auth/register` (siempre crea
  usuarios con rol `user`).
- Validaciones de formulario (correo válido, contraseña mínima de 8
  caracteres, confirmación de contraseña).
- Persistencia de sesión mediante `localStorage` (token + datos del usuario).
- Cierre de sesión funcional desde cualquier dashboard.

### 2. Protección de rutas
- Componente `ProtectedRoute` que:
  - Redirige a `/login` si no existe sesión activa.
  - Redirige al dashboard correspondiente si el rol del usuario no tiene
    permiso para acceder a la ruta solicitada.

### 3. Validación por rol
- **Usuario (`/user`)** → acceso a su propio dashboard y a "Mi Perfil".
- **Coach (`/coach`)** → acceso a su dashboard, listado de alumnos
  (consumido desde `GET /api/users?role=user`), clases y horarios.
- **Administrador (`/admin`)** → acceso al módulo de **Gestión de Usuarios**
  (CRUD completo) y resumen del sistema.

### 4. Dashboards
Los tres dashboards comparten una **estructura común**:
- **Header**: logo SportClub, botón "Mi Perfil" y botón "Cerrar Sesión".
- **Navegación**: navbar visible con secciones propias de cada rol.
- **Contenido principal**: cards de resumen, tablas y paneles informativos.

Cada dashboard tiene una **identidad visual diferenciada**:

| Rol            | Color principal | Aplicado en                          |
|----------------|------------------|----------------------------------------|
| Usuario        | Azul (`#1d4ed8`) | Header, navbar, botones, cards         |
| Coach          | Verde (`#059669`)| Header, navbar, botones, cards         |
| Administrador  | Morado (`#2E1A47`) + Dorado (`#F2B705`) | Header, navbar, botones, cards |

### 5. Módulo de Administración – Gestión de Usuarios
- **Listar usuarios** desde `GET /api/users` (tabla con badges de rol).
- **Crear usuario** mediante **Modal de React-Bootstrap** → `POST /api/users`.
- **Editar usuario** mediante **Modal de React-Bootstrap** → `PUT /api/users/:id`.
- **Eliminar usuario** mediante **SweetAlert2** (confirmación + mensaje de
  éxito/error) → `DELETE /api/users/:id`.
- **Actualización dinámica**: la tabla se recarga automáticamente tras cada
  operación, sin recargar la página.

### 6. Mi Perfil (todos los roles)
- Visualización de datos personales (nombre, correo, rol, fecha de registro,
  fecha de nacimiento).
- Edición de nombre, fecha de nacimiento y deporte favorito
  (`PUT /api/auth/me`).
- Cambio de contraseña con validaciones (`PUT /api/auth/me/password`).

---

## 🎨 Convenciones de código

- **Carpetas**: en inglés y minúsculas (`components`, `layouts`, `pages`,
  `routes`, `services`).
- **Componentes React**: PascalCase (`Login.jsx`, `AdminDashboard.jsx`,
  `ProtectedRoute.jsx`, `UserLayout.jsx`).
- **Variables y funciones**: nombres descriptivos en inglés
  (`getUsers()`, `handleLogin()`, `isAuthenticated`).
- **Textos visibles al usuario**: en español (`Iniciar Sesión`,
  `Cerrar Sesión`, `Reservas`, `Mi Perfil`).

---

## 📝 Notas

- **No se alteró el backend en ningún momento.** Todas las funcionalidades se
  implementaron exclusivamente en el frontend, consumiendo los endpoints
  existentes tal como están documentados en el README del backend.
- El registro público (`/api/auth/register`) siempre crea usuarios con rol
  `user`. La creación de usuarios con otros roles (`coach`, `admin`) solo está
  disponible para el Administrador desde el módulo de **Gestión de Usuarios**
  (`POST /api/users`).
