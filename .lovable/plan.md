## Editar y eliminar recursos desde el Dashboard

### UX propuesta

En el tab **"Mis recursos"** del dashboard, cada `ResourceCard` (cuando se renderiza en contexto "owner") muestra un menú de acciones en la esquina superior derecha — un botón con ícono de tres puntos (`MoreVertical`) que abre un `DropdownMenu` con tres opciones:

- **Ver** → navega a `/recursos/$id` (vista pública del recurso)
- **Editar** → navega a `/recursos/$id/editar`
- **Eliminar** → abre un `AlertDialog` de confirmación; al confirmar, dispara la mutación y refresca la lista

Esto mantiene la card limpia (mismo layout que ya existe) y solo agrega un control discreto visible al dueño. Alternativa descartada: botones inline siempre visibles — saturaría visualmente la card.

```text
┌─────────────────────────────────────┐
│ [Apunte] [PDF]            hoy  [⋮] │  ← menú nuevo
│                                     │
│ Algoritmos — Apuntes completos 2022 │
│ Material compartido...              │
│ ...                                 │
└─────────────────────────────────────┘
```

### Cambios técnicos

1. **`ResourceCard`** — agregar prop opcional `owner?: boolean`. Cuando es `true`, renderiza el `DropdownMenu` con Ver / Editar / Eliminar + `AlertDialog` de confirmación.
2. **`ResourceGrid`** — pasar `owner` hacia abajo (prop opcional, default `false`).
3. **`dashboard.tsx`** — pasar `owner` al `ResourceGrid` del tab "Mis recursos".
4. **`resources` endpoint (`src/lib/api/endpoints/resources.ts`)** — agregar:
   - `update(id, payload)` → `PUT /resources/:id` (mismo schema del create)
   - `remove(id)` → `DELETE /resources/:id`
   - Versión mock: muta el array `mockResources` en memoria.
5. **Nueva ruta `src/routes/recursos.$id.editar.tsx`** — reutiliza el formulario de `recursos.subir.tsx` extrayéndolo a un componente compartido `ResourceForm` (con prop `mode: "create" | "edit"` y `initialValues`). Carga el recurso con `useQuery` y precarga el form.
6. **Refactor menor**: mover el contenido del form de `recursos.subir.tsx` a `src/components/resources/ResourceForm.tsx` para reutilizarlo en crear y editar.
7. **Invalidación**: tras editar/eliminar, invalidar `["resources", "byUser", username]` y `["resource", id]` con `useQueryClient`.
8. **Toast** con `sonner` para feedback de éxito/error.

### Permisos

Solo se muestra el menú en el dashboard del usuario (contexto owner). En `/recursos` público y en otros perfiles, la card sigue sin menú. La validación real de propiedad la hace el backend.

### Archivos

- editar: `src/components/resources/ResourceCard.tsx`, `ResourceGrid.tsx`, `src/routes/dashboard.tsx`, `src/lib/api/endpoints/resources.ts`, `src/lib/api/mocks.ts`
- crear: `src/components/resources/ResourceForm.tsx`, `src/routes/recursos.$id.editar.tsx`
- refactor: `src/routes/recursos.subir.tsx` (usar `ResourceForm`)
