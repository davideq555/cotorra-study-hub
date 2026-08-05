import { defineMcp } from "@lovable.dev/mcp-js";
import searchResources from "./tools/search-resources";
import getResource from "./tools/get-resource";
import listUserResources from "./tools/list-user-resources";
import listCatalog from "./tools/list-catalog";

export default defineMcp({
  name: "cotorra-study-hub",
  title: "Cotorra Study Hub",
  version: "0.1.0",
  instructions:
    "Herramientas de Cotorra, la comunidad donde estudiantes comparten apuntes, TPs, exámenes y tesis. Usá `list_catalog` para conocer carreras y materias, `search_resources` para buscar material, `get_resource` para el detalle de un recurso y `list_user_resources` para lo publicado por una persona. Todo es de solo lectura sobre contenido público.",
  tools: [searchResources, getResource, listUserResources, listCatalog],
});
