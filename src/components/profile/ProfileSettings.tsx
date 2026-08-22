import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Bell,
  BellOff,
  LogOut,
  Monitor,
  Paperclip,
  Plus,
  Search,
  Smartphone,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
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
import { users, type DeviceSession } from "@/lib/api/endpoints/users";
import { USER_ROLES, USER_ROLE_LABEL, type User, type UserRole } from "@/lib/api/types";


interface Props {
  user: User;
}

export function ProfileSettings({ user }: Props) {
  return (
    <Tabs defaultValue="datos" className="w-full">
      <TabsList className="flex h-auto min-h-9 flex-wrap">
        <TabsTrigger value="datos">Datos personales</TabsTrigger>
        <TabsTrigger value="password">Contraseña</TabsTrigger>
        <TabsTrigger value="careers">Carreras</TabsTrigger>
        <TabsTrigger value="materias">Materias</TabsTrigger>
        <TabsTrigger value="role">Solicitar rol</TabsTrigger>
        <TabsTrigger value="devices">Dispositivos</TabsTrigger>
      </TabsList>

      <TabsContent value="datos" className="mt-4">
        <DatosForm user={user} />
      </TabsContent>
      <TabsContent value="password" className="mt-4">
        <PasswordForm />
      </TabsContent>
      <TabsContent value="careers" className="mt-4">
        <CareersForm user={user} />
      </TabsContent>
      <TabsContent value="materias" className="mt-4">
        <MateriasForm user={user} />
      </TabsContent>
      <TabsContent value="role" className="mt-4">
        <RoleRequestForm currentRole={user.role} />
      </TabsContent>
      <TabsContent value="devices" className="mt-4">
        <DevicesPanel user={user} />
      </TabsContent>
    </Tabs>
  );
}



function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <h2 className="font-display text-lg font-semibold">{title}</h2>
      {description && (
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      )}
      <div className="mt-5 space-y-4">{children}</div>
    </div>
  );
}

