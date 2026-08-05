import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { resources } from "@/lib/api/endpoints/resources";

export default defineTool({
  name: "list_user_resources",
  title: "Recursos de un usuario",
  description:
    "Lista los recursos publicados por un usuario de Cotorra según su nombre de usuario.",
  inputSchema: {
    username: z.string().describe("Nombre de usuario, ej. 'lucia.dev'."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ username }) => {
    const items = (await resources.byUser(username)).map((r) => ({
      id: r.id,
      title: r.title,
      type: r.type,
      format: r.format,
      subject: r.subject,
      year: r.year,
    }));
    return {
      content: [{ type: "text", text: JSON.stringify({ username, items }, null, 2) }],
      structuredContent: { username, items },
    };
  },
});
