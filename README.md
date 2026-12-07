# Backend de gestión de personal

Backend REST en Node.js con tres microservicios independientes: autenticación, gestión de personal y generación de reportes PDF. Está organizado de acuerdo con el enunciado y con la arquitectura por capas de las clases 10 y 11.

## Alcance

La entrega evalúa el backend. La aplicación React Native se desarrolla y evalúa por separado. No se implementan Supabase Auth, roles, X/Twitter, contenedores ni API Gateway.

| Servicio | Rama | Responsabilidad | Plataforma | URL pública |
|---|---|---|---|---|
| Autenticación | `srv-autenticacion` | Registro, correo verificado, Google/GitHub OAuth 2.0 y JWT HS256 | Render | [taller-final-autenticacion](https://taller-final-autenticacion.onrender.com) |
| Gestión de personal | `srv-gestion` | CRUD de personas, teléfonos, redes y perfiles sociales | Render | [taller-final-gestion](https://taller-final-gestion.onrender.com) |
| Reportes | `srv-reportes` | PDF de personas activas, consultando gestión por HTTPS | Render | [taller-final-reportes](https://taller-final-reportes.onrender.com) |

Las ramas de los servicios son independientes y no se fusionan entre sí ni en `main`. Cada servicio tiene su propio `package.json`, `.env.example`, `.gitignore`, `src/` por capas y comando `npm start`.

## Arquitectura

```text
Cliente React Native / Postman
  ├── Authorization: Bearer <JWT> ──> srv-autenticacion ──> Supabase / authentication
  ├── Authorization: Bearer <JWT> ──> srv-gestion ────────> Supabase / personal_management
  └── Authorization: Bearer <JWT> ──> srv-reportes ─HTTPS─> srv-gestion
```

Solo autenticación firma el JWT. Gestión y reportes verifican el mismo `JWT_SECRET`. Reportes reenvía el token a gestión y no se conecta a PostgreSQL. Supabase se usa solo como base de datos PostgreSQL, no como autenticador. La edad y el estado de las personas se calculan/controlan en el servidor.

## Estructura de `main`

- `parametrization/01_authentication.sql`: esquema, tablas y registro ficticio de autenticación.
- `parametrization/02_personal_management.sql`: tablas de personal, relaciones y datos ficticios.
- `postman/`: colección exportada con variables para servicios y token.
- `docs/evidencias/`: capturas de despliegue y pruebas reales, pendientes de recopilar sin datos personales ni secretos.
- `docs/reporte_ejemplo.pdf`: reporte real descargado desde el servicio desplegado; pendiente de agregar una copia sin datos personales.

## Requisitos

- Node.js 20.12 o superior y npm.
- Un proyecto PostgreSQL en Supabase con acceso al pooler y SSL.
- Cuentas y credenciales propias de Google OAuth, GitHub OAuth y EmailJS.
- Tres servicios Render (uno por rama) y cuatro ramas accesibles al instructor.

GitHub OAuth reemplaza Facebook OAuth porque no fue posible verificar la cuenta de Meta. El enunciado original pide Facebook; confirmar con el instructor que acepta esta sustitución antes de la entrega.

## Configuración de Supabase

Ejecute, en este orden, los scripts `parametrization/01_authentication.sql` y `parametrization/02_personal_management.sql` desde el SQL Editor de Supabase. Los objetos se crean en los esquemas `authentication` y `personal_management`, no en `public`. Los datos incluidos son ficticios.

Para una base ya creada, ejecute también `parametrization/03_github_oauth.sql` para permitir estados e identidades GitHub. Este cambio conserva la compatibilidad con identidades Facebook antiguas en la base, pero el servicio ya no ofrece rutas Facebook ni crea nuevas identidades de ese proveedor.

Copie la conexión PostgreSQL del pooler desde **Connect** en Supabase. Use usuario `postgres.[ref-del-proyecto]`, SSL y el modo de pooler indicado para su plataforma. Configure la URL completa como `DATABASE_URL` en los dos servicios que acceden a la base; nunca publique su contenido.

## Ejecución local

Cada rama se instala y ejecuta de forma independiente:

```sh
git switch srv-autenticacion
npm install
cp .env.example .env
npm test
npm start
```

Repita el proceso en ramas `srv-gestion` y `srv-reportes`. Complete las variables locales en cada `.env`. El servicio de autenticación usa el puerto 3001 por defecto, gestión el 3000 y reportes el 3002; los despliegues usan `PORT`. Cada raíz `/` ofrece un estado de servicio.

Las pruebas unitarias se ejecutan con `npm test` en cada rama. Las rutas que requieren PostgreSQL y credenciales externas deben validarse contra su entorno configurado.

## Variables de entorno

Los valores reales se configuran localmente en `.env` o en el panel de Render. No subir `.env`, claves de OAuth, secretos JWT, credenciales de Supabase ni claves de EmailJS.

| Variable | Servicio | Uso |
|---|---|---|
| `PORT` | Todos | Puerto proporcionado por Render; localmente puede usar 3001, 3000 o 3002. |
| `DATABASE_URL` | Autenticación y gestión | Conexión PostgreSQL pooler de Supabase con SSL. |
| `JWT_SECRET` | Todos | Secreto común y fuerte para firma/verificación HS256. |
| `JWT_EXPIRES_IN` | Autenticación | Duración configurable del JWT, por ejemplo `1h`. |
| `CORS_ORIGINS` | Todos | Orígenes autorizados separados por coma; `*` es el valor de desarrollo por defecto. |
| `APP_REDIRECT_URL` | Autenticación | En la entrega apunta a `/api/auth/oauth/resultado`; para la app se sustituye por su deep link. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Autenticación | Credenciales privadas de la aplicación OAuth de Google. |
| `GOOGLE_CALLBACK_URL` | Autenticación | URL HTTPS pública terminada en `/api/auth/google/callback`. |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | Autenticación | Credenciales privadas de la aplicación OAuth de GitHub. |
| `GITHUB_CALLBACK_URL` | Autenticación | `https://taller-final-autenticacion.onrender.com/api/auth/github/callback`. |
| `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID` | Autenticación | Servicio y plantilla transaccional de EmailJS. |
| `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY` | Autenticación | Claves EmailJS usadas desde el backend. |
| `GESTION_SERVICE_URL` | Reportes | URL HTTPS base de srv-gestion, sin rutas, por ejemplo `https://...onrender.com`. |
| `GESTION_TIMEOUT_MS` | Reportes | Espera máxima de llamada a gestión; predeterminado 90000 ms para la suspensión inicial de Render. |

La plantilla EmailJS debe enviar al campo **To Email** `{{to_email}}` y mostrar `{{nombre}}` y `{{codigo}}`. Habilite las peticiones de aplicaciones no navegador en la configuración de EmailJS.

## OAuth 2.0

Registre en cada proveedor las URL HTTPS de callback configuradas en sus variables:

- Google: `https://<dominio-auth>/api/auth/google/callback`; scopes solicitados: `openid email profile`.
- GitHub: `https://<dominio-auth>/api/auth/github/callback`; scope solicitado: `user:email`.

La API genera y persiste un `state` aleatorio, consume el Authorization Code en el backend y redirige con un código de un solo uso (máximo cinco minutos). El JWT no aparece en la URL. Para probar en navegador, `APP_REDIRECT_URL` debe apuntar a `https://<dominio-auth>/api/auth/oauth/resultado`; esa página muestra el código para canjearlo en `POST /api/auth/oauth/token`. Google debe tener el usuario de prueba autorizado. GitHub solo se vincula si la cuenta proporciona al menos un correo verificado; se prefiere el principal y no se usa el nombre de usuario como correo.

En Render, los callbacks son `https://taller-final-autenticacion.onrender.com/api/auth/google/callback` y `https://taller-final-autenticacion.onrender.com/api/auth/github/callback`. El flujo Google se probó de extremo a extremo; GitHub requiere configurar sus variables en Render y realizar una prueba de extremo a extremo.

## Despliegue en Render

Los tres Web Services están desplegados desde las ramas `srv-autenticacion`, `srv-gestion` y `srv-reportes`. Para reproducir la configuración:

- Build command: `npm install`
- Start command: `npm start`
- Configurar únicamente las variables requeridas para ese servicio en **Environment**.
- Comprobar `GET /` tras el despliegue.

Configure el mismo `JWT_SECRET` exacto en los tres servicios y `GESTION_SERVICE_URL=https://taller-final-gestion.onrender.com` en reportes. Render puede suspender servicios gratuitos; permita tiempo para el primer despertar. Los tres endpoints `GET /` responden con estado activo.

## Endpoints

Las respuestas de API son JSON, salvo redirecciones OAuth y PDF. Los errores siguen `{ "error": "mensaje", "detalles": [] }`. En las rutas protegidas se envía `Authorization: Bearer <JWT>`.

### Autenticación (`srv-autenticacion`)

| Método | Ruta | Acceso | Función |
|---|---|---|---|
| POST | `/api/auth/registro` | Público | Crea cuenta pendiente y envía verificación por EmailJS (`correo`, `password`, `nombre`); 201 o 409. |
| POST | `/api/auth/verificar` | Público | Verifica código de seis dígitos (`correo`, `codigo`); un uso, 15 min y máximo cinco intentos. |
| POST | `/api/auth/reenviar-verificacion` | Público | Emite un código nuevo e invalida el anterior (`correo`). |
| POST | `/api/auth/login` | Público | Inicio con correo (`correo`, `password`); 401 credenciales y 403 cuenta sin verificar. |
| GET | `/api/auth/google` | Público | Inicia OAuth Google. |
| GET | `/api/auth/google/callback` | Proveedor | Valida `state`, obtiene identidad y redirige con código temporal. |
| GET | `/api/auth/github` | Público | Inicia OAuth GitHub. |
| GET | `/api/auth/github/callback` | Proveedor | Valida `state`, obtiene identidad y redirige con código temporal. |
| POST | `/api/auth/oauth/token` | Público | Canjea `{ "codigo": "..." }` por JWT. |
| GET | `/api/auth/oauth/resultado?codigo=...` | Público | Página de prueba para mostrar el código OAuth. |
| GET | `/api/auth/perfil` | JWT | Devuelve perfil sin contraseña ni datos sensibles. |

### Gestión (`srv-gestion`; todas las rutas requieren JWT)

| Método | Ruta | Función |
|---|---|---|
| GET, POST | `/api/usuarios` | Lista personas activas con teléfonos/perfiles, o crea persona. |
| GET, PUT, DELETE | `/api/usuarios/:id` | Detalle completo, actualización o borrado lógico. |
| GET, POST | `/api/telefonos` | Lista o crea teléfono. |
| GET | `/api/telefonos/usuario/:usuarioId` | Lista teléfonos de una persona. |
| PUT, DELETE | `/api/telefonos/:id` | Actualiza o elimina teléfono. |
| GET, POST | `/api/redes-sociales` | Lista o crea red. |
| PUT, DELETE | `/api/redes-sociales/:id` | Actualiza o elimina red (409 si tiene perfiles). |
| GET, POST | `/api/perfiles-sociales` | Lista o crea perfil social. |
| GET | `/api/perfiles-sociales/usuario/:usuarioId` | Lista perfiles de una persona. |
| PUT, DELETE | `/api/perfiles-sociales/:redSocialId/:usuarioId` | Actualiza o elimina relación. |

Personas aceptan `nombre`, `apellido`, `fechaNacimiento` (`AAAA-MM-DD`) y `ciudad`. Teléfonos aceptan `usuarioId`, `numero`, `tipo` y opcionalmente `activo`. Redes aceptan `nombre`; perfiles aceptan `redSocialId`, `usuarioId` y `urlPerfil`.

### Reportes (`srv-reportes`)

| Método | Ruta | Acceso | Función |
|---|---|---|---|
| GET | `/api/reportes/personas` | JWT | Descarga PDF paginado con datos completos de personas activas. |

## Patrones implementados

| Patrón | Servicio y archivos | Problema que resuelve / justificación |
|---|---|---|
| Strategy | Autenticación: `src/services/proveedoresOAuth.js`, usado por `authService.js` | Selecciona la configuración y recuperación del perfil según Google o GitHub mediante el contrato común de cada estrategia. |
| Adapter | Autenticación: `src/services/proveedoresOAuth.js` | Adapta perfiles externos diferentes a la estructura común `{ id, correo, nombre, correoVerificado }` que usa el flujo de cuenta. |
| Facade | Reportes: `src/services/reporteService.js` | Expone `generarReportePersonas()` para coordinar llamada autenticada a gestión y generación del PDF, ocultando esos pasos al controlador. |

Los patrones están en código propio y participan en los flujos reales.

## Paquete de PDF

El servicio `srv-reportes` genera documentos con [PDFKit](https://www.npmjs.com/package/pdfkit), declarado en `dependencies` e instalado con `npm install` desde la rama `srv-reportes`.

## Postman y evidencias

Importe `postman/Taller-final.postman_collection.json`. Configure `auth_base`, `gestion_base`, `reportes_base` y `token` como variables de colección. Las URLs se deben actualizar con los dominios públicos de Render y el token se obtiene al iniciar sesión.

Se han probado en Postman el registro y verificación de correo, el inicio de sesión, el perfil autenticado, operaciones de personas, teléfonos y perfiles sociales, respuestas de autorización y validación, y la descarga del PDF. Google OAuth se probó de extremo a extremo; GitHub OAuth y las capturas de evidencia aún están pendientes. La rúbrica original solicita Facebook OAuth; GitHub es una sustitución pendiente de aceptación por el instructor. La carpeta `docs/evidencias/` debe contener capturas reales de ramas y despliegues, correo de verificación, accesos OAuth aceptados, operaciones, errores controlados y descarga del PDF. No incluya secretos ni datos personales en las capturas. El PDF de ejemplo debe agregarse a `docs/reporte_ejemplo.pdf` solo después de retirar o anonimizar datos personales.

## Entrega segura

El repositorio no debe contener `.env`, contraseñas, tokens, secretos, claves OAuth, claves EmailJS ni datos personales reales. Comparta la cuenta de prueba ya verificada por un medio privado al instructor. Use exclusivamente datos ficticios para personas. Los servicios y el proyecto Supabase deben seguir activos para la revisión.
