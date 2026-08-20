import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  BookOpen,
  Download,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ResourceGrid } from "@/components/resources/ResourceGrid";
import { BirdsBackground } from "@/components/common/BirdsBackground";
import { resources } from "@/lib/api/endpoints/resources";
import { RESOURCE_TYPES, RESOURCE_TYPE_LABEL } from "@/lib/api/types";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Cotorra · Compartí y encontrá material de estudio" },
      {
        name: "description",
        content:
          "La comunidad académica para subir y descargar apuntes, resúmenes, exámenes y tesis universitarias.",
      },
      { property: "og:title", content: "Cotorra · Comunidad académica" },
      {
        property: "og:description",
        content:
          "Apuntes, resúmenes, exámenes y tesis compartidos por estudiantes.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const { data } = useQuery({
    queryKey: ["resources", "featured"],
    queryFn: () => resources.list({ sort: "popular", pageSize: 6 }),
  });

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    navigate({ to: "/recursos", search: { q } as never });
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <BirdsBackground className="absolute inset-0 -z-10" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-20 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(60% 50% at 50% 0%, color-mix(in oklab, var(--color-primary) 22%, transparent), transparent)",
          }}
        />
        <div className="pointer-events-none relative mx-auto max-w-6xl px-4 py-16 sm:py-24 text-center [&_a]:pointer-events-auto [&_button]:pointer-events-auto [&_input]:pointer-events-auto">
          <Badge
            variant="secondary"
            className="mb-6 bg-primary-soft text-foreground"
          >
            <Sparkles className="mr-1.5 h-3.5 w-3.5" /> Comunidad académica
          </Badge>
          <h1 className="mx-auto max-w-3xl font-display text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
            El lugar donde los estudiantes{" "}
            <span className="text-primary">comparten </span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg">
            Apuntes, resúmenes, TPs, exámenes y tesis. Buscá por materia o
            carrera y descargá lo que necesitás para rendir.
          </p>

          <form
            onSubmit={onSearch}
            className="mx-auto mt-8 flex max-w-xl items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Buscar Algoritmos, Anatomía, Derecho Civil…"
                className="h-11 pl-9"
              />
            </div>
            <Button type="submit" size="lg">
              Buscar
            </Button>
          </form>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {RESOURCE_TYPES.slice(0, 6).map((t) => (
              <Link
                key={t}
                to="/recursos"
                search={{ type: t } as never}
                className="rounded-full border border-border bg-background px-3 py-1 text-xs text-muted-foreground hover:border-primary/50 hover:text-foreground"
              >
                {RESOURCE_TYPE_LABEL[t]}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="border-b border-border bg-muted/30">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 sm:grid-cols-4">
          {[
            { v: "12k+", l: "Recursos compartidos" },
            { v: "3.4k", l: "Estudiantes activos" },
            { v: "180+", l: "Carreras cubiertas" },
            { v: "98%", l: "Aprobación" },
          ].map((s) => (
            <div key={s.l} className="text-center">
              <div className="font-display text-2xl font-bold sm:text-3xl">
                {s.v}
              </div>
              <div className="text-xs text-muted-foreground sm:text-sm">
                {s.l}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold">Más populares</h2>
            <p className="text-sm text-muted-foreground">
              Lo que la comunidad está descargando esta semana.
            </p>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link to="/recursos">
              Ver todos <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <ResourceGrid items={data?.items ?? []} />
      </section>

      {/* How it works */}
      <section className="border-t border-border bg-muted/20">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-center font-display text-2xl font-bold sm:text-3xl">
            Cómo funciona
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: BookOpen,
                title: "Compartí tus apuntes",
                desc: "Subí PDFs de tus materias y ayudá a otros a aprobar.",
              },
              {
                icon: Search,
                title: "Encontrá lo que buscás",
                desc: "Filtrá por carrera, materia, tipo de recurso y año.",
              },
              {
                icon: Download,
                title: "Descargá al instante",
                desc: "Material curado por estudiantes, listo para estudiar.",
              },
            ].map((c) => (
              <div
                key={c.title}
                className="rounded-2xl border border-border bg-card p-6"
              >
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary-soft text-foreground">
                  <c.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold">
                  {c.title}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16 text-center">
        <Users className="mx-auto h-8 w-8 text-primary" />
        <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
          Sumate a Cotorra
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-muted-foreground">
          Creá tu cuenta gratis y empezá a compartir y descargar material.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button asChild size="lg">
            <Link to="/registro">Crear cuenta</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/recursos">Explorar recursos</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
