# Backend de gestión de personal

Backend en Node.js para administrar personas, teléfonos y perfiles sociales, con autenticación por correo verificado, Google y Facebook, y generación de reportes PDF.

## Alcance

El repositorio contiene tres microservicios independientes:

| Servicio | Rama | Responsabilidad | URL pública |
|---|---|---|---|
| Autenticación | `srv-autenticacion` | Registro, verificación, OAuth 2.0 y emisión de JWT | Pendiente de despliegue |
| Gestión de personal | `srv-gestion` | CRUD de personas, teléfonos, redes sociales y perfiles sociales | Pendiente de despliegue |
| Reportes | `srv-reportes` | PDF de personas activas, consultando gestión por HTTPS | Pendiente de despliegue |

Cada servicio se ejecuta y despliega por separado en Render. Las ramas de los servicios no se fusionan entre sí ni en `main`.

## Arquitectura

```text
Cliente React Native / Postman
        | JWT
        +--> srv-autenticacion --> Supabase: esquema authentication
        +--> srv-gestion --------> Supabase: esquema personal_management
        +--> srv-reportes --HTTPS + JWT--> srv-gestion
```

Los tres servicios comparten `JWT_SECRET`. Solo autenticación firma el token; gestión y reportes lo verifican. Reportes no accede a la base de datos. Supabase se usa exclusivamente como PostgreSQL, no como proveedor de autenticación.

## Organización

- `parametrization/`: scripts PostgreSQL de los esquemas requeridos y datos ficticios.
- `postman/`: colección exportada con variables para las URLs y el token.
- `docs/evidencias/`: capturas solicitadas para la evaluación.
- `docs/reporte_ejemplo.pdf`: reporte generado por el servicio desplegado.

Las guías de instalación, variables de entorno, despliegue, proveedores, endpoints y patrones se completarán junto con cada servicio y sus URLs.
