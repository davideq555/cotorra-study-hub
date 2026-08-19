import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ChevronDown, ChevronRight, Plus, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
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
  careers as careersApi,
  MATERIA_TIPO_LABEL,
  type MateriaTipo,
} from "@/lib/api/endpoints/careers";
import { useAuth } from "@/lib/auth/AuthContext";

export const Route = createFileRoute("/admin/carreras")({
  head: () => ({
    meta: [
      { title: "Administrar carreras · Cotorra" },
      {
        name: "description",
        content:
          "Panel de administración de carreras y materias de la universidad en Cotorra.",
      },
      { property: "og:title", content: "Administrar carreras · Cotorra" },
      {
        property: "og:description",
        content: "Gestioná carreras y agregá materias optativas o de cambio de plan.",
      },
    ],
  }),
  component: AdminCareersPage,
});

function AdminCareersPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<{
    nombre: string;
    carrera: string;
    tipo: MateriaTipo;
    anio: string;
  }>({ nombre: "", carrera: "", tipo: "OPTATIVA", anio: "" });
  const pageSize = 8;

  useEffect(() => {
    if (!loading && (!user || user.role !== "admin")) navigate({ to: "/" });
  }, [loading, user, navigate]);

  useEffect(() => setPage(1), [q]);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-careers", q],
    queryFn: () => careersApi.list(q || undefined),
  });

  const items = data ?? [];
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const pageItems = items.slice((page - 1) * pageSize, page * pageSize);

  const openFor = (carrera: string) => {
    setForm({ nombre: "", carrera, tipo: "OPTATIVA", anio: "" });
    setOpen(true);
  };

  const submit = async () => {
    if (!form.nombre.trim()) {
      toast.error("Ingresá el nombre de la materia");
      return;
    }
    if (!form.carrera) {
      toast.error("Seleccioná una carrera");
      return;
    }
    setSaving(true);
    try {
      await careersApi.addMateria({
        nombre: form.nombre,
        carrera: form.carrera,
        tipo: form.tipo,
        anio: form.anio ? Number(form.anio) : undefined,
      });
      toast.success("Materia agregada");
      setOpen(false);
      setExpanded(form.carrera);
      qc.invalidateQueries({ queryKey: ["admin-careers"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "No se pudo agregar la materia");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold">Administrar carreras</h1>
          <p className="text-sm text-muted-foreground">
            Consultá las carreras de la universidad y agregá materias optativas o por
            cambio de plan.
          </p>
        </div>
        <Button onClick={() => openFor(items[0]?.nombre ?? "")}>
          <Plus className="mr-1.5 h-4 w-4" /> Nueva materia
        </Button>
      </div>

      <div className="relative mb-4">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar carrera…"
          className="pl-9"
        />
      </div>

      <div className="rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10" />
              <TableHead>Carrera</TableHead>
              <TableHead>Materias</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={4} className="py-8 text-center text-muted-foreground">
                  Cargando…
                </TableCell>
              </TableRow>
            )}
            {!isLoading && pageItems.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="py-8 text-center text-muted-foreground">
                  Sin resultados.
                </TableCell>
              </TableRow>
            )}
            {pageItems.map((c) => (
              <>
                <TableRow key={c.nombre}>
                  <TableCell>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() =>
                        setExpanded((e) => (e === c.nombre ? null : c.nombre))
                      }
                      aria-label="Ver materias"
                    >
                      {expanded === c.nombre ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </Button>
                  </TableCell>
                  <TableCell className="font-medium">{c.nombre}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{c.materias.length}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="outline" onClick={() => openFor(c.nombre)}>
                      <Plus className="mr-1 h-4 w-4" /> Agregar materia
                    </Button>
                  </TableCell>
                </TableRow>
                {expanded === c.nombre && (
                  <TableRow key={`${c.nombre}-materias`}>
                    <TableCell colSpan={4} className="bg-muted/40">
                      {c.materias.length === 0 ? (
                        <p className="py-2 text-sm text-muted-foreground">
                          Esta carrera todavía no tiene materias cargadas.
                        </p>
                      ) : (
                        <ul className="grid gap-2 py-2 sm:grid-cols-2">
                          {c.materias.map((m) => (
                            <li
                              key={m.id}
                              className="flex items-center justify-between gap-2 rounded-md border border-border bg-background px-3 py-2 text-sm"
                            >
                              <span>{m.nombre.split(" — ")[0]}</span>
                              <span className="flex items-center gap-2">
                                {m.anio && (
                                  <span className="text-xs text-muted-foreground">
                                    {m.anio}° año
                                  </span>
                                )}
                                <Badge variant="outline">
                                  {MATERIA_TIPO_LABEL[m.tipo ?? "OBLIGATORIA"]}
                                </Badge>
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </TableCell>
                  </TableRow>
                )}
              </>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="mt-4 flex items-center justify-between text-sm">
        <div className="text-muted-foreground">{items.length} carreras</div>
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

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nueva materia</DialogTitle>
            <DialogDescription>
              Agregá una materia optativa o incorporada por cambio de plan.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="carrera">Carrera</Label>
              <Select
                value={form.carrera}
                onValueChange={(v) => setForm((f) => ({ ...f, carrera: v }))}
              >
                <SelectTrigger id="carrera">
                  <SelectValue placeholder="Seleccioná una carrera" />
                </SelectTrigger>
                <SelectContent>
                  {items.map((c) => (
                    <SelectItem key={c.nombre} value={c.nombre}>
                      {c.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="nombre">Nombre de la materia</Label>
              <Input
                id="nombre"
                value={form.nombre}
                onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
                placeholder="Ej. Ingeniería de Software II"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="tipo">Tipo</Label>
                <Select
                  value={form.tipo}
                  onValueChange={(v) => setForm((f) => ({ ...f, tipo: v as MateriaTipo }))}
                >
                  <SelectTrigger id="tipo">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="OPTATIVA">Optativa</SelectItem>
                    <SelectItem value="CAMBIO_PLAN">Cambio de plan</SelectItem>
                    <SelectItem value="OBLIGATORIA">Obligatoria</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="anio">Año (opcional)</Label>
                <Input
                  id="anio"
                  type="number"
                  min={1}
                  max={7}
                  value={form.anio}
                  onChange={(e) => setForm((f) => ({ ...f, anio: e.target.value }))}
                  placeholder="Ej. 3"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={submit} disabled={saving}>
              {saving ? "Guardando…" : "Agregar materia"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
