import type {
  Resource,
  ResourceType,
  User,
  UserStats,
} from "./types";

export const mockUsers: User[] = [
  {
    id: "u1",
    username: "lucia.dev",
    email: "lucia@cotorra.app",
    fullName: "Lucía Fernández",
    bio: "Estudiante de Ingeniería en Sistemas. Comparto apuntes de Algoritmos y BD.",
    career: "Ingeniería en Sistemas",
    university: "UTN FRBA",
    joinedAt: "2024-03-12T10:00:00Z",
  },
  {
    id: "u2",
    username: "mateo.r",
    email: "mateo@cotorra.app",
    fullName: "Mateo Ramírez",
    bio: "Abogacía · UBA. Resúmenes de Derecho Civil y Constitucional.",
    career: "Abogacía",
    university: "UBA",
    joinedAt: "2024-05-02T10:00:00Z",
  },
  {
    id: "u3",
    username: "sofi.med",
    email: "sofi@cotorra.app",
    fullName: "Sofía Pereyra",
    bio: "Medicina. Apuntes de Anatomía y Fisiología.",
    career: "Medicina",
    university: "UNC",
    joinedAt: "2025-01-20T10:00:00Z",
  },
];

const subjects: Record<string, string[]> = {
  "Ingeniería en Sistemas": [
    "Algoritmos",
    "Bases de Datos",
    "Sistemas Operativos",
    "Análisis Matemático",
    "Paradigmas",
  ],
  Abogacía: ["Derecho Civil", "Derecho Constitucional", "Derecho Penal"],
  Medicina: ["Anatomía", "Fisiología", "Histología", "Bioquímica"],
};

const types: ResourceType[] = [
  "APUNTE",
  "TP",
  "MANUAL",
  "TESIS",
  "EXAMEN",
  "PRESENTACION",
  "MODELO",
  "OTRO",
];

function pick<T>(arr: T[], i: number): T {
  return arr[i % arr.length];
}

export const mockResources: Resource[] = Array.from({ length: 18 }, (_, i) => {
  const author = pick(mockUsers, i);
  const subjList = subjects[author.career ?? "Ingeniería en Sistemas"];
  const subject = pick(subjList, i);
  const type = pick(types, i);
  return {
    id: `r${i + 1}`,
    title: `${subject} — ${type === "APUNTE" ? "Apuntes completos" : type === "EXAMEN" ? "Final resuelto" : type === "TP" ? "TP integrador" : type === "TESIS" ? "Tesis de grado" : "Material de estudio"} ${2022 + (i % 4)}`,
    description:
      "Material compartido por la comunidad. Incluye explicaciones, ejemplos resueltos y referencias a la bibliografía recomendada.",
    type,
    subject,
    career: author.career ?? "Ingeniería en Sistemas",
    year: 2022 + (i % 4),
    author: {
      id: author.id,
      username: author.username,
      fullName: author.fullName,
      avatarUrl: author.avatarUrl,
    },
    downloads: 40 + ((i * 37) % 800),
    likes: 5 + ((i * 13) % 220),
    fileName: `${subject.toLowerCase().replace(/\s+/g, "-")}-${i + 1}.pdf`,
    fileSizeKb: 200 + ((i * 91) % 4800),
    createdAt: new Date(Date.now() - i * 86_400_000 * 3).toISOString(),
  };
});

export const mockStats: UserStats = {
  uploads: 12,
  downloads: 1840,
  likes: 326,
  points: 1240,
};

export const mockCareers = [
  "Ingeniería en Sistemas",
  "Abogacía",
  "Medicina",
  "Arquitectura",
  "Contador Público",
  "Psicología",
];
