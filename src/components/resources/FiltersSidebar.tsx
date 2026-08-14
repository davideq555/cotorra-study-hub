import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  RESOURCE_FORMATS,
  RESOURCE_TYPES,
  RESOURCE_TYPE_LABEL,
  type ResourceFilters,
} from "@/lib/api/types";
import { mockCareers, mockSubjects, mockSubjectsByCareer } from "@/lib/api/mocks";

interface Props {
  value: ResourceFilters;
  onChange: (v: ResourceFilters) => void;
}

const ALL = "__all__";

export function FiltersSidebar({ value, onChange }: Props) {
  const set = (patch: Partial<ResourceFilters>) =>
    onChange({ ...value, ...patch, page: 1 });

  const subjectOptions: string[] = value.career
    ? (mockSubjectsByCareer[value.career] ?? [])
    : mockSubjects;

  return (
    <aside className="space-y-5">
      <div>
        <h3 className="font-display text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Filtros
        </h3>
      </div>

      <div className="space-y-2">
        <Label>Tipo</Label>
        <Select
          value={value.type ?? ALL}
          onValueChange={(v) =>
            set({ type: v === ALL ? undefined : (v as ResourceFilters["type"]) })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Todos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todos</SelectItem>
            {RESOURCE_TYPES.map((t) => (
              <SelectItem key={t} value={t}>
                {RESOURCE_TYPE_LABEL[t]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Formato</Label>
        <Select
          value={value.format ?? ALL}
          onValueChange={(v) =>
            set({ format: v === ALL ? undefined : (v as ResourceFilters["format"]) })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Todos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todos</SelectItem>
            {RESOURCE_FORMATS.map((f) => (
              <SelectItem key={f.nombre} value={f.nombre}>
                {f.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Carrera</Label>
        <Select
          value={value.career ?? ALL}
          onValueChange={(v) =>
            set({ career: v === ALL ? undefined : v, subject: undefined })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Todas" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todas</SelectItem>
            {mockCareers.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Materia</Label>
        <Select
          value={value.subject ?? ALL}
          onValueChange={(v) => set({ subject: v === ALL ? undefined : v })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Todas" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todas</SelectItem>
            {subjectOptions.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>



      <div className="space-y-2">
        <Label>Año</Label>
        <Select
          value={value.year ? String(value.year) : ALL}
          onValueChange={(v) =>
            set({ year: v === ALL ? undefined : Number(v) })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Todos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todos</SelectItem>
            {[2025, 2024, 2023, 2022].map((y) => (
              <SelectItem key={y} value={String(y)}>
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Ordenar por</Label>
        <Select
          value={value.sort ?? "recent"}
          onValueChange={(v) =>
            set({ sort: v as ResourceFilters["sort"] })
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="recent">Más recientes</SelectItem>
            <SelectItem value="popular">Más populares</SelectItem>
            <SelectItem value="downloads">Más descargados</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Button
        variant="ghost"
        className="w-full"
        onClick={() => onChange({ q: value.q, sort: "recent", page: 1 })}
      >
        Limpiar filtros
      </Button>
    </aside>
  );
}
