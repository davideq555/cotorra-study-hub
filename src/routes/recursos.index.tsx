import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Filter, Search } from "lucide-react";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { FiltersSidebar } from "@/components/resources/FiltersSidebar";
import { ResourceGrid } from "@/components/resources/ResourceGrid";
import { resources } from "@/lib/api/endpoints/resources";
import type { ResourceFilters } from "@/lib/api/types";

const searchSchema = z.object({
  q: z.string().optional(),
  type: z.string().optional(),
  career: z.string().optional(),
  year: z.coerce.number().optional(),
});

export const Route = createFileRoute("/recursos/")({
  validateSearch: (s) => searchSchema.parse(s),
  head: () => ({
    meta: [
      { title: "Explorar recursos · Cotorra" },
      {
        name: "description",
        content:
          "Buscá apuntes, resúmenes, exámenes y tesis por carrera, materia y tipo.",
      },
    ],
  }),
  component: ResourcesPage,
});

function ResourcesPage() {
  const search = Route.useSearch();
  const [filters, setFilters] = useState<ResourceFilters>({
    q: search.q,
    type: search.type as ResourceFilters["type"],
    career: search.career,
    year: search.year,
    sort: "recent",
    page: 1,
    pageSize: 12,
  });

  const { data, isLoading } = useQuery({
    queryKey: ["resources", "list", filters],
    queryFn: () => resources.list(filters),
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:flex sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold sm:text-3xl">
            Explorar recursos
          </h1>
          <p className="text-sm text-muted-foreground">
            {data?.total ?? 0} resultados
          </p>
        </div>

        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm" className="lg:hidden">
              <Filter className="mr-2 h-4 w-4" /> Filtros
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80 p-6">
            <SheetTitle className="mb-4">Filtros</SheetTitle>
            <FiltersSidebar value={filters} onChange={setFilters} />
          </SheetContent>
        </Sheet>
      </div>

      <div className="mt-5 grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <div className="hidden lg:block">
          <FiltersSidebar value={filters} onChange={setFilters} />
        </div>

        <div className="min-w-0">
          <div className="relative mb-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={filters.q ?? ""}
              onChange={(e) =>
                setFilters({ ...filters, q: e.target.value, page: 1 })
              }
              placeholder="Buscar por título, materia o autor…"
              className="pl-9"
            />
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-44 animate-pulse rounded-xl border border-border bg-muted/40"
                />
              ))}
            </div>
          ) : (
            <ResourceGrid items={data?.items ?? []} />
          )}
        </div>
      </div>
    </div>
  );
}
