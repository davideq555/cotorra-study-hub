import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { CheckCircle2, Eye, Search, Ban } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { resources as resourcesApi } from "@/lib/api/endpoints/resources";
import {
  RESOURCE_STATUS_LABEL,
  RESOURCE_TYPES,
  RESOURCE_TYPE_LABEL,
  RESOURCE_FORMAT_LABEL,
  type Resource,
  type ResourceStatus,
  type ResourceType,
} from "@/lib/api/types";
import { useAuth } from "@/lib/auth/AuthContext";

const MODERATOR_ROLES = ["admin", "colaborador", "docente"];

export const Route = createFileRoute("/admin/recursos")({
  head: () => ({
    meta: [
      { title: "Administrar recursos · Cotorra" },
      {
        name: "description",
        content:
          "Moderá los recursos subidos a Cotorra: publicá o dá de baja documentos de la comunidad.",
      },
      { property: "og:title", content: "Administrar recursos · Cotorra" },
      {
        property: "og:description",
        content: "Panel de moderación de recursos académicos en Cotorra.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminResourcesPage,
});

function AdminResourcesPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [q, setQ] = useState("");
  const [type, setType] = useState<ResourceType | "all">("all");
  const [status, setStatus] = useState<ResourceStatus | "all">("all");
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [toUnpublish, setToUnpublish] = useState<Resource | null>(null);

  useEffect(() => {
    if (!loading && (!user || !MODERATOR_ROLES.includes(user.role))) {
      navigate({ to: "/" });
    }
  }, [loading, user, navigate]);

  useEffect(() => setPage(1), [q, type, status]);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-resources", q, type, status, page],
    queryFn: () =>
      resourcesApi.adminList({
        q: q || undefined,
        type: type === "all" ? undefined : type,
        status: status === "all" ? undefined : status,
        page,
        pageSize,
      }),
  });

  const invalidate = () =>
    qc.invalidateQueries({ queryKey: ["admin-resources"] });

  const handlePublish = async (r: Resource) => {
    await resourcesApi.setStatus(r.id, "PUBLICADO");
    toast.success("Recurso publicado");
    invalidate();
  };

  const handleUnpublish = async () => {
    if (!toUnpublish) return;
    await resourcesApi.setStatus(toUnpublish.id, "BAJA");
    toast.success("Recurso dado de baja");
    setToUnpublish(null);
    invalidate();
  };

  const totalPages = data ? Math.max(1, Math.ceil(data.total / pageSize)) : 1;

  const statusBadge = (s: ResourceStatus) => (
    <Badge
      variant={
        s === "PUBLICADO" ? "default" : s === "BAJA" ? "destructive" : "secondary"
      }
    >
      {RESOURCE_STATUS_LABEL[s]}
    </Badge>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold">
          Administrar recursos
        </h1>
        <p className="text-sm text-muted-foreground">
          Revisá los documentos subidos: hacelos públicos o dalos de baja.
        </p>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por título, materia o autor…"
            className="pl-9"
          />
        </div>
        <Select
          value={type}
          onValueChange={(v) => setType(v as ResourceType | "all")}
        >
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los tipos</SelectItem>
            {RESOURCE_TYPES.map((t) => (
              <SelectItem key={t} value={t}>
                {RESOURCE_TYPE_LABEL[t]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={status}
          onValueChange={(v) => setStatus(v as ResourceStatus | "all")}
        >
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los estados</SelectItem>
            <SelectItem value="PUBLICADO">Público</SelectItem>
            <SelectItem value="PENDIENTE">Pendiente</SelectItem>
            <SelectItem value="BAJA">Dado de baja</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Recurso</TableHead>
              <TableHead>Autor</TableHead>
              <TableHead>Tipo / Formato</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Subido</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-8 text-center text-muted-foreground"
                >
                  Cargando…
                </TableCell>
              </TableRow>
            )}
            {!isLoading && data?.items.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-8 text-center text-muted-foreground"
                >
                  Sin resultados.
                </TableCell>
              </TableRow>
            )}
            {data?.items.map((r) => (
              <TableRow key={r.id}>
                <TableCell>
                  <div className="max-w-xs truncate font-medium">{r.title}</div>
                  <div className="text-xs text-muted-foreground">
                    {r.subject} · {r.year}
                  </div>
                </TableCell>
                <TableCell className="text-sm">
                  <div>{r.author.fullName}</div>
                  <div className="text-xs text-muted-foreground">
                    @{r.author.username}
                  </div>
                </TableCell>
                <TableCell className="text-sm">
                  <Badge variant="secondary">{RESOURCE_TYPE_LABEL[r.type]}</Badge>{" "}
                  <span className="text-xs text-muted-foreground">
                    {RESOURCE_FORMAT_LABEL[r.format]}
                  </span>
                </TableCell>
                <TableCell>{statusBadge(r.status)}</TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {new Date(r.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex gap-2">
                    <Button asChild size="sm" variant="outline">
                      <Link to="/recursos/$id" params={{ id: r.id }}>
                        <Eye className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handlePublish(r)}
                      disabled={r.status === "PUBLICADO"}
                    >
                      <CheckCircle2 className="mr-1 h-4 w-4" /> Publicar
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setToUnpublish(r)}
                      disabled={r.status === "BAJA"}
                    >
                      <Ban className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="mt-4 flex items-center justify-between text-sm">
        <div className="text-muted-foreground">
          {data ? `${data.total} recursos` : ""}
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Anterior
          </Button>
          <span className="text-muted-foreground">
            Página {page} de {totalPages}
          </span>
          <Button
            size="sm"
            variant="outline"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Siguiente
          </Button>
        </div>
      </div>

      <AlertDialog
        open={!!toUnpublish}
        onOpenChange={(o) => !o && setToUnpublish(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Dar de baja recurso</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Seguro que querés dar de baja{" "}
              <span className="font-medium">{toUnpublish?.title}</span>? Dejará de
              estar visible para la comunidad.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleUnpublish}>
              Dar de baja
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
