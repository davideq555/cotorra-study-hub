
# Plan: Frontend base de Cotorra

Nota técnica: el proyecto Lovable usa **TanStack Start (React + Vite + TS)** en vez de Next.js. Mantenemos TypeScript, Tailwind v4 y shadcn/ui, y el resto del brief.

## Diseño

- Estilo moderno y minimalista, mobile-first, inspirado en Notion (tipografía, espaciado), GitHub (densidad, navbar) y Reddit (tarjetas/feed).
- Tokens semánticos en `src/styles.css`:
  - `--primary: oklch(...)` equivalente a **#7ED957** (verde Cotorra) con `--primary-foreground` oscuro para contraste.
  - Paleta neutra cálida (light) y slate profundo (dark).
  - Variables para gradiente sutil del hero y sombra suave de tarjetas.
- Tipografía: **Inter** (UI) + **Sora** (titulares), vía `@fontsource-variable/*`.
- Modo Light/Dark con toggle (clase `dark` en `<html>`, persistencia en `localStorage`).

## Rutas (file-based)

```
src/routes/
  __root.tsx           layout: navbar + theme provider + Outlet
  index.tsx            Landing
  login.tsx            Login (UI + llamada a API)
  registro.tsx         Registro (UI + llamada a API)
  dashboard.tsx        Dashboard con estadísticas del usuario
  recursos.tsx         Explorador (sidebar de filtros + grid de tarjetas)
  perfil.$username.tsx Perfil público de usuario
```

Todas las rutas con `head()` propio (title, description, og:*).

## Componentes reutilizables

`src/components/`
- `layout/Navbar.tsx` — logo, buscador global (Command/Input), nav links, toggle tema, avatar/menú.
- `layout/Footer.tsx`
- `layout/ThemeProvider.tsx` + `ThemeToggle.tsx`
- `resources/ResourceCard.tsx` — título, tipo (badge), materia, autor, descargas, likes, fecha.
- `resources/ResourceGrid.tsx`
- `resources/FiltersSidebar.tsx` — tipo, carrera, materia, año, ordenar.
- `resources/SearchBar.tsx`
- `dashboard/StatCard.tsx` — subidas, descargas, likes, puntos.
- `profile/ProfileHeader.tsx`
- `common/EmptyState.tsx`, `common/PageHeader.tsx`

Usar shadcn: `button`, `input`, `card`, `badge`, `dropdown-menu`, `sheet` (sidebar mobile), `tabs`, `avatar`, `separator`, `sonner`.

## Datos y API

Categorías de recurso (enum): `APUNTE | TP | MANUAL | TESIS | EXAMEN | PRESENTACION | MODELO | OTRO`.

Capa API en `src/lib/api/`:
- `client.ts` — `fetch` wrapper con `BASE_URL = import.meta.env.VITE_API_URL ?? "https://apicotorra.deqa.com.ar"`, manejo de JSON, errores, header `Authorization: Bearer <token>` desde `localStorage`.
- `types.ts` — `User`, `Resource`, `ResourceType`, `Career`, `Subject`, `Stats`, `Paginated<T>`.
- `endpoints/auth.ts` — `login`, `register`, `me`.
- `endpoints/resources.ts` — `list`, `get`, `byUser`.
- `endpoints/users.ts` — `getProfile`, `stats`.
- `mocks.ts` — datasets en memoria (10–15 recursos, 3 usuarios, stats).
- Flag `VITE_USE_MOCKS` (default `true`): cuando está activo, los endpoints devuelven mocks con latencia simulada; cuando se apague, llaman a la API real sin cambios en los componentes.

Integración con TanStack Query (ya en el stack): `queryOptions` por endpoint, `ensureQueryData` en loaders, `useSuspenseQuery` en componentes.

## Auth (contra API externa)

- Contexto `AuthProvider` con `user`, `token`, `login()`, `register()`, `logout()`.
- Persistencia en `localStorage` (`cotorra_token`).
- `login.tsx` / `registro.tsx`: formularios con `react-hook-form` + `zod`, llaman a `auth.login/register`, guardan token, redirigen a `/dashboard`.
- Mientras `VITE_USE_MOCKS=true`, login acepta cualquier credencial y devuelve un usuario mock + token falso.
- Guard simple en `dashboard` y `perfil`: si no hay token, redirige a `/login`.

## Páginas

- **Landing**: hero con claim + buscador + CTA registro, sección de categorías, grid de recursos destacados, "cómo funciona", footer.
- **Login / Registro**: card centrada, formulario validado, link cruzado.
- **Dashboard**: saludo, 4 `StatCard` (subidas, descargas, likes, puntos), tabs "Mis recursos" / "Guardados", lista compacta.
- **Explorador `/recursos`**: layout 2 columnas (sidebar filtros + grid); en mobile, filtros en `Sheet`. Buscador, orden, paginación mock.
- **Perfil `/perfil/$username`**: header con avatar/bio/stats, tabs de recursos subidos.

## Detalles técnicos

- Tailwind v4: tokens en `@theme inline`, fuentes vía `@fontsource`, sin `tailwind.config.js`.
- Modo dark: `@custom-variant dark` ya presente; toggle escribe clase en `<html>`.
- `defaultPreloadStaleTime: 0` ya configurado en `router.tsx`.
- Sin Lovable Cloud (auth va contra API externa, según respuesta).
- README corto en `src/lib/api/README.md` explicando cómo apagar mocks y apuntar a la API real.

## Entregable

Base navegable end-to-end con datos mock, lista para que al cambiar `VITE_USE_MOCKS=false` consuma `https://apicotorra.deqa.com.ar` sin tocar componentes.
