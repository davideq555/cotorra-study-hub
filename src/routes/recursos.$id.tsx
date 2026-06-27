import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Calendar,
  Download,
  Heart,
  BookOpen,
  GraduationCap,
  FileType2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { FormatViewer } from "@/components/resources/FormatViewer";
import { ResourceInteractions } from "@/components/resources/ResourceInteractions";
import { ReportResourceDialog } from "@/components/resources/ReportResourceDialog";
import { resources } from "@/lib/api/endpoints/resources";
import {
  RESOURCE_FORMAT_LABEL,
  RESOURCE_TYPE_LABEL,
} from "@/lib/api/types";

export const Route = createFileRoute("/recursos/$id")({
  head: ({ params }) => ({
    meta: [
      { title: `Recurso ${params.id} · Cotorra` },
      {
        name: "description",
        content: "Detalle y previsualización de un recurso académico en Cotorra.",
      },
    ],
  }),
  component: ResourceDetailPage,
  notFoundComponent: () => (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="font-display text-2xl font-bold">Recurso no encontrado</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        El recurso que estás buscando no existe o fue eliminado.
      </p>
      <Button asChild className="mt-6">
        <Link to="/recursos">Volver al explorador</Link>
      </Button>
    </div>
  ),
});

function formatSize(kb?: number) {
  if (!kb) return null;
  return kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
}

function ResourceDetailPage() {
  const { id } = Route.useParams();
  const { data: resource, isLoading } = useQuery({
    queryKey: ["resource", id],
    queryFn: () => resources.get(id),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-muted-foreground">
        Cargando recurso…
      </div>
    );
  }

  if (!resource) throw notFound();

  const size = formatSize(resource.fileSizeKb);
  const downloadUrl = resource.fileUrl ?? resource.linkUrl;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:py-8">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link to="/recursos">
          <ArrowLeft className="mr-2 h-4 w-4" /> Volver
        </Link>
      </Button>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-primary-soft text-foreground hover:bg-primary-soft">
                {RESOURCE_TYPE_LABEL[resource.type]}
              </Badge>
              <Badge variant="outline">
                {RESOURCE_FORMAT_LABEL[resource.format]}
              </Badge>
              <div className="ml-auto">
                <ReportResourceDialog resourceId={resource.id} />
              </div>
            </div>
            <h1 className="font-display text-2xl font-bold leading-tight sm:text-3xl">
              {resource.title}
            </h1>
            <p className="text-sm text-muted-foreground sm:text-base">
              {resource.description}
            </p>
          </div>

          <FormatViewer resource={resource} />

          <ResourceInteractions resourceId={resource.id} />
        </div>

        <aside className="space-y-4">
          <Card className="p-5">
            <h2 className="font-display text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Información
            </h2>
            <Separator className="my-3" />
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <BookOpen className="mt-0.5 h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Materia</p>
                  <p className="font-medium">{resource.subject}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <GraduationCap className="mt-0.5 h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Carrera</p>
                  <p className="font-medium">{resource.career}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Año</p>
                  <p className="font-medium">{resource.year}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <FileType2 className="mt-0.5 h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Archivo</p>
                  <p className="break-all font-medium">
                    {resource.fileName ?? resource.linkUrl ?? "—"}
                  </p>
                  {size && (
                    <p className="text-xs text-muted-foreground">{size}</p>
                  )}
                </div>
              </li>
            </ul>

            <Separator className="my-4" />

            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Heart className="h-4 w-4" /> {resource.likes}
              </span>
              <span className="inline-flex items-center gap-1">
                <Download className="h-4 w-4" /> {resource.downloads}
              </span>
            </div>

            {downloadUrl && (
              <Button asChild className="mt-4 w-full">
                <a href={downloadUrl} target="_blank" rel="noreferrer" download>
                  <Download className="mr-2 h-4 w-4" />
                  {resource.format === "ENLACE" ? "Abrir enlace" : "Descargar"}
                </a>
              </Button>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="font-display text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Autor
            </h2>
            <Separator className="my-3" />
            <Link
              to="/perfil/$username"
              params={{ username: resource.author.username }}
              className="flex items-center gap-3 group"
            >
              <Avatar className="h-10 w-10">
                <AvatarFallback>
                  {resource.author.fullName.slice(0, 1)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate font-medium group-hover:text-primary">
                  {resource.author.fullName}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  @{resource.author.username}
                </p>
              </div>
            </Link>
          </Card>
        </aside>
      </div>
    </div>
  );
}
