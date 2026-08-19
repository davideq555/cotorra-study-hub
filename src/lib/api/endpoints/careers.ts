import { apiFetch, delay, USE_MOCKS } from "../client";
import { mockCareers, mockMaterias, type Materia } from "../mocks";

export type MateriaTipo = "OBLIGATORIA" | "OPTATIVA" | "CAMBIO_PLAN";

export const MATERIA_TIPO_LABEL: Record<MateriaTipo, string> = {
  OBLIGATORIA: "Obligatoria",
  OPTATIVA: "Optativa",
  CAMBIO_PLAN: "Cambio de plan",
};

export interface Career {
  nombre: string;
  materias: Materia[];
}

export interface NewMateriaInput {
  nombre: string;
  carrera: string;
  tipo: MateriaTipo;
  anio?: number;
}

export const careers = {
  async list(q?: string): Promise<Career[]> {
    if (USE_MOCKS) {
      await delay(150);
      const names = Array.from(
        new Set([...mockCareers, ...mockMaterias.map((m) => m.carrera)]),
      ).sort((a, b) => a.localeCompare(b));
      const filtered = q
        ? names.filter((n) => n.toLowerCase().includes(q.toLowerCase()))
        : names;
      return filtered.map((nombre) => ({
        nombre,
        materias: mockMaterias.filter((m) => m.carrera === nombre),
      }));
    }
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    return apiFetch<Career[]>(`/admin/carreras?${params.toString()}`);
  },

  async addMateria(input: NewMateriaInput): Promise<Materia> {
    if (USE_MOCKS) {
      await delay(300);
      const nombre = input.nombre.trim();
      if (!nombre) throw new Error("El nombre de la materia es obligatorio");
      const exists = mockMaterias.some(
        (m) =>
          m.carrera === input.carrera &&
          m.nombre.toLowerCase().startsWith(nombre.toLowerCase()),
      );
      if (exists) throw new Error("Ya existe una materia con ese nombre");
      const materia: Materia = {
        id: Math.max(0, ...mockMaterias.map((m) => m.id)) + 1,
        nombre: `${nombre} — ${input.carrera}`,
        carrera: input.carrera,
        tipo: input.tipo,
        anio: input.anio,
      };
      mockMaterias.push(materia);
      return materia;
    }
    return apiFetch<Materia>("/admin/materias", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
};
