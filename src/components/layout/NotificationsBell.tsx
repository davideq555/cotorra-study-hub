import { Link } from "@tanstack/react-router";
import { Bell, CheckCheck } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { notifications } from "@/lib/api/endpoints/notifications";

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diff / 3_600_000);
  if (h < 1) return "hace minutos";
  if (h < 24) return `hace ${h} h`;
  return `hace ${Math.floor(h / 24)} d`;
}

export function NotificationsBell() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["notifications", "recent"],
    queryFn: () => notifications.recent(5),
  });

  const unread = (data ?? []).filter((n) => !n.read).length;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label="Notificaciones"
        >
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
              {unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b border-border px-3 py-2">
          <span className="text-sm font-medium">Notificaciones</span>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs"
            onClick={async () => {
              await notifications.markAllRead();
              qc.invalidateQueries({ queryKey: ["notifications"] });
            }}
          >
            <CheckCheck className="mr-1 h-3.5 w-3.5" /> Marcar leídas
          </Button>
        </div>
        <ScrollArea className="max-h-80">
          <ul className="divide-y divide-border">
            {(data ?? []).map((n) => (
              <li
                key={n.id}
                className={`px-3 py-2.5 ${n.read ? "" : "bg-muted/40"}`}
              >
                <div className="flex items-start gap-2">
                  {!n.read && (
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-medium leading-tight">
                      {n.title}
                    </p>
                    <p className="text-xs text-muted-foreground">{n.message}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {timeAgo(n.createdAt)}
                    </p>
                  </div>
                </div>
              </li>
            ))}
            {(data ?? []).length === 0 && (
              <li className="px-3 py-8 text-center text-sm text-muted-foreground">
                No tenés notificaciones.
              </li>
            )}
          </ul>
        </ScrollArea>
        <div className="border-t border-border p-2">
          <Button asChild variant="secondary" size="sm" className="w-full">
            <Link to="/notificaciones">Ver más</Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
