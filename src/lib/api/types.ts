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

export interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  bio?: string;
  avatarUrl?: string;
  career?: string;
  university?: string;
  joinedAt: string;
}

export interface Resource {
  id: string;
  title: string;
  description: string;
  type: ResourceType;
  subject: string;
  career: string;
  year: number;
  author: Pick<User, "id" | "username" | "fullName" | "avatarUrl">;
  downloads: number;
  likes: number;
  fileName: string;
  fileSizeKb: number;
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
  career?: string;
  subject?: string;
  year?: number;
  sort?: "recent" | "popular" | "downloads";
  page?: number;
  pageSize?: number;
}

export interface AuthSession {
  token: string;
  user: User;
}
