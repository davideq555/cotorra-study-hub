import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Bell, CheckCheck, Search } from "lucide-react";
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
  notifications,
  NOTIFICATION_TYPE_LABEL,
  type NotificationType,
} from "@/lib/api/endpoints/notifications";

export const Route = createFileRoute("/notificaciones")({
  head: () => ({
    meta: [
      { title: "Notificaciones · Cotorra" },
      {
        name: "description",
        content:
          "Revisá todas tus notificaciones de Cotorra: comentarios, favoritos, descargas y avisos del sistema.",
      },
      { property: "og:title", content: "Notificaciones · Cotorra" },
      {
        property: "og:description",
        content: "Historial completo de notificaciones de tu cuenta en Cotorra.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: NotificacionesPage,
});

const PAGE_SIZE = 10;

function NotificacionesPage() {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [type, setType] = useState<"all" | NotificationType>("all");
  const [status, setStatus] = useState<"all" | "read" | "unread">("all");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["notifications", "all"],
    queryFn: () => notifications.list(),
  });

  const filtered = (data ?? []).filter((n) => {
    const term = q.trim().toLowerCase();
    const matchesQ =
      !term ||
      n.title.toLowerCase().includes(term) ||
      n.message.toLowerCase().includes(term);
    const matchesType = type === "all" || n.type === type;
    const matchesStatus =
      status === "all" || (status === "read" ? n.read : !n.read);
    return matchesQ && matchesType && matchesStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 font-display text-2xl font-bold sm:text-3xl">
            <Bell className="h-6 w-6 text-primary" /> Notificaciones
          </h1>
          <p className="text-sm text-muted-foreground">
            Todas las novedades de tu cuenta.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={async () => {
            await notifications.markAllRead();
            qc.invalidateQueries({ queryKey: ["notifications"] });
          }}
        >
          <CheckCheck className="mr-2 h-4 w-4" /> Marcar todas como leídas
        </Button>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Buscar notificaciones…"
            className="pl-9"
          />
        </div>
        <Select
          value={type}
          onValueChange={(v) => {
            setType(v as typeof type);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-[170px]">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los tipos</SelectItem>
            {Object.entries(NOTIFICATION_TYPE_LABEL).map(([k, label]) => (
              <SelectItem key={k} value={k}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={status}
          onValueChange={(v) => {
            setStatus(v as typeof status);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas</SelectItem>
            <SelectItem value="unread">No leídas</SelectItem>
            <SelectItem value="read">Leídas</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="mt-4 rounded-xl border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[110px]">Estado</TableHead>
              <TableHead className="w-[140px]">Tipo</TableHead>
              <TableHead>Notificación</TableHead>
              <TableHead className="w-[170px]">Fecha</TableHead>
              <TableHead className="w-[120px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">
                  Cargando…
                </TableCell>
              </TableRow>
            )}
            {!isLoading && rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">
                  No hay notificaciones que coincidan.
                </TableCell>
              </TableRow>
            )}
            {rows.map((n) => (
              <TableRow key={n.id} className={n.read ? "" : "bg-muted/30"}>
                <TableCell>
                  <Badge variant={n.read ? "outline" : "default"}>
                    {n.read ? "Leída" : "Nueva"}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm">
                  {NOTIFICATION_TYPE_LABEL[n.type]}
                </TableCell>
                <TableCell>
                  <div className="text-sm font-medium">{n.title}</div>
                  <div className="text-xs text-muted-foreground">{n.message}</div>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {new Date(n.createdAt).toLocaleString("es-AR", {
                    dateStyle: "short",
                    timeStyle: "short",
                  })}
                </TableCell>
                <TableCell className="text-right">
                  {!n.read && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={async () => {
                        await notifications.markRead(n.id);
                        qc.invalidateQueries({ queryKey: ["notifications"] });
                      }}
                    >
                      Marcar leída
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
        <span>
          {filtered.length} notificación{filtered.length === 1 ? "" : "es"}
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={current <= 1}
            onClick={() => setPage(current - 1)}
          >
            Anterior
          </Button>
          <span>
            {current} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={current >= totalPages}
            onClick={() => setPage(current + 1)}
          >
            Siguiente
          </Button>
        </div>
      </div>
    </div>
  );
}
