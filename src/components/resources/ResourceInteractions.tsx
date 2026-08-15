import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowBigDown, ArrowBigUp, Heart, MessageSquare, Reply, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { StarRating } from "@/components/resources/StarRating";
import { ReportCommentDialog } from "@/components/resources/ReportCommentDialog";
import { interactions, type Comment } from "@/lib/api/endpoints/interactions";
import { useAuth } from "@/lib/auth/AuthContext";
import { cn } from "@/lib/utils";


function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86_400_000);
  if (days >= 1) return `hace ${days}d`;
  const hours = Math.floor(diff / 3_600_000);
  if (hours >= 1) return `hace ${hours}h`;
  const mins = Math.floor(diff / 60_000);
  if (mins >= 1) return `hace ${mins}m`;
  return "ahora";
}

export function ResourceInteractions({ resourceId }: { resourceId: string }) {
  const { user, isAuthenticated } = useAuth();
  const qc = useQueryClient();
  const userId = user?.id ?? null;

  const favKey = ["favorite", resourceId, userId];
  const ratingKey = ["rating", resourceId, userId];
  const commentsKey = ["comments", resourceId, userId];

  const { data: isFav = false } = useQuery({
    queryKey: favKey,
    queryFn: () => interactions.isFavorite(resourceId, userId),
    enabled: isAuthenticated,
  });

  const { data: rating } = useQuery({
    queryKey: ratingKey,
    queryFn: () => interactions.ratingSummary(resourceId, userId),
  });

  const { data: comments = [] } = useQuery({
    queryKey: commentsKey,
    queryFn: () => interactions.listComments(resourceId, userId),
  });

  const byParent = useMemo(() => {
    const map = new Map<string | null, Comment[]>();
    for (const c of comments) {
      const key = c.parentId ?? null;
      map.set(key, [...(map.get(key) ?? []), c]);
    }
    return map;
  }, [comments]);


  const toggleFav = useMutation({
    mutationFn: () => interactions.toggleFavorite(resourceId, userId!),
    onSuccess: (res) => {
      qc.setQueryData(favKey, res.favorite);
      toast.success(res.favorite ? "Agregado a favoritos" : "Quitado de favoritos");
    },
  });

  const rate = useMutation({
    mutationFn: (stars: number) => interactions.rate(resourceId, userId!, stars),
    onSuccess: (res) => {
      qc.setQueryData(ratingKey, res);
      toast.success("¡Gracias por tu valoración!");
    },
  });

  const [draft, setDraft] = useState("");
  const addComment = useMutation({
    mutationFn: () => interactions.addComment(resourceId, userId!, draft.trim()),
    onSuccess: () => {
      setDraft("");
      qc.invalidateQueries({ queryKey: commentsKey });
      toast.success("Comentario publicado");
    },
  });

  const removeComment = useMutation({
    mutationFn: (id: string) => interactions.deleteComment(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: commentsKey }),
  });

  return (
    <div className="space-y-4">
      <Card className="p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Valoración
            </h3>
            <div className="mt-2 flex items-center gap-3">
              <StarRating value={rating?.average ?? 0} readOnly />
              <span className="text-sm text-muted-foreground">
                {rating ? rating.average.toFixed(1) : "—"} ({rating?.count ?? 0})
              </span>
            </div>
          </div>

          <Button
            variant={isFav ? "default" : "outline"}
            disabled={!isAuthenticated || toggleFav.isPending}
            onClick={() => toggleFav.mutate()}
            title={isAuthenticated ? "" : "Iniciá sesión para guardar favoritos"}
          >
            <Heart className={cn("mr-2 h-4 w-4", isFav && "fill-current")} />
            {isFav ? "En favoritos" : "Favorito"}
          </Button>
        </div>

        <Separator className="my-4" />

        {isAuthenticated ? (
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm text-muted-foreground">Tu valoración:</span>
            <StarRating
              value={rating?.userStars ?? 0}
              onChange={(s) => rate.mutate(s)}
            />
            {rating?.userStars ? (
              <span className="text-xs text-muted-foreground">
                Calificaste con {rating.userStars}/5
              </span>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            <Link to="/login" className="text-primary hover:underline">
              Iniciá sesión
            </Link>{" "}
            para valorar y guardar este recurso en favoritos.
          </p>
        )}
      </Card>

      <Card className="p-5">
        <h3 className="font-display text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          <MessageSquare className="mr-2 inline h-4 w-4" />
          Comentarios ({comments.length})
        </h3>
        <Separator className="my-3" />

        {isAuthenticated ? (
          <div className="space-y-2">
            <Textarea
              placeholder="Compartí tu opinión sobre este recurso…"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={3}
              maxLength={500}
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {draft.length}/500
              </span>
              <Button
                size="sm"
                disabled={!draft.trim() || addComment.isPending}
                onClick={() => addComment.mutate()}
              >
                Publicar
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            <Link to="/login" className="text-primary hover:underline">
              Iniciá sesión
            </Link>{" "}
            para dejar un comentario.
          </p>
        )}

        <div className="mt-5 space-y-4">
          {comments.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Aún no hay comentarios. ¡Sé el primero!
            </p>
          ) : (
            comments.map((c) => (
              <div key={c.id} className="flex gap-3">
                <Avatar className="h-9 w-9">
                  <AvatarFallback>{c.fullName.slice(0, 1)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-sm">
                    <Link
                      to="/perfil/$username"
                      params={{ username: c.username }}
                      className="font-medium hover:text-primary"
                    >
                      {c.fullName}
                    </Link>
                    <span className="text-xs text-muted-foreground">
                      {timeAgo(c.createdAt)}
                    </span>
                    <div className="ml-auto flex items-center gap-2">
                      <ReportCommentDialog commentId={c.id} />
                      {userId === c.userId && (
                        <button
                          type="button"
                          onClick={() => removeComment.mutate(c.id)}
                          className="text-muted-foreground hover:text-destructive"
                          aria-label="Eliminar comentario"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="mt-1 whitespace-pre-wrap break-words text-sm">
                    {c.content}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
