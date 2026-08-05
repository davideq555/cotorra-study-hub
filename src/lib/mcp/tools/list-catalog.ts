import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { mockCareers, mockMaterias } from "@/lib/api/mocks";
import { RESOURCE_FORMATS, RESOURCE_TYPE_LABEL } from "@/lib/api/types";

export default defineTool({
  name: "list_catalog",
  title: "Catálogo de Cotorra",
  description:
    "Lista las carreras, materias, tipos y formatos disponibles en Cotorra, útil para filtrar búsquedas de recursos.",
  inputSchema: {
    career: z
      .string()
      .optional()
      .describe("Filtra las materias por carrera exacta."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ career }) => {
    const materias = career
      ? mockMaterias.filter((m) => m.carrera === career)
      : mockMaterias;
    const catalog = {
      careers: mockCareers,
      subjects: materias.map((m) => ({ id: m.id, nombre: m.nombre, carrera: m.carrera })),
      types: RESOURCE_TYPE_LABEL,
      formats: RESOURCE_FORMATS.map((f) => ({ nombre: f.nombre, label: f.label })),
    };
    return {
      content: [{ type: "text", text: JSON.stringify(catalog, null, 2) }],
      structuredContent: catalog,
    };
  },
});
