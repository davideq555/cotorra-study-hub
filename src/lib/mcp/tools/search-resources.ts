import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { resources } from "@/lib/api/endpoints/resources";
import { RESOURCE_TYPES } from "@/lib/api/types";
import type { ResourceFormat, ResourceType } from "@/lib/api/types";

const FORMATS = [
  "PDF",
  "DOCUMENTO",
  "PRESENTACION",
  "HOJA_CALCULO",
  "IMAGEN",
  "ENLACE",
  "ZIP",
] as const;

export default defineTool({
  name: "search_resources",
  title: "Buscar recursos",
  description:
    "Busca recursos académicos publicados en Cotorra (apuntes, TPs, exámenes, tesis) por texto, tipo, formato, carrera, materia o año.",
  inputSchema: {
    q: z.string().optional().describe("Texto libre: título, materia o autor."),
    type: z.enum(RESOURCE_TYPES as [ResourceType, ...ResourceType[]]).optional(),
    format: z.enum(FORMATS as unknown as [ResourceFormat, ...ResourceFormat[]]).optional(),
    career: z.string().optional().describe("Carrera exacta, ej. 'Medicina'."),
    subject: z.string().optional().describe("Materia exacta, ej. 'Anatomía'."),
    year: z.number().optional().describe("Año académico, ej. 2024."),
    sort: z.enum(["recent", "popular", "downloads"]).optional(),
    page: z.number().optional(),
    pageSize: z.number().optional().describe("Máximo 50. Por defecto 12."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async (input) => {
    const pageSize = Math.min(input.pageSize ?? 12, 50);
    const result = await resources.list({ ...input, pageSize });
    const items = result.items.map((r) => ({
      id: r.id,
      title: r.title,
      type: r.type,
      format: r.format,
      subject: r.subject,
      career: r.career,
      year: r.year,
      author: r.author.fullName,
      downloads: r.downloads,
      likes: r.likes,
    }));
    return {
      content: [{ type: "text", text: JSON.stringify({ ...result, items }, null, 2) }],
      structuredContent: { total: result.total, page: result.page, items },
    };
  },
});
