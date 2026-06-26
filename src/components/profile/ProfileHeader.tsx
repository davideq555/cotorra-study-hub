import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { User, UserStats } from "@/lib/api/types";

interface Props {
  user: User;
  stats?: UserStats;
}

export function ProfileHeader({ user, stats }: Props) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 sm:flex sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar className="h-16 w-16 shrink-0">
            <AvatarFallback className="bg-primary-soft text-xl">
              {user.fullName.slice(0, 1)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <h1 className="truncate font-display text-2xl font-bold">
              {user.fullName}
            </h1>
            <p className="truncate text-sm text-muted-foreground">
              @{user.username}
              {user.career && ` · ${user.career}`}
              {user.university && ` · ${user.university}`}
            </p>
          </div>
        </div>
        <Button variant="outline" size="sm">
          Seguir
        </Button>
      </div>

      {user.bio && (
        <p className="mt-4 max-w-2xl text-sm text-muted-foreground">{user.bio}</p>
      )}

      {stats && (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { l: "Subidas", v: stats.uploads },
            { l: "Descargas", v: stats.downloads },
            { l: "Likes", v: stats.likes },
            { l: "Puntos", v: stats.points },
          ].map((s) => (
            <div
              key={s.l}
              className="rounded-lg border border-border bg-background px-3 py-2"
            >
              <div className="text-xs text-muted-foreground">{s.l}</div>
              <div className="font-display text-lg font-semibold">{s.v}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
