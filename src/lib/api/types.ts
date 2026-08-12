export type ResourceType =
  | "APUNTE"
  | "TP"
  | "MANUAL"
  | "TESIS"
  | "EXAMEN"
  | "PRESENTACION"
  | "MODELO"
  | "OTRO";

export const RESOURCE_TYPES: ResourceType[] = [
  "APUNTE",
  "TP",
  "MANUAL",
  "TESIS",
  "EXAMEN",
  "PRESENTACION",
  "MODELO",
  "OTRO",
];

export const RESOURCE_TYPE_LABEL: Record<ResourceType, string> = {
  APUNTE: "Apunte",
  TP: "Trabajo práctico",
  MANUAL: "Manual",
  TESIS: "Tesis",
  EXAMEN: "Examen",
  PRESENTACION: "Presentación",
  MODELO: "Modelo",
  OTRO: "Otro",
};

export type ResourceFormat =
  | "PDF"
  | "DOCUMENTO"
  | "PRESENTACION"
  | "HOJA_CALCULO"
  | "IMAGEN"
  | "ENLACE"
  | "ZIP";

export interface ResourceFormatMeta {
  nombre: ResourceFormat;
  label: string;
  extensiones: string | null;
  mimeType: string | null;
  esEnlace: boolean;
}

export const RESOURCE_FORMATS: ResourceFormatMeta[] = [
  { nombre: "PDF", label: "PDF", extensiones: ".pdf,.PDF", mimeType: "application/pdf", esEnlace: false },
  { nombre: "DOCUMENTO", label: "Documento", extensiones: ".doc,.docx,.odt", mimeType: "application/msword", esEnlace: false },
  { nombre: "PRESENTACION", label: "Presentación", extensiones: ".ppt,.pptx,.odp", mimeType: "application/vnd.ms-powerpoint", esEnlace: false },
  { nombre: "HOJA_CALCULO", label: "Hoja de cálculo", extensiones: ".xlsx,.xls,.csv,.ods", mimeType: "application/vnd.ms-excel", esEnlace: false },
  { nombre: "IMAGEN", label: "Imagen", extensiones: ".jpg,.jpeg,.png,.gif,.webp", mimeType: "image/*", esEnlace: false },
  { nombre: "ENLACE", label: "Enlace", extensiones: null, mimeType: null, esEnlace: true },
  { nombre: "ZIP", label: "Archivo comprimido", extensiones: ".zip,.rar,.7z", mimeType: "application/zip", esEnlace: false },
];

export const RESOURCE_FORMAT_LABEL: Record<ResourceFormat, string> =
  RESOURCE_FORMATS.reduce(
    (acc, f) => ({ ...acc, [f.nombre]: f.label }),
    {} as Record<ResourceFormat, string>,
  );

export type ResourceStatus = "PUBLICADO" | "PENDIENTE" | "BAJA";

export const RESOURCE_STATUS_LABEL: Record<ResourceStatus, string> = {
  PUBLICADO: "Público",
  PENDIENTE: "Pendiente",
  BAJA: "Dado de baja",
};

export type UserRole = "alumno" | "docente" | "colaborador" | "admin";

export const USER_ROLES: UserRole[] = ["alumno", "docente", "colaborador", "admin"];

export const USER_ROLE_LABEL: Record<UserRole, string> = {
  alumno: "Alumno",
  docente: "Docente",
  colaborador: "Colaborador",
  admin: "Administrador",
};

export interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  bio?: string;
  avatarUrl?: string;
  career?: string;
  careers?: string[];
  university?: string;
  joinedAt: string;
  role: UserRole;
  verified: boolean;
}

export interface Resource {
  id: string;
  title: string;
  description: string;
  type: ResourceType;
  format: ResourceFormat;
  subject: string;
  career: string;
  year: number;
  author: Pick<User, "id" | "username" | "fullName" | "avatarUrl">;
  downloads: number;
  likes: number;
  fileName?: string;
  fileSizeKb?: number;
  fileUrl?: string;
  linkUrl?: string;
  status: ResourceStatus;
  createdAt: string;
}

export interface UserStats {
  uploads: number;
  downloads: number;
  likes: number;
  points: number;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ResourceFilters {
  q?: string;
  type?: ResourceType;
  format?: ResourceFormat;
  career?: string;
  subject?: string;
  year?: number;
  status?: ResourceStatus;
  sort?: "recent" | "popular" | "downloads";
  page?: number;
  pageSize?: number;
}

export interface AuthSession {
  token: string;
  user: User;
}
