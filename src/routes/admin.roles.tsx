import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { Check, Paperclip, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  roleRequests as api,
  ROLE_REQUEST_STATUS_LABEL,
  type RoleRequest,
  type RoleRequestStatus,
} from "@/lib/api/endpoints/roleRequests";
import { USER_ROLE_LABEL, type UserRole } from "@/lib/api/types";
import { useAuth } from "@/lib/auth/AuthContext";

export const Route = createFileRoute("/admin/roles")({
  head: () => ({
    meta: [
      { title: "Administrar roles · Cotorra" },
      {
        name: "description",
        content:
          "Revisá y resolvé las solicitudes de cambio de rol y asigná materias a los docentes.",
      },
      { property: "og:title", content: "Administrar roles · Cotorra" },
      {
        property: "og:description",
        content:
          "Revisá y resolvé las solicitudes de cambio de rol en Cotorra.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminRolesPage,
});

const STATUS_VARIANT: Record<RoleRequestStatus, "secondary" | "default" | "outline"> = {
  PENDIENTE: "secondary",
  APROBADA: "default",
  RECHAZADA: "outline",
};

function AdminRolesPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [q, setQ] = useState("");
  const [role, setRole] = useState<UserRole | "all">("all");
  const [status, setStatus] = useState<RoleRequestStatus | "all">("all");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [selected, setSelected] = useState<RoleRequest | null>(null);
  const [materiaIds, setMateriaIds] = useState<number[]>([]);
  const [materiaQuery, setMateriaQuery] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && (!user || user.role !== "admin")) navigate({ to: "/" });
  }, [loading, user, navigate]);

  useEffect(() => setPage(1), [q, role, status]);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-role-requests", q, role, status, page],
    queryFn: () =>
      api.list({
        q: q || undefined,
        role: role === "all" ? undefined : role,
        status,
        page,
        pageSize,
      }),
  });

  const { data: materias } = useQuery({
    queryKey: ["materias"],
    queryFn: () => api.materias(),
  });

  const filteredMaterias = useMemo(() => {
    const list = materias ?? [];
    if (!materiaQuery.trim()) return list;
    const s = materiaQuery.toLowerCase();
    return list.filter((m) => m.nombre.toLowerCase().includes(s));
  }, [materias, materiaQuery]);

  const invalidate = () =>
    qc.invalidateQueries({ queryKey: ["admin-role-requests"] });

  const openReview = (r: RoleRequest) => {
    setSelected(r);
    setMateriaIds(r.materiaIds ?? []);
    setMateriaQuery("");
  };

  const handleApprove = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await api.approve(selected.id, materiaIds);
      toast.success(
        selected.requestedRole === "docente"
          ? "Rol docente asignado con sus materias"
          : "Solicitud aprobada",
      );
      setSelected(null);
      invalidate();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "No se pudo aprobar");
    } finally {
      setSaving(false);
    }
  };

  const handleReject = async (r: RoleRequest) => {
    await api.reject(r.id);
    toast.success("Solicitud rechazada");
    setSelected(null);
    invalidate();
  };

  const totalPages = data ? Math.max(1, Math.ceil(data.total / pageSize)) : 1;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold">Administrar roles</h1>
        <p className="text-sm text-muted-foreground">
          Solicitudes de cambio de rol. Al aprobar un docente podés asignarle
          las materias correspondientes.
        </p>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por nombre, usuario o email…"
            className="pl-9"
          />
        </div>
        <Select value={role} onValueChange={(v) => setRole(v as UserRole | "all")}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Rol solicitado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los roles</SelectItem>
            <SelectItem value="docente">Docente</SelectItem>
            <SelectItem value="colaborador">Colaborador</SelectItem>
            <SelectItem value="admin">Administrador</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={status}
          onValueChange={(v) => setStatus(v as RoleRequestStatus | "all")}
        >
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="PENDIENTE">Pendientes</SelectItem>
            <SelectItem value="APROBADA">Aprobadas</SelectItem>
            <SelectItem value="RECHAZADA">Rechazadas</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Usuario</TableHead>
              <TableHead>Rol actual</TableHead>
              <TableHead>Rol solicitado</TableHead>
              <TableHead className="hidden md:table-cell">Motivo</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="hidden sm:table-cell">Fecha</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={7} className="py-8 text-center text-muted-foreground">
                  Cargando…
                </TableCell>
              </TableRow>
            )}
            {!isLoading && data?.items.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-8 text-center text-muted-foreground">
                  Sin solicitudes.
                </TableCell>
              </TableRow>
            )}
            {data?.items.map((r) => (
              <TableRow key={r.id}>
                <TableCell>
                  <div className="font-medium">{r.user.fullName}</div>
                  <div className="text-xs text-muted-foreground">
                    @{r.user.username}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{USER_ROLE_LABEL[r.user.role]}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary">
                    {USER_ROLE_LABEL[r.requestedRole]}
                  </Badge>
                </TableCell>
                <TableCell className="hidden max-w-xs md:table-cell">
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {r.reason}
                  </p>
                  {r.fileName && (
                    <span className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <Paperclip className="h-3 w-3" /> {r.fileName}
                    </span>
                  )}
                </TableCell>
                <TableCell>
                  <Badge variant={STATUS_VARIANT[r.status]}>
                    {ROLE_REQUEST_STATUS_LABEL[r.status]}
                  </Badge>
                </TableCell>
                <TableCell className="hidden text-sm text-muted-foreground sm:table-cell">
                  {new Date(r.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => openReview(r)}
                      disabled={r.status !== "PENDIENTE"}
                    >
                      Revisar
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleReject(r)}
                      disabled={r.status !== "PENDIENTE"}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {data?.total ?? 0} solicitudes
        </p>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Anterior
          </Button>
          <span className="text-sm text-muted-foreground">
            {page} / {totalPages}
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

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              Solicitud de {selected ? USER_ROLE_LABEL[selected.requestedRole] : ""}
            </DialogTitle>
            <DialogDescription>
              {selected?.user.fullName} · @{selected?.user.username}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="rounded-md border border-border bg-muted/30 p-3 text-sm">
              {selected?.reason}
              {selected?.fileName && (
                <div className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Paperclip className="h-3 w-3" /> {selected.fileName}
                </div>
              )}
            </div>

            {selected?.requestedRole === "docente" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">Materias asignadas</p>
                  <span className="text-xs text-muted-foreground">
                    {materiaIds.length} seleccionadas
                  </span>
                </div>
                <Input
                  value={materiaQuery}
                  onChange={(e) => setMateriaQuery(e.target.value)}
                  placeholder="Buscar materia…"
                />
                <div className="max-h-56 space-y-1 overflow-y-auto rounded-md border border-border p-2">
                  {filteredMaterias.length === 0 && (
                    <p className="py-4 text-center text-sm text-muted-foreground">
                      Sin materias.
                    </p>
                  )}
                  {filteredMaterias.map((m) => {
                    const checked = materiaIds.includes(m.id);
                    return (
                      <label
                        key={m.id}
                        className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted"
                      >
                        <Checkbox
                          checked={checked}
                          onCheckedChange={(v) =>
                            setMateriaIds((prev) =>
                              v ? [...prev, m.id] : prev.filter((x) => x !== m.id),
                            )
                          }
                        />
                        <span>{m.nombre}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              variant="outline"
              onClick={() => selected && handleReject(selected)}
            >
              <X className="mr-1.5 h-4 w-4" /> Rechazar
            </Button>
            <Button onClick={handleApprove} disabled={saving}>
              <Check className="mr-1.5 h-4 w-4" />
              {saving ? "Guardando…" : "Aprobar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
