# Plan: Hero dinámico de Cotorra

## Objetivo
Darle más vida y dinamismo a la sección hero del landing (`/`) sin agregar funcionalidad nueva, manteniendo el buscador como foco principal.

## Propuestas de diseño

Se generaron 3 direcciones visuales para la misma sección hero:

- **v1: Modern glass search** — buscador grande con glassmorphism, gradiente de fondo sutil y tags "Tendencias hoy".
- **v2: Modern dynamic search** — título más impactante, badge con pulso, tags de recursos con iconos y movimiento sutil.
- **v3: Tech-forward glassmorphism** — versión con tipografía más grande, gradiente en el texto, aura luminosa y chips de recursos con iconos.

Cada una conserva: título + descripción + buscador + tipos de recursos rápidos. Ninguna usa videos, carruseles ni ilustraciones de stock.

## Implementación prevista

Una vez que elijas una dirección, la implementaré en `src/routes/index.tsx` usando:

- Tokens de color de `src/styles.css` (sin hardcodear colores).
- `framer-motion` (ya disponible en el proyecto) para las entradas suaves y microinteracciones.
- Estructura actual sin desplazar las secciones inferiores (stats, populares, cómo funciona, CTA).

## Cambios en archivos

- `src/routes/index.tsx`: reescribir la sección hero, título, badge, buscador, tags y posibles animaciones.

## Tiempo estimado

1 sesión de trabajo (turno actual), asumiendo que se confirma una dirección.
