import { createFileRoute, Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { auth as authApi } from "@/lib/api/endpoints/auth";

const schema = z.object({
  email: z.string().email("Email inválido"),
});
type FormData = z.infer<typeof schema>;

export const Route = createFileRoute("/recuperar-password")({
  head: () => ({
    meta: [
      { title: "Recuperar contraseña · Cotorra" },
      {
        name: "description",
        content:
          "Ingresá tu email y te enviamos un enlace para restablecer tu contraseña de Cotorra.",
      },
      { property: "og:title", content: "Recuperar contraseña · Cotorra" },
      {
        property: "og:description",
        content: "Restablecé el acceso a tu cuenta de Cotorra.",
      },
    ],
  }),
  component: RecoverPasswordPage,
});

function RecoverPasswordPage() {
  const [sent, setSent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (data: FormData) => {
    setError(null);
    try {
      const res = await authApi.requestPasswordReset(data.email);
      setSent(res.message);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo enviar el enlace");
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-7rem)] max-w-md items-center px-4 py-10">
      <Card className="w-full p-7">
        <h1 className="font-display text-2xl font-bold">Recuperar contraseña</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Ingresá tu email y te enviamos un enlace para crear una nueva contraseña.
        </p>

        {sent ? (
          <div className="mt-6 space-y-4">
            <div className="flex items-start gap-3 rounded-md border border-border bg-muted/40 p-4">
              <MailCheck className="mt-0.5 h-5 w-5 text-primary" />
              <p className="text-sm text-foreground">{sent}</p>
            </div>
            <Button asChild className="w-full">
              <Link to="/login">Volver a ingresar</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="vos@universidad.edu"
                {...form.register("email")}
              />
              {form.formState.errors.email && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.email.message}
                </p>
              )}
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <Button
              type="submit"
              className="w-full"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting ? "Enviando…" : "Enviar enlace"}
            </Button>
          </form>
        )}

        <p className="mt-5 text-center text-sm text-muted-foreground">
          ¿Te acordaste?{" "}
          <Link to="/login" className="font-medium text-primary hover:underline">
            Ingresar
          </Link>
        </p>
      </Card>
    </div>
  );
}
