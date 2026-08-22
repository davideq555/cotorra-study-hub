import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Search,
  Upload,
  LogOut,
  User as UserIcon,
  Flag,
  LayoutDashboard,
  FileStack,
  Users,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ThemeToggle } from "./ThemeToggle";
import { NotificationsBell } from "./NotificationsBell";
import { useAuth } from "@/lib/auth/AuthContext";
import logotipo from "@/assets/logotipo.png.asset.json";


function CotorraLogo() {
  return (
    <Link to="/" className="flex items-center gap-2">
      <img src={logotipo.url} alt="Cotorra" className="h-9 w-9 object-contain" />
      <span className="font-display text-lg font-semibold tracking-tight">
        Cotorra
      </span>
    </Link>
  );
}

export function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [q, setQ] = useState("");
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setLogoutDialogOpen(false);
    navigate({ to: "/" });
  };


  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    navigate({ to: "/recursos", search: { q } as never });
  };

  const hideOnAuth = pathname === "/login" || pathname === "/registro";

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4">
        <CotorraLogo />

        {!hideOnAuth && (
          <form
            onSubmit={onSearch}
            className="relative ml-2 hidden flex-1 max-w-md md:block"
          >
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar apuntes, materias, autores…"
              className="pl-9"
            />
          </form>
        )}

        <div className="ml-auto flex items-center gap-1">
          {!hideOnAuth && (
            <nav className="mr-2 hidden items-center gap-1 md:flex">
              <Link
                to="/recursos"
                className="rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                Explorar
              </Link>
              {isAuthenticated && (
                <Link
                  to="/dashboard"
                  className="rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  Dashboard
                </Link>
              )}
            </nav>
          )}

          <ThemeToggle />

          {isAuthenticated && user ? (
            <>
              <NotificationsBell />
              <Button asChild size="sm" className="hidden sm:inline-flex">
                <Link to="/recursos/subir">
                  <Upload className="mr-1.5 h-4 w-4" />
                  Subir
                </Link>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-primary-soft text-foreground text-sm">
                        {user.fullName.slice(0, 1)}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="text-sm font-medium">{user.fullName}</div>
                    <div className="text-xs text-muted-foreground">
                      @{user.username}
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() =>
                      navigate({
                        to: "/perfil/$username",
                        params: { username: user.username },
                      })
                    }
                  >
                    <UserIcon className="mr-2 h-4 w-4" /> Mi perfil
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => navigate({ to: "/dashboard" })}
                  >
                    <LayoutDashboard className="mr-2 h-4 w-4" /> Dashboard
                  </DropdownMenuItem>
                  {["admin", "colaborador", "docente"].includes(user.role) && (
                    <>
                      <DropdownMenuItem
                        onClick={() => navigate({ to: "/admin/recursos" })}
                      >
                        <FileStack className="mr-2 h-4 w-4" /> Administrar recursos
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => navigate({ to: "/admin/reportes" })}
                      >
                        <Flag className="mr-2 h-4 w-4" /> Administrar reportes
                      </DropdownMenuItem>
                    </>
                  )}
                  {user.role === "admin" && (
                    <>
                      <DropdownMenuItem
                        onClick={() => navigate({ to: "/admin/usuarios" })}
                      >
                        <Users className="mr-2 h-4 w-4" /> Administrar usuarios
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => navigate({ to: "/admin/carreras" })}
                      >
                        <GraduationCap className="mr-2 h-4 w-4" /> Administrar carreras
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => navigate({ to: "/admin/roles" })}
                      >
                        <ShieldCheck className="mr-2 h-4 w-4" /> Administrar roles
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => setLogoutDialogOpen(true)}
                  >
                    <LogOut className="mr-2 h-4 w-4" /> Cerrar sesión
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <AlertDialog open={logoutDialogOpen} onOpenChange={setLogoutDialogOpen}>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>¿Cerrar sesión?</AlertDialogTitle>
                    <AlertDialogDescription>
                      ¿Estás seguro de que querés cerrar tu sesión en Cotorra?
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel onClick={() => setLogoutDialogOpen(false)}>
                      Cancelar
                    </AlertDialogCancel>
                    <AlertDialogAction onClick={handleLogout}>
                      Cerrar sesión
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          ) : (

            !hideOnAuth && (
              <>
                <Button asChild variant="ghost" size="sm">
                  <Link to="/login">Ingresar</Link>
                </Button>
                <Button asChild size="sm">
                  <Link to="/registro">Crear cuenta</Link>
                </Button>
              </>
            )
          )}
        </div>
      </div>
    </header>
  );
}