function DatosForm({ user }: { user: User }) {
  const qc = useQueryClient();
  const [fullName, setFullName] = useState(user.fullName);
  const [bio, setBio] = useState(user.bio ?? "");

  const mutation = useMutation({
    mutationFn: () =>
      users.updateProfile(user.username, { fullName, bio }),
    onSuccess: () => {
      toast.success("Perfil actualizado");
      qc.invalidateQueries({ queryKey: ["user", user.username] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Section title="Datos personales" description="Actualizá tu información pública.">
      <div className="grid gap-2">
        <Label htmlFor="fullName">Nombre completo</Label>
        <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="bio">Bio</Label>
        <Textarea id="bio" rows={4} value={bio} onChange={(e) => setBio(e.target.value)} />
      </div>
      <Button onClick={() => mutation.mutate()} disabled={mutation.isPending}>
        {mutation.isPending ? "Guardando…" : "Guardar cambios"}
      </Button>
    </Section>
  );
}

function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");

  const mutation = useMutation({
    mutationFn: () =>
      users.changePassword({ currentPassword: current, newPassword: next }),
    onSuccess: () => {
      toast.success("Contraseña actualizada");
      setCurrent("");
      setNext("");
      setConfirm("");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const submit = () => {
    if (next.length < 6) return toast.error("Mínimo 6 caracteres");
    if (next !== confirm) return toast.error("Las contraseñas no coinciden");
    mutation.mutate();
  };

  return (
    <Section title="Cambiar contraseña">
      <div className="grid gap-2">
        <Label htmlFor="cur">Contraseña actual</Label>
        <Input id="cur" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="new">Nueva contraseña</Label>
        <Input id="new" type="password" value={next} onChange={(e) => setNext(e.target.value)} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="conf">Repetir nueva contraseña</Label>
        <Input id="conf" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      </div>
      <Button onClick={submit} disabled={mutation.isPending}>
        {mutation.isPending ? "Actualizando…" : "Actualizar contraseña"}
      </Button>
    </Section>
  );
}

function CareersForm({ user }: { user: User }) {
  const qc = useQueryClient();
  const initial = user.careers ?? (user.career ? [user.career] : []);
  const [careers, setCareers] = useState<string[]>(initial);
  const [input, setInput] = useState("");

  const add = () => {
    const v = input.trim();
    if (!v) return;
    if (careers.includes(v)) return toast.error("Ya está agregada");
    setCareers([...careers, v]);
    setInput("");
  };

  const remove = (c: string) => setCareers(careers.filter((x) => x !== c));

  const mutation = useMutation({
    mutationFn: () => users.updateProfile(user.username, { careers }),
    onSuccess: () => {
      toast.success("Carreras actualizadas");
      qc.invalidateQueries({ queryKey: ["user", user.username] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Section
      title="Carreras inscriptas"
      description="Agregá o quitá las carreras en las que estás cursando."
    >
      <div className="flex gap-2">
        <Input
          placeholder="Ej. Ingeniería en Sistemas"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />
        <Button type="button" variant="outline" onClick={add}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {careers.length === 0 && (
          <span className="text-sm text-muted-foreground">Sin carreras todavía.</span>
        )}
        {careers.map((c) => (
          <Badge key={c} variant="secondary" className="gap-1 pr-1">
            {c}
            <button
              type="button"
              onClick={() => remove(c)}
              className="ml-1 rounded-full p-0.5 hover:bg-background"
              aria-label={`Quitar ${c}`}
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
      </div>
      <Button onClick={() => mutation.mutate()} disabled={mutation.isPending}>
        {mutation.isPending ? "Guardando…" : "Guardar carreras"}
      </Button>
    </Section>
  );
}

function RoleRequestForm({ currentRole }: { currentRole: UserRole }) {
  const [role, setRole] = useState<UserRole>(
    USER_ROLES.find((r) => r !== currentRole && r !== "admin") ?? "docente",
  );
  const [reason, setReason] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const mutation = useMutation({
    mutationFn: () => users.requestRole(role, reason, file),
    onSuccess: () => {
      toast.success("Solicitud enviada. Te avisamos cuando se revise.");
      setReason("");
      setFile(null);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const MAX_MB = 10;

  const onFileChange = (f: File | null) => {
    if (f && f.size > MAX_MB * 1024 * 1024) {
      toast.error(`El archivo supera los ${MAX_MB} MB`);
      return;
    }
    setFile(f);
  };

  return (
    <Section
      title="Solicitar rol"
      description={`Tu rol actual es ${USER_ROLE_LABEL[currentRole]}. Pedí un rol distinto si necesitás más permisos.`}
    >
      <div className="grid gap-2">
        <Label>Rol solicitado</Label>
        <Select value={role} onValueChange={(v) => setRole(v as UserRole)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {USER_ROLES.filter((r) => r !== "admin").map((r) => (
              <SelectItem key={r} value={r}>
                {USER_ROLE_LABEL[r]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="reason">Justificación</Label>
        <Textarea
          id="reason"
          rows={4}
          placeholder="Contanos brevemente por qué necesitás este rol."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="role-file">
          Documento de respaldo{" "}
          <span className="text-muted-foreground">(opcional)</span>
        </Label>
        <Input
          id="role-file"
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
          onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
        />
        <p className="text-xs text-muted-foreground">
          Adjuntá constancia, credencial o certificado que valide tu rol. PDF o
          imagen, hasta {MAX_MB} MB.
        </p>
        {file && (
          <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-3 py-2 text-sm">
            <span className="flex items-center gap-2 truncate">
              <Paperclip className="h-4 w-4 shrink-0" />
              <span className="truncate">{file.name}</span>
              <span className="text-muted-foreground">
                ({Math.round(file.size / 1024)} KB)
              </span>
            </span>
            <button
              type="button"
              onClick={() => setFile(null)}
              className="rounded-full p-1 hover:bg-background"
              aria-label="Quitar archivo"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
      <Button onClick={() => mutation.mutate()} disabled={mutation.isPending}>
        {mutation.isPending ? "Enviando…" : "Enviar solicitud"}
      </Button>
    </Section>
  );
}

function MateriasForm({ user }: { user: User }) {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const careers = user.careers ?? (user.career ? [user.career] : []);

  const { data: materias } = useQuery({
    queryKey: ["materias", careers],
    queryFn: () => users.materias(careers),
  });
  const { data: followed } = useQuery({
    queryKey: ["materias-seguidas", user.username],
    queryFn: () => users.followedSubjects(user.username),
  });

  const mutation = useMutation({
    mutationFn: ({ id, follow }: { id: number; follow: boolean }) =>
      users.setFollowedSubject(user.username, id, follow),
    onSuccess: (_d, vars) => {
      toast.success(
        vars.follow
          ? "Siguiendo la materia. Te avisaremos de nuevos recursos."
          : "Dejaste de seguir la materia",
      );
      qc.invalidateQueries({ queryKey: ["materias-seguidas", user.username] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const followedSet = new Set(followed ?? []);
  const list = (materias ?? []).filter((m) =>
    m.nombre.toLowerCase().includes(q.trim().toLowerCase()),
  );

  return (
    <Section
      title="Materias seguidas"
      description="Seguí materias de tus carreras y recibí una notificación automática cuando alguien suba un recurso nuevo."
    >
      {careers.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Agregá primero una carrera en la pestaña “Carreras”.
        </p>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Buscar materia…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      <div className="divide-y divide-border rounded-xl border border-border">
        {list.length === 0 && (
          <p className="p-4 text-sm text-muted-foreground">
            No hay materias para mostrar.
          </p>
        )}
        {list.map((m) => {
          const isFollowing = followedSet.has(m.id);
          return (
            <div key={m.id} className="flex items-center justify-between gap-3 p-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{m.nombre}</p>
                <p className="text-xs text-muted-foreground">{m.carrera}</p>
              </div>
              <Button
                size="sm"
                variant={isFollowing ? "secondary" : "outline"}
                disabled={mutation.isPending}
                onClick={() => mutation.mutate({ id: m.id, follow: !isFollowing })}
              >
                {isFollowing ? (
                  <>
                    <BellOff className="mr-1.5 h-4 w-4" />
                    Dejar de seguir
                  </>
                ) : (
                  <>
                    <Bell className="mr-1.5 h-4 w-4" />
                    Seguir
                  </>
                )}
              </Button>
            </div>
          );
        })}
      </div>

      {followedSet.size > 0 && (
        <p className="text-xs text-muted-foreground">
          Seguís {followedSet.size} materia{followedSet.size === 1 ? "" : "s"}.
        </p>
      )}
    </Section>
  );
}

function formatLastActive(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.round(diff / 60000);
  if (min < 2) return "Activa ahora";
  if (min < 60) return `Hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `Hace ${h} h`;
  const d = Math.round(h / 24);
  return `Hace ${d} día${d === 1 ? "" : "s"}`;
}

function DevicesPanel({ user }: { user: User }) {
  const qc = useQueryClient();
  const key = ["sessions", user.username];
  const [confirmAllOpen, setConfirmAllOpen] = useState(false);

  const { data: sessions, isLoading } = useQuery({
    queryKey: key,
    queryFn: () => users.sessions(user.username),
  });

  const revokeOne = useMutation({
    mutationFn: (id: string) => users.revokeSession(user.username, id),
    onSuccess: (data) => {
      qc.setQueryData(key, data);
      toast.success("Sesión cerrada en ese dispositivo");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const revokeAll = useMutation({
    mutationFn: () => users.revokeOtherSessions(user.username),
    onSuccess: (data) => {
      qc.setQueryData(key, data);
      setConfirmAllOpen(false);
      toast.success("Cerraste sesión en todos los demás dispositivos");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const list: DeviceSession[] = sessions ?? [];
  const others = list.filter((s) => !s.current);

  return (
    <Section
      title="Mis dispositivos"
      description="Estos son los navegadores y celulares donde tenés la sesión abierta."
    >

      {isLoading && (
        <p className="text-sm text-muted-foreground">Cargando dispositivos…</p>
      )}

      <div className="divide-y divide-border rounded-xl border border-border">
        {!isLoading && list.length === 0 && (
          <p className="p-4 text-sm text-muted-foreground">
            No hay sesiones activas.
          </p>
        )}
        {list.map((s) => {
          const Icon = s.kind === "mobile" ? Smartphone : Monitor;
          return (
            <div
              key={s.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                    <span className="truncate">{s.device}</span>
                    {s.current && (
                      <Badge variant="secondary">Este dispositivo</Badge>
                    )}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {s.os}
                    {s.browser ? ` · ${s.browser}` : ""} · {s.location}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    IP {s.ip} · {formatLastActive(s.lastActive)}
                  </p>
                </div>
              </div>
              {!s.current && (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={revokeOne.isPending || revokeAll.isPending}
                  onClick={() => revokeOne.mutate(s.id)}
                >
                  <LogOut className="mr-1.5 h-4 w-4" />
                  Cerrar sesión
                </Button>
              )}
            </div>
          );
        })}
      </div>

      <Button
        variant="destructive"
        disabled={others.length === 0 || revokeAll.isPending}
        onClick={() => setConfirmAllOpen(true)}
      >
        {revokeAll.isPending
          ? "Cerrando…"
          : "Cerrar sesión en todos los demás dispositivos"}
      </Button>

      <AlertDialog open={confirmAllOpen} onOpenChange={setConfirmAllOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Cerrar sesión en todos los demás dispositivos?</AlertDialogTitle>
            <AlertDialogDescription>
              Se cerrarán todas las sesiones activas excepto la de este dispositivo. Vas a tener que volver a ingresar en cada uno.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setConfirmAllOpen(false)}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => revokeAll.mutate()}
              disabled={revokeAll.isPending}
            >
              {revokeAll.isPending ? "Cerrando…" : "Cerrar sesión en todos"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Section>

  );
}
