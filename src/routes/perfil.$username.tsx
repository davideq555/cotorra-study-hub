import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { ProfileSettings } from "@/components/profile/ProfileSettings";
import { ResourceGrid } from "@/components/resources/ResourceGrid";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { users } from "@/lib/api/endpoints/users";
import { resources } from "@/lib/api/endpoints/resources";
import { useAuth } from "@/lib/auth/AuthContext";

export const Route = createFileRoute("/perfil/$username")({
  head: ({ params }) => ({
    meta: [
      { title: `@${params.username} · Cotorra` },
      {
        name: "description",
        content: `Perfil público de @${params.username} en Cotorra.`,
      },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { username } = Route.useParams();
  const { user: currentUser } = useAuth();

  const { data: user } = useQuery({
    queryKey: ["user", username],
    queryFn: () => users.getProfile(username),
  });
  const { data: stats } = useQuery({
    queryKey: ["stats", username],
    queryFn: () => users.stats(username),
  });
  const { data: userResources } = useQuery({
    queryKey: ["resources", "byUser", username],
    queryFn: () => resources.byUser(username),
  });

  if (!user) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 text-sm text-muted-foreground">
        Cargando perfil…
      </div>
    );
  }

  const isOwner = currentUser?.username === user.username;

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <ProfileHeader user={user} stats={stats} />

      {isOwner ? (
        <ProfileSettings user={user} />
      ) : (
        <Tabs defaultValue="uploads">
          <TabsList>
            <TabsTrigger value="uploads">Recursos subidos</TabsTrigger>
            <TabsTrigger value="about">Acerca</TabsTrigger>
          </TabsList>
          <TabsContent value="uploads" className="mt-4">
            <ResourceGrid items={userResources ?? []} />
          </TabsContent>
          <TabsContent value="about" className="mt-4">
            <div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
              {user.bio ?? "Este usuario aún no escribió su bio."}
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

