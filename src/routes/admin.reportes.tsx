import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { CheckCircle2, Eye, Search, Trash2, XCircle } from "lucide-react";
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
import {
  interactions,
  REPORT_REASON_LABEL,
  REPORT_STATUS_LABEL,
  type Report,
  type ReportStatus,
  type ReportTarget,
} from "@/lib/api/endpoints/interactions";
import { useAuth } from "@/lib/auth/AuthContext";

const MODERATOR_ROLES = ["admin", "colaborador", "docente"];

export const Route = createFileRoute("/admin/reportes")({
  head: () => ({
    meta: [
      { title: "Administrar reportes · Cotorra" },
      {
        name: "description",
        content:
          "Revisá y gestioná los reportes de documentos y comentarios enviados por la comunidad de Cotorra.",
      },
      { property: "og:title", content: "Administrar reportes · Cotorra" },
      {
        property: "og:description",
        content: "Panel de moderación de reportes en Cotorra.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminReportsPage,
});

function AdminReportsPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [q, setQ] = useState("");
  const [target, setTarget] = useState<ReportTarget | "all">("all");
  const [status, setStatus] = useState<ReportStatus | "all">("all");
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [toDelete, setToDelete] = useState<Report | null>(null);

  useEffect(() => {
    if (!loading && (!user || !MODERATOR_ROLES.includes(user.role))) {
      navigate({ to: "/" });
    }
  }, [loading, user, navigate]);

  useEffect(() => setPage(1), [q, target, status]);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-reports", q, target, status, page],
    queryFn: () =>
      interactions.listReports({
        q: q || undefined,
        target: target === "all" ? undefined : target,
        status: status === "all" ? undefined : status,
        page,
        pageSize,
      }),
  });

  const invalidate = () =>
    qc.invalidateQueries({ queryKey: ["admin-reports"] });

  const handleStatus = async (r: Report, next: ReportStatus) => {
    await interactions.setReportStatus(r.id, next);
    toast.success(
      next === "RESUELTO" ? "Reporte marcado como resuelto" : "Reporte descartado",
    );
    invalidate();
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    await interactions.deleteReport(toDelete.id);
    toast.success("Reporte eliminado");
    setToDelete(null);
    invalidate();
  };

  const totalPages = data ? Math.max(1, Math.ceil(data.total / pageSize)) : 1;

  const statusBadge = (s: ReportStatus) => (
    <Badge
      variant={
        s === "PENDIENTE"
          ? "default"
          : s === "DESCARTADO"
            ? "secondary"
            : "outline"
      }
    >
      {REPORT_STATUS_LABEL[s]}
    </Badge>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold">
          Administrar reportes
        </h1>
        <p className="text-sm text-muted-foreground">
          Revisá los reportes de documentos y comentarios enviados por la
          comunidad.
        </p>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por contenido, motivo o usuario…"
            className="pl-9"
          />
        </div>
        <Select
          value={target}
          onValueChange={(v) => setTarget(v as ReportTarget | "all")}
        >
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todo el contenido</SelectItem>
            <SelectItem value="resource">Documentos</SelectItem>
            <SelectItem value="comment">Comentarios</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={status}
          onValueChange={(v) => setStatus(v as ReportStatus | "all")}
        >
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los estados</SelectItem>
            <SelectItem value="PENDIENTE">Pendiente</SelectItem>
            <SelectItem value="RESUELTO">Resuelto</SelectItem>
            <SelectItem value="DESCARTADO">Descartado</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Contenido reportado</TableHead>
              <TableHead>Motivo</TableHead>
              <TableHead>Reportado por</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Fecha</TableHead>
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
                  Sin reportes.
                </TableCell>
              </TableRow>
            )}
            {data?.items.map((r) => (
              <TableRow key={r.id}>
                <TableCell>
                  <div className="max-w-xs truncate font-medium">
                    {r.targetTitle}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {r.target === "resource" ? "Documento" : "Comentario"}
                  </div>
                </TableCell>
                <TableCell className="text-sm">
                  <Badge variant="secondary">
                    {REPORT_REASON_LABEL[r.reason] ?? r.reason}
                  </Badge>
                  {r.detail && (
                    <div className="mt-1 max-w-xs truncate text-xs text-muted-foreground">
                      {r.detail}
                    </div>
                  )}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  @{r.reporterUsername}
                </TableCell>
                <TableCell>{statusBadge(r.status)}</TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {new Date(r.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex gap-2">
                    {r.target === "resource" && (
                      <Button asChild size="sm" variant="outline">
                        <Link to="/recursos/$id" params={{ id: r.targetId }}>
                          <Eye className="h-4 w-4" />
                        </Link>
                      </Button>
                    )}
                    <Button
                      size="sm"
                      onClick={() => handleStatus(r, "RESUELTO")}
                      disabled={r.status === "RESUELTO"}
                    >
                      <CheckCircle2 className="mr-1 h-4 w-4" /> Resolver
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatus(r, "DESCARTADO")}
                      disabled={r.status === "DESCARTADO"}
                    >
                      <XCircle className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setToDelete(r)}
                    >
                      <Trash2 className="h-4 w-4" />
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
          {data ? `${data.total} reportes` : ""}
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
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar reporte</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Seguro que querés eliminar este reporte? Esta acción no se puede
              deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
