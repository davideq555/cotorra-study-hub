import type {
  Resource,
  ResourceFormat,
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
    role: "admin",
    verified: true,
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
    role: "alumno",
    verified: true,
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
    role: "docente",
    verified: false,
  },
];

const extraUsers: User[] = Array.from({ length: 22 }, (_, i) => {
  const roles: import("./types").UserRole[] = ["alumno", "alumno", "alumno", "docente", "colaborador"];
  const careers = ["Ingeniería en Sistemas", "Abogacía", "Medicina", "Arquitectura", "Psicología"];
  const names = [
    ["Juan Pérez", "juan.perez"],
    ["María López", "maria.lopez"],
    ["Carlos Gómez", "carlos.g"],
    ["Ana Torres", "ana.torres"],
    ["Diego Sosa", "diego.s"],
    ["Valentina Ruiz", "valen.r"],
    ["Bruno Castro", "bruno.c"],
    ["Camila Vega", "cami.v"],
    ["Tomás Núñez", "tomas.n"],
    ["Julieta Méndez", "juli.m"],
    ["Federico Paz", "fede.paz"],
    ["Martina Silva", "marti.s"],
  ];
  const [fullName, username] = names[i % names.length];
  return {
    id: `u${i + 4}`,
    username: `${username}${i}`,
    email: `${username}${i}@cotorra.app`,
    fullName,
    career: careers[i % careers.length],
    university: "UBA",
    joinedAt: new Date(Date.now() - i * 86_400_000 * 7).toISOString(),
    role: roles[i % roles.length],
    verified: i % 3 !== 0,
  };
});

mockUsers.push(...extraUsers);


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

export const mockSubjectsByCareer: Record<string, string[]> = subjects;

export const mockSubjects: string[] = Array.from(
  new Set(Object.values(subjects).flat()),
).sort((a, b) => a.localeCompare(b));

export interface Materia {
  id: number;
  nombre: string;
  carrera: string;
  tipo?: "OBLIGATORIA" | "OPTATIVA" | "CAMBIO_PLAN";
  anio?: number;
}

export const mockMaterias: Materia[] = Object.entries(subjects).flatMap(
  ([carrera, list], ci) =>
    list.map((nombre, si) => ({
      id: ci * 100 + si + 1,
      nombre: `${nombre} — ${carrera}`,
      carrera,
    })),
);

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

const formats: ResourceFormat[] = [
  "PDF",
  "IMAGEN",
  "DOCUMENTO",
  "PRESENTACION",
  "HOJA_CALCULO",
  "ENLACE",
  "ZIP",
];

const SAMPLE_PDF =
  "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf";
const SAMPLE_LINK = "https://es.wikipedia.org/wiki/Algoritmo";

function pick<T>(arr: T[], i: number): T {
  return arr[i % arr.length];
}

function assetsForFormat(format: ResourceFormat, i: number, subject: string) {
  const slug = subject.toLowerCase().replace(/\s+/g, "-");
  switch (format) {
    case "PDF":
      return {
        fileName: `${slug}-${i + 1}.pdf`,
        fileUrl: SAMPLE_PDF,
      };
    case "IMAGEN":
      return {
        fileName: `${slug}-${i + 1}.jpg`,
        fileUrl: `https://picsum.photos/seed/cotorra-${i}/1200/800`,
      };
    case "DOCUMENTO":
      return { fileName: `${slug}-${i + 1}.docx` };
    case "PRESENTACION":
      return { fileName: `${slug}-${i + 1}.pptx` };
    case "HOJA_CALCULO":
      return { fileName: `${slug}-${i + 1}.xlsx` };
    case "ZIP":
      return { fileName: `${slug}-${i + 1}.zip` };
    case "ENLACE":
      return { linkUrl: SAMPLE_LINK };
  }
}

export const mockResources: Resource[] = Array.from({ length: 18 }, (_, i) => {
  const author = pick(mockUsers, i);
  const subjList = subjects[author.career ?? ""] ?? subjects["Ingeniería en Sistemas"];
  const subject = pick(subjList, i);
  const type = pick(types, i);
  const format = pick(formats, i);
  const assets = assetsForFormat(format, i, subject);
  return {
    id: `r${i + 1}`,
    title: `${subject} — ${type === "APUNTE" ? "Apuntes completos" : type === "EXAMEN" ? "Final resuelto" : type === "TP" ? "TP integrador" : type === "TESIS" ? "Tesis de grado" : "Material de estudio"} ${2022 + (i % 4)}`,
    description:
      "Material compartido por la comunidad. Incluye explicaciones, ejemplos resueltos y referencias a la bibliografía recomendada.",
    type,
    format,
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
    fileSizeKb: format === "ENLACE" ? undefined : 200 + ((i * 91) % 4800),
    status: (i % 5 === 0 ? "PENDIENTE" : i % 7 === 0 ? "BAJA" : "PUBLICADO") as Resource["status"],
    createdAt: new Date(Date.now() - i * 86_400_000 * 3).toISOString(),
    ...assets,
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
