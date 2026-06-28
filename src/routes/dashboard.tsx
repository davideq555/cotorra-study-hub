import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Download, Heart, Star, Upload } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { ResourceGrid } from "@/components/resources/ResourceGrid";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/AuthContext";
import { resources } from "@/lib/api/endpoints/resources";
import { users } from "@/lib/api/endpoints/users";
import { interactions } from "@/lib/api/endpoints/interactions";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard · Cotorra" },
      { name: "description", content: "Tus estadísticas y recursos en Cotorra." },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { user, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate({ to: "/login" });
    }
  }, [loading, isAuthenticated, navigate]);

  const username = user?.username;
  const { data: stats } = useQuery({
    queryKey: ["stats", username],
    queryFn: () => users.stats(username!),
    enabled: Boolean(username),
  });
  const { data: myResources } = useQuery({
    queryKey: ["resources", "byUser", username],
    queryFn: () => resources.byUser(username!),
    enabled: Boolean(username),
  });
  const { data: savedResources } = useQuery({
    queryKey: ["favorites", "list", user?.id],
    queryFn: () => interactions.listFavorites(user!.id),
    enabled: Boolean(user?.id),
  });

  if (!user) return null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate font-display text-2xl font-bold sm:text-3xl">
            Hola, {user.fullName.split(" ")[0]} 👋
          </h1>
          <p className="text-sm text-muted-foreground">
            Esto es lo que pasa con tu cuenta.
          </p>
        </div>
        <Button>
          <Upload className="mr-2 h-4 w-4" /> Subir recurso
        </Button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Subidas"
          value={stats?.uploads ?? "—"}
          icon={Upload}
          hint="Recursos compartidos"
        />
        <StatCard
          label="Descargas"
          value={stats?.downloads.toLocaleString("es-AR") ?? "—"}
          icon={Download}
          hint="Total acumulado"
        />
        <StatCard
          label="Likes"
          value={stats?.likes ?? "—"}
          icon={Heart}
          hint="Reacciones recibidas"
        />
        <StatCard
          label="Puntos"
          value={stats?.points ?? "—"}
          icon={Star}
          hint="Reputación en la comunidad"
        />
      </div>

      <div className="mt-10">
        <Tabs defaultValue="mine">
          <TabsList>
            <TabsTrigger value="mine">Mis recursos</TabsTrigger>
            <TabsTrigger value="saved" className="whitespace-pre-wrap">Favoritos{"\n\n"}</TabsTrigger>
          </TabsList>
          <TabsContent value="mine" className="mt-4">
            <ResourceGrid items={myResources ?? []} owner />
          </TabsContent>
          <TabsContent value="saved" className="mt-4">
            {savedResources && savedResources.length > 0 ? (
              <ResourceGrid items={savedResources} />
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-muted/30 py-16 text-center text-sm text-muted-foreground">
                Todavía no guardaste recursos.{" "}
                <Link
                  to="/recursos"
                  className="font-medium text-primary hover:underline"
                >
                  Explorar
                </Link>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
