import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Download,
  Heart,
  FileText,
  MoreVertical,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import {
  RESOURCE_FORMAT_LABEL,
  RESOURCE_TYPE_LABEL,
  type Resource,
} from "@/lib/api/types";
import { resources } from "@/lib/api/endpoints/resources";

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86_400_000);
  if (days < 1) return "hoy";
  if (days < 7) return `hace ${days}d`;
  if (days < 30) return `hace ${Math.floor(days / 7)}sem`;
  return `hace ${Math.floor(days / 30)}m`;
}

function fileSize(kb?: number) {
  if (!kb) return null;
  if (kb > 1024) return `${(kb / 1024).toFixed(1)} MB`;
  return `${kb} KB`;
}

export function ResourceCard({
  resource,
  owner = false,
}: {
  resource: Resource;
  owner?: boolean;
}) {
  const size = fileSize(resource.fileSizeKb);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const remove = useMutation({
    mutationFn: () => resources.remove(resource.id),
    onSuccess: () => {
      toast.success("Recurso eliminado");
      queryClient.invalidateQueries({ queryKey: ["resources"] });
    },
    onError: () => toast.error("No se pudo eliminar"),
  });

  return (
    <Card className="group relative flex flex-col gap-3 p-4 transition hover:border-primary/40 hover:shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="secondary" className="bg-primary-soft text-foreground">
            {RESOURCE_TYPE_LABEL[resource.type]}
          </Badge>
          <Badge variant="outline" className="text-[10px] font-medium">
            {RESOURCE_FORMAT_LABEL[resource.format]}
          </Badge>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-xs text-muted-foreground">
            {timeAgo(resource.createdAt)}
          </span>
          {owner && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  aria-label="Acciones"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem
                  onClick={() =>
                    navigate({
                      to: "/recursos/$id",
                      params: { id: resource.id },
                    })
                  }
                >
                  <Eye className="mr-2 h-4 w-4" /> Ver
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    navigate({
                      to: "/recursos/$id/editar",
                      params: { id: resource.id },
                    })
                  }
                >
                  <Pencil className="mr-2 h-4 w-4" /> Editar
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={() => setConfirmOpen(true)}
                >
                  <Trash2 className="mr-2 h-4 w-4" /> Eliminar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      <Link
        to="/recursos/$id"
        params={{ id: resource.id }}
        className="min-w-0 outline-none"
      >
        <h3 className="truncate font-display text-base font-semibold leading-tight group-hover:text-primary">
          {resource.title}
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
          {resource.description}
        </p>
      </Link>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span className="font-medium text-foreground/80">{resource.subject}</span>
        <span>·</span>
        <span>{resource.career}</span>
        <span>·</span>
        <span>{resource.year}</span>
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-border pt-3">
        <Link
          to="/perfil/$username"
          params={{ username: resource.author.username }}
          className="flex min-w-0 items-center gap-2"
        >
          <Avatar className="h-6 w-6 shrink-0">
            <AvatarFallback className="bg-muted text-[10px]">
              {resource.author.fullName.slice(0, 1)}
            </AvatarFallback>
          </Avatar>
          <span className="truncate text-xs text-muted-foreground hover:text-foreground">
            @{resource.author.username}
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Heart className="h-3.5 w-3.5" /> {resource.likes}
          </span>
          <span className="inline-flex items-center gap-1">
            <Download className="h-3.5 w-3.5" /> {resource.downloads}
          </span>
          {size && (
            <span className="hidden items-center gap-1 sm:inline-flex">
              <FileText className="h-3.5 w-3.5" /> {size}
            </span>
          )}
        </div>
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar este recurso?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Se eliminará{" "}
              <span className="font-medium text-foreground">
                {resource.title}
              </span>{" "}
              de forma permanente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={remove.isPending}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={remove.isPending}
              onClick={(e) => {
                e.preventDefault();
                remove.mutate();
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {remove.isPending ? "Eliminando…" : "Eliminar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
