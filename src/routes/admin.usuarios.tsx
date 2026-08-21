import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Search,
  ShieldCheck,
  Trash2,
  XCircle,
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { users as usersApi } from "@/lib/api/endpoints/users";
import {
  USER_ROLES,
  USER_ROLE_LABEL,
  type User,
  type UserRole,
} from "@/lib/api/types";
import { useAuth } from "@/lib/auth/AuthContext";

export const Route = createFileRoute("/admin/usuarios")({
  head: () => ({
    meta: [{ title: "Administrar usuarios · Cotorra" }],
  }),
  component: AdminUsersPage,
});

function AdminUsersPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [q, setQ] = useState("");
  const [role, setRole] = useState<UserRole | "all">("all");
  const [verified, setVerified] = useState<"all" | "yes" | "no">("all");
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [toDelete, setToDelete] = useState<User | null>(null);
  const [subjectsUser, setSubjectsUser] = useState<User | null>(null);
  const [subjectIds, setSubjectIds] = useState<number[]>([]);
  const [subjectQuery, setSubjectQuery] = useState("");
  const [loadingSubjects, setLoadingSubjects] = useState(false);
  const [savingSubjects, setSavingSubjects] = useState(false);

  useEffect(() => {
    if (!loading && (!user || user.role !== "admin")) {
      navigate({ to: "/" });
    }
  }, [loading, user, navigate]);

  useEffect(() => setPage(1), [q, role, verified]);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-users", q, role, verified, page],
    queryFn: () =>
      usersApi.list({
        q: q || undefined,
        role: role === "all" ? undefined : role,
        verified,
        page,
        pageSize,
      }),
  });

  const { data: materias } = useQuery({
    queryKey: ["materias"],
    queryFn: () => usersApi.materias(),
  });

  const filteredMaterias = useMemo(() => {
    const list = materias ?? [];
    if (!subjectQuery.trim()) return list;
    const s = subjectQuery.toLowerCase();
    return list.filter((m) => m.nombre.toLowerCase().includes(s));
  }, [materias, subjectQuery]);

  const invalidate = () => qc.invalidateQueries({ queryKey: ["admin-users"] });

  const handleVerify = async (u: User) => {
    await usersApi.setVerified(u.id, !u.verified);
    toast.success(u.verified ? "Verificación removida" : "Usuario verificado");
    invalidate();
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    await usersApi.remove(toDelete.id);
    toast.success("Usuario eliminado");
    setToDelete(null);
    invalidate();
  };

  const openSubjects = async (u: User) => {
    setSubjectsUser(u);
    setSubjectQuery("");
    setSubjectIds([]);
    setLoadingSubjects(true);
    try {
      setSubjectIds(await usersApi.teacherSubjects(u.id));
    } finally {
      setLoadingSubjects(false);
    }
  };

  const handleSaveSubjects = async () => {
    if (!subjectsUser) return;
    setSavingSubjects(true);
    try {
      await usersApi.setTeacherSubjects(subjectsUser.id, subjectIds);
      toast.success("Materias actualizadas");
      setSubjectsUser(null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "No se pudo guardar");
    } finally {
      setSavingSubjects(false);
    }
  };

  const totalPages = data ? Math.max(1, Math.ceil(data.total / pageSize)) : 1;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold">Administrar usuarios</h1>
        <p className="text-sm text-muted-foreground">
          Lista, verifica y elimina usuarios de la plataforma.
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
            <SelectValue placeholder="Rol" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los roles</SelectItem>
            {USER_ROLES.map((r) => (
              <SelectItem key={r} value={r}>
                {USER_ROLE_LABEL[r]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={verified} onValueChange={(v) => setVerified(v as typeof verified)}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Verificación" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="yes">Verificados</SelectItem>
            <SelectItem value="no">No verificados</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Usuario</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Rol</TableHead>
              <TableHead>Verificado</TableHead>
              <TableHead>Alta</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                  Cargando…
                </TableCell>
              </TableRow>
            )}
            {!isLoading && data?.items.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                  Sin resultados.
                </TableCell>
              </TableRow>
            )}
            {data?.items.map((u) => (
              <TableRow key={u.id}>
                <TableCell>
                  <div className="font-medium">{u.fullName}</div>
                  <div className="text-xs text-muted-foreground">@{u.username}</div>
                </TableCell>
                <TableCell className="text-sm">{u.email}</TableCell>
                <TableCell>
                  <Badge variant="secondary">{USER_ROLE_LABEL[u.role]}</Badge>
                </TableCell>
                <TableCell>
                  {u.verified ? (
                    <span className="inline-flex items-center gap-1 text-sm text-emerald-600">
                      <CheckCircle2 className="h-4 w-4" /> Sí
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                      <XCircle className="h-4 w-4" /> No
                    </span>
                  )}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {new Date(u.joinedAt).toLocaleDateString()}
                </TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex gap-2">
                    <Button
                      size="sm"
                      variant={u.verified ? "outline" : "default"}
                      onClick={() => handleVerify(u)}
                    >
                      <ShieldCheck className="mr-1 h-4 w-4" />
                      {u.verified ? "Quitar" : "Verificar"}
                    </Button>
                    {u.role === "docente" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openSubjects(u)}
                      >
                        <BookOpen className="mr-1 h-4 w-4" /> Materias
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setToDelete(u)}
                      disabled={u.id === user?.id}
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
          {data ? `${data.total} usuarios` : ""}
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

      <Dialog
        open={!!subjectsUser}
        onOpenChange={(o) => !o && setSubjectsUser(null)}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Materias del docente</DialogTitle>
            <DialogDescription>
              {subjectsUser?.fullName} · @{subjectsUser?.username}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">Asignación de materias</p>
              <span className="text-xs text-muted-foreground">
                {subjectIds.length} seleccionadas
              </span>
            </div>
            <Input
              value={subjectQuery}
              onChange={(e) => setSubjectQuery(e.target.value)}
              placeholder="Buscar materia…"
            />
            <div className="max-h-64 space-y-1 overflow-y-auto rounded-md border border-border p-2">
              {loadingSubjects && (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  Cargando…
                </p>
              )}
              {!loadingSubjects && filteredMaterias.length === 0 && (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  Sin materias.
                </p>
              )}
              {!loadingSubjects &&
                filteredMaterias.map((m) => (
                  <label
                    key={m.id}
                    className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted"
                  >
                    <Checkbox
                      checked={subjectIds.includes(m.id)}
                      onCheckedChange={(v) =>
                        setSubjectIds((prev) =>
                          v ? [...prev, m.id] : prev.filter((x) => x !== m.id),
                        )
                      }
                    />
                    <span>{m.nombre}</span>
                    <span className="ml-auto text-xs text-muted-foreground">
                      {m.carrera}
                    </span>
                  </label>
                ))}
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" onClick={() => setSubjectsUser(null)}>
              Cancelar
            </Button>
            <Button onClick={handleSaveSubjects} disabled={savingSubjects}>
              {savingSubjects ? "Guardando…" : "Guardar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar usuario</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Seguro que querés eliminar a{" "}
              <span className="font-medium">{toDelete?.fullName}</span>? Esta acción
              no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Eliminar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
