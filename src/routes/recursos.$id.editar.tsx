import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/AuthContext";
import { resources } from "@/lib/api/endpoints/resources";
import {
  ResourceForm,
  type ResourceFormInitial,
} from "@/components/resources/ResourceForm";
import { mockMaterias } from "@/lib/api/mocks";
import { RESOURCE_TYPES } from "@/lib/api/types";

export const Route = createFileRoute("/recursos/$id/editar")({
  head: () => ({
    meta: [{ title: "Editar recurso · Cotorra" }],
  }),
  component: EditPage,
});

function EditPage() {
  const { id } = Route.useParams();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: resource, isLoading } = useQuery({
    queryKey: ["resource", id],
    queryFn: () => resources.get(id),
  });

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold">Iniciá sesión</h1>
        <Button className="mt-4" onClick={() => navigate({ to: "/login" })}>
          Ingresar
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-muted-foreground">
        Cargando…
      </div>
    );
  }

  if (!resource) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-xl font-bold">Recurso no encontrado</h1>
        <Button className="mt-4" onClick={() => navigate({ to: "/dashboard" })}>
          Volver al dashboard
        </Button>
      </div>
    );
  }

  const materia = mockMaterias.find(
    (m) => m.nombre.startsWith(resource.subject) && m.carrera === resource.career,
  );
  const initial: ResourceFormInitial = {
    mode: resource.format === "ENLACE" ? "link" : "file",
    titulo: resource.title,
    autor: resource.author.fullName,
    descripcion: resource.description,
    url_externa: resource.linkUrl ?? "",
    tipo: RESOURCE_TYPES.indexOf(resource.type) + 1,
    materia_id: materia?.id,
    año_academico: String(resource.year),
    tags: [],
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold sm:text-3xl">
          Editar recurso
        </h1>
        <p className="text-sm text-muted-foreground">
          Podés actualizar los datos del recurso. El archivo o enlace original no
          se modifica.
        </p>
      </div>

      <ResourceForm
        initial={initial}
        submitLabel="Guardar cambios"
        submittingLabel="Guardando…"
        fileRequired={false}
        lockSource
        sourceLabel={
          resource.format === "ENLACE"
            ? resource.linkUrl
            : (resource.fileName ?? "Documento adjunto")
        }
        confirmTitle="Confirmar cambios"
        confirmDescription="Revisá los datos antes de guardar. El archivo o enlace se mantiene igual."
        onSubmit={async (payload, file) => {
          try {
            await resources.update(id, payload, file);
            queryClient.invalidateQueries({ queryKey: ["resources"] });
            queryClient.invalidateQueries({ queryKey: ["resource", id] });
            toast.success("Cambios guardados");
            navigate({ to: "/dashboard" });
          } catch {
            toast.error("No se pudieron guardar los cambios");
          }
        }}
        onCancel={() => navigate({ to: "/dashboard" })}
      />
    </div>
  );
}
