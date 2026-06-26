import { Link } from "@tanstack/react-router";
import { Download, Heart, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  RESOURCE_FORMAT_LABEL,
  RESOURCE_TYPE_LABEL,
  type Resource,
} from "@/lib/api/types";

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

export function ResourceCard({ resource }: { resource: Resource }) {
  const size = fileSize(resource.fileSizeKb);
  return (
    <Card className="group flex flex-col gap-3 p-4 transition hover:border-primary/40 hover:shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="secondary" className="bg-primary-soft text-foreground">
            {RESOURCE_TYPE_LABEL[resource.type]}
          </Badge>
          <Badge variant="outline" className="text-[10px] font-medium">
            {RESOURCE_FORMAT_LABEL[resource.format]}
          </Badge>
        </div>
        <span className="text-xs text-muted-foreground">
          {timeAgo(resource.createdAt)}
        </span>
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
    </Card>
  );
}
