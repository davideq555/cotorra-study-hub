import { apiFetch, delay, USE_MOCKS } from "../client";

export type NotificationType =
  | "comentario"
  | "like"
  | "descarga"
  | "sistema"
  | "reporte";

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  link?: string;
}

export const NOTIFICATION_TYPE_LABEL: Record<NotificationType, string> = {
  comentario: "Comentario",
  like: "Me gusta",
  descarga: "Descarga",
  sistema: "Sistema",
  reporte: "Reporte",
};

const seeds: Array<Pick<AppNotification, "type" | "title" | "message">> = [
  {
    type: "comentario",
    title: "Nuevo comentario",
    message: "Mateo comentó en tu apunte de Bases de Datos.",
  },
  {
    type: "like",
    title: "Tu recurso gustó",
    message: "12 personas marcaron como favorito tu TP de Algoritmos.",
  },
  {
    type: "descarga",
    title: "Descargas en aumento",
    message: "Tu resumen de Anatomía superó las 100 descargas.",
  },
  {
    type: "sistema",
    title: "Perfil verificado",
    message: "Tu cuenta fue verificada por el equipo de Cotorra.",
  },
  {
    type: "reporte",
    title: "Reporte resuelto",
    message: "Revisamos el reporte sobre 'Final resuelto 2023'. Todo en orden.",
  },
  {
    type: "comentario",
    title: "Respuesta a tu comentario",
    message: "Sofía respondió tu comentario en Fisiología.",
  },
  {
    type: "sistema",
    title: "Nueva materia disponible",
    message: "Se agregó 'Paradigmas de Programación' al catálogo.",
  },
];

const mockNotifications: AppNotification[] = Array.from(
  { length: 21 },
  (_, i) => {
    const s = seeds[i % seeds.length];
    return {
      id: `n${i + 1}`,
      ...s,
      read: i > 3,
      createdAt: new Date(Date.now() - i * 3_600_000 * 7).toISOString(),
    };
  },
);

export const notifications = {
  async list(): Promise<AppNotification[]> {
    if (USE_MOCKS) {
      await delay(150);
      return [...mockNotifications];
    }
    return apiFetch<AppNotification[]>("/notifications");
  },

  async recent(limit = 5): Promise<AppNotification[]> {
    const all = await notifications.list();
    return all.slice(0, limit);
  },

  async markAllRead(): Promise<void> {
    if (USE_MOCKS) {
      await delay(150);
      mockNotifications.forEach((n) => (n.read = true));
      return;
    }
    await apiFetch<void>("/notifications/read-all", { method: "POST" });
  },

  async markRead(id: string): Promise<void> {
    if (USE_MOCKS) {
      await delay(100);
      const n = mockNotifications.find((x) => x.id === id);
      if (n) n.read = true;
      return;
    }
    await apiFetch<void>(`/notifications/${id}/read`, { method: "POST" });
  },
};
