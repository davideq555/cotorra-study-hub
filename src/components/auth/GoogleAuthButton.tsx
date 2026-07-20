import { GoogleLogin } from "@react-oauth/google";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/lib/auth/AuthContext";

export function GoogleAuthButton() {
  const { loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;

  if (!clientId) {
    return (
      <div className="rounded-md border border-dashed border-border bg-muted/40 p-3 text-center text-xs text-muted-foreground">
        Configurá <code className="font-mono">VITE_GOOGLE_CLIENT_ID</code> para
        habilitar el ingreso con Google.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex justify-center">
        <GoogleLogin
          onSuccess={async (res) => {
            setError(null);
            if (!res.credential) {
              setError("No se recibió credencial de Google");
              return;
            }
            try {
              await loginWithGoogle(res.credential);
              navigate({ to: "/dashboard" });
            } catch (e) {
              setError(
                e instanceof Error ? e.message : "Error al ingresar con Google",
              );
            }
          }}
          onError={() => setError("No se pudo iniciar sesión con Google")}
          text="continue_with"
          shape="rectangular"
          theme="outline"
          width="320"
        />
      </div>
      {error && <p className="text-center text-xs text-destructive">{error}</p>}
    </div>
  );
}

export function AuthDivider({ label = "o" }: { label?: string }) {
  return (
    <div className="my-5 flex items-center gap-3 text-xs uppercase text-muted-foreground">
      <span className="h-px flex-1 bg-border" />
      <span>{label}</span>
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}
