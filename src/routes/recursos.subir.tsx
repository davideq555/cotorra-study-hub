import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/AuthContext";
import { resources } from "@/lib/api/endpoints/resources";
import { ResourceForm } from "@/components/resources/ResourceForm";

export const Route = createFileRoute("/recursos/subir")({
  head: () => ({
    meta: [
      { title: "Subir recurso · Cotorra" },
      {
        name: "description",
        content: "Compartí apuntes, exámenes y enlaces con la comunidad.",
      },
    ],
  }),
  component: UploadPage,
});

function UploadPage() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold">Iniciá sesión</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Necesitás una cuenta para subir recursos.
        </p>
        <Button className="mt-4" onClick={() => navigate({ to: "/login" })}>
          Ingresar
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold sm:text-3xl">
          Subir un recurso
        </h1>
        <p className="text-sm text-muted-foreground">
          Compartí material con la comunidad. Podés subir un archivo o un enlace
          externo.
        </p>
      </div>

      <ResourceForm
        initial={{ autor: user?.fullName ?? "" }}
        submitLabel="Publicar recurso"
        submittingLabel="Publicando…"
        fileRequired
        onSubmit={async (payload, file) => {
          try {
            await resources.create(payload, file);
            toast.success("Recurso publicado");
            navigate({ to: "/recursos" });
          } catch {
            toast.error("No se pudo publicar el recurso");
          }
        }}
        onCancel={() => navigate({ to: "/recursos" })}
      />
    </div>
  );
}
