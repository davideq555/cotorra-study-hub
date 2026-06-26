# Cotorra API client

Capa de acceso a la API REST de Cotorra.

- **Base URL**: `https://apicotorra.deqa.com.ar` (override con `VITE_API_URL`).
- **Mocks**: por defecto se usan datos en memoria. Para apuntar a la API real:

```bash
VITE_USE_MOCKS=false
VITE_API_URL=https://apicotorra.deqa.com.ar
```

Los componentes consumen siempre los mismos módulos (`auth`, `resources`, `users`), así que no hay cambios en la UI al hacer el switch.
