import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { resources } from "@/lib/api/endpoints/resources";

export default defineTool({
  name: "get_resource",
  title: "Ver recurso",
  description:
    "Devuelve el detalle completo de un recurso académico de Cotorra a partir de su id.",
  inputSchema: { id: z.string().describe("Id del recurso, ej. 'r3'.") },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ id }) => {
    const resource = await resources.get(id);
    if (!resource) throw new ToolError(`No existe un recurso con id "${id}".`);
    return {
      content: [{ type: "text", text: JSON.stringify(resource, null, 2) }],
      structuredContent: { resource },
    };
  },
});
