import { apiFetch, delay, USE_MOCKS } from "../client";
import { mockUsers, mockResources } from "../mocks";
import type { Resource } from "../types";

export interface Comment {
  id: string;
  resourceId: string;
  userId: string;
  username: string;
  fullName: string;
  content: string;
  createdAt: string;
  parentId: string | null;
  score: number;
  userVote: -1 | 0 | 1;
}

export type ReportTarget = "resource" | "comment";
export type ReportStatus = "PENDIENTE" | "RESUELTO" | "DESCARTADO";

export const REPORT_STATUS_LABEL: Record<ReportStatus, string> = {
  PENDIENTE: "Pendiente",
  RESUELTO: "Resuelto",
  DESCARTADO: "Descartado",
};

export const REPORT_REASON_LABEL: Record<string, string> = {
  copyright: "Infracción de copyright",
  duplicado: "Contenido duplicado",
  mal_etiquetado: "Recurso mal etiquetado",
  desnudez: "Contenido inapropiado",
  spam: "Spam o publicidad",
  ofensivo: "Lenguaje ofensivo",
  acoso: "Acoso o discurso de odio",
  inapropiado: "Contenido inapropiado",
  desinformacion: "Información falsa",
  otros: "Otros",
};

export interface Report {
  id: string;
  target: ReportTarget;
  targetId: string;
  targetTitle: string;
  reason: string;
  detail?: string;
  reporterUsername: string;
  status: ReportStatus;
  createdAt: string;
}

export interface Rating {
  userId: string;
  resourceId: string;
  stars: number;
}

export interface RatingSummary {
  average: number;
  count: number;
  userStars: number | null;
}

// In-memory mock state
const favorites: Set<string> = new Set(); // `${userId}:${resourceId}`
const votes = new Map<string, 1 | -1>(); // `${userId}:${commentId}`
const comments: Comment[] = [
  {
    id: "c1",
    resourceId: "r1",
    userId: "u2",
    username: "mateo.r",
    fullName: "Mateo Ramírez",
    content: "Excelente material, muy completo. ¡Gracias por compartir!",
    createdAt: new Date(Date.now() - 86_400_000 * 2).toISOString(),
    parentId: null,
    score: 7,
    userVote: 0,
  },
  {
    id: "c2",
    resourceId: "r1",
    userId: "u3",
    username: "sofi.med",
    fullName: "Sofía Pereyra",
    content: "Me sirvió mucho para preparar el final.",
    createdAt: new Date(Date.now() - 86_400_000).toISOString(),
    parentId: null,
    score: 3,
    userVote: 0,
  },
  {
    id: "c3",
    resourceId: "r1",
    userId: "u2",
    username: "mateo.r",
    fullName: "Mateo Ramírez",
    content: "¡Igual acá! Las últimas páginas son oro puro.",
    createdAt: new Date(Date.now() - 43_200_000).toISOString(),
    parentId: "c2",
    score: 2,
    userVote: 0,
  },
];
const ratings: Rating[] = [
  { userId: "u2", resourceId: "r1", stars: 5 },
  { userId: "u3", resourceId: "r1", stars: 4 },
  { userId: "u4", resourceId: "r1", stars: 5 },
];

const reports: Report[] = [
  {
    id: "rp1",
    target: "resource",
    targetId: mockResources[0]?.id ?? "r1",
    targetTitle: mockResources[0]?.title ?? "Recurso",
    reason: "copyright",
    detail: "Es material de una editorial.",
    reporterUsername: "mateo.r",
    status: "PENDIENTE",
    createdAt: new Date(Date.now() - 86_400_000 * 3).toISOString(),
  },
  {
    id: "rp2",
    target: "resource",
    targetId: mockResources[2]?.id ?? "r3",
    targetTitle: mockResources[2]?.title ?? "Recurso",
    reason: "mal_etiquetado",
    reporterUsername: "sofi.med",
    status: "PENDIENTE",
    createdAt: new Date(Date.now() - 86_400_000 * 2).toISOString(),
  },
  {
    id: "rp3",
    target: "comment",
    targetId: "c1",
    targetTitle: "Excelente material, muy completo. ¡Gracias por compartir!",
    reason: "spam",
    reporterUsername: "lucia.dev",
    status: "RESUELTO",
    createdAt: new Date(Date.now() - 86_400_000 * 8).toISOString(),
  },
  {
    id: "rp4",
    target: "comment",
    targetId: "c2",
    targetTitle: "Me sirvió mucho para preparar el final.",
    reason: "otros",
    detail: "Repite el mismo mensaje en varios recursos.",
    reporterUsername: "mateo.r",
    status: "DESCARTADO",
    createdAt: new Date(Date.now() - 86_400_000 * 12).toISOString(),
  },
];

function pushReport(
  target: ReportTarget,
  targetId: string,
  targetTitle: string,
  payload: { reason: string; detail?: string },
) {
  reports.unshift({
    id: `rp${reports.length + 1}_${Date.now()}`,
    target,
    targetId,
    targetTitle,
    reason: payload.reason,
    detail: payload.detail,
    reporterUsername: "vos",
    status: "PENDIENTE",
    createdAt: new Date().toISOString(),
  });
}

function favKey(userId: string, resourceId: string) {
  return `${userId}:${resourceId}`;
}


export const interactions = {
  async isFavorite(resourceId: string, userId: string | null): Promise<boolean> {
    if (!userId) return false;
    if (USE_MOCKS) {
      await delay(80);
      return favorites.has(favKey(userId, resourceId));
    }
    return apiFetch<{ favorite: boolean }>(
      `/resources/${resourceId}/favorite`,
    ).then((r) => r.favorite);
  },

  async toggleFavorite(
    resourceId: string,
    userId: string,
  ): Promise<{ favorite: boolean }> {
    if (USE_MOCKS) {
      await delay(120);
      const key = favKey(userId, resourceId);
      if (favorites.has(key)) {
        favorites.delete(key);
        return { favorite: false };
      }
      favorites.add(key);
      return { favorite: true };
    }
    return apiFetch<{ favorite: boolean }>(
      `/resources/${resourceId}/favorite`,
      { method: "POST" },
    );
  },

  async listFavorites(userId: string | null): Promise<Resource[]> {
    if (!userId) return [];
    if (USE_MOCKS) {
      await delay(150);
      const prefix = `${userId}:`;
      const ids = Array.from(favorites)
        .filter((k) => k.startsWith(prefix))
        .map((k) => k.slice(prefix.length));
      return mockResources.filter((r) => ids.includes(r.id));
    }
    return apiFetch<Resource[]>(`/users/me/favorites`);
  },

  async listComments(
    resourceId: string,
    userId?: string | null,
  ): Promise<Comment[]> {
    if (USE_MOCKS) {
      await delay(150);
      return comments
        .filter((c) => c.resourceId === resourceId)
        .map((c) => ({
          ...c,
          userVote: (userId ? (votes.get(`${userId}:${c.id}`) ?? 0) : 0) as -1 | 0 | 1,
        }))
        .sort(
          (a, b) =>
            b.score - a.score ||
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
    }
    return apiFetch<Comment[]>(`/resources/${resourceId}/comments`);
  },

  async addComment(
    resourceId: string,
    userId: string,
    content: string,
    parentId: string | null = null,
  ): Promise<Comment> {
    if (USE_MOCKS) {
      await delay(180);
      const user = mockUsers.find((u) => u.id === userId);
      const c: Comment = {
        id: `c${comments.length + 1}_${Date.now()}`,
        resourceId,
        userId,
        username: user?.username ?? "anon",
        fullName: user?.fullName ?? "Anónimo",
        content,
        createdAt: new Date().toISOString(),
        parentId,
        score: 1,
        userVote: 1,
      };
      votes.set(`${userId}:${c.id}`, 1);
      comments.push(c);
      return c;
    }
    return apiFetch<Comment>(`/resources/${resourceId}/comments`, {
      method: "POST",
      body: JSON.stringify({ content, parentId }),
    });
  },

  async voteComment(
    commentId: string,
    userId: string,
    value: 1 | -1,
  ): Promise<{ score: number; userVote: -1 | 0 | 1 }> {
    if (USE_MOCKS) {
      await delay(80);
      const c = comments.find((x) => x.id === commentId);
      if (!c) return { score: 0, userVote: 0 };
      const key = `${userId}:${commentId}`;
      const prev = votes.get(key) ?? 0;
      const next = prev === value ? 0 : value;
      c.score += next - prev;
      if (next === 0) votes.delete(key);
      else votes.set(key, next);
      return { score: c.score, userVote: next };
    }
    return apiFetch<{ score: number; userVote: -1 | 0 | 1 }>(
      `/comments/${commentId}/vote`,
      { method: "POST", body: JSON.stringify({ value }) },
    );
  },


  async deleteComment(commentId: string): Promise<void> {
    if (USE_MOCKS) {
      await delay(120);
      const idx = comments.findIndex((c) => c.id === commentId);
      if (idx >= 0) comments.splice(idx, 1);
      return;
    }
    await apiFetch<void>(`/comments/${commentId}`, { method: "DELETE" });
  },

  async ratingSummary(
    resourceId: string,
    userId: string | null,
  ): Promise<RatingSummary> {
    if (USE_MOCKS) {
      await delay(100);
      const rs = ratings.filter((r) => r.resourceId === resourceId);
      const count = rs.length;
      const average =
        count === 0 ? 0 : rs.reduce((acc, r) => acc + r.stars, 0) / count;
      const userStars =
        userId != null
          ? (rs.find((r) => r.userId === userId)?.stars ?? null)
          : null;
      return { average, count, userStars };
    }
    return apiFetch<RatingSummary>(`/resources/${resourceId}/rating`);
  },

  async rate(
    resourceId: string,
    userId: string,
    stars: number,
  ): Promise<RatingSummary> {
    if (USE_MOCKS) {
      await delay(150);
      const existing = ratings.find(
        (r) => r.resourceId === resourceId && r.userId === userId,
      );
      if (existing) existing.stars = stars;
      else ratings.push({ resourceId, userId, stars });
      return interactions.ratingSummary(resourceId, userId);
    }
    return apiFetch<RatingSummary>(`/resources/${resourceId}/rating`, {
      method: "POST",
      body: JSON.stringify({ stars }),
    });
  },

  async reportResource(
    resourceId: string,
    payload: { reason: string; detail?: string },
  ): Promise<{ ok: true }> {
    if (USE_MOCKS) {
      await delay(180);
      const r = mockResources.find((x) => x.id === resourceId);
      pushReport("resource", resourceId, r?.title ?? "Recurso", payload);
      return { ok: true };
    }
    return apiFetch<{ ok: true }>(`/resources/${resourceId}/report`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async reportComment(
    commentId: string,
    payload: { reason: string; detail?: string },
  ): Promise<{ ok: true }> {
    if (USE_MOCKS) {
      await delay(180);
      const c = comments.find((x) => x.id === commentId);
      pushReport("comment", commentId, c?.content ?? "Comentario", payload);
      return { ok: true };
    }
    return apiFetch<{ ok: true }>(`/comments/${commentId}/report`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async listReports(
    params: {
      q?: string;
      target?: ReportTarget;
      status?: ReportStatus;
      page?: number;
      pageSize?: number;
    } = {},
  ): Promise<{
    items: Report[];
    total: number;
    page: number;
    pageSize: number;
  }> {
    const page = params.page ?? 1;
    const pageSize = params.pageSize ?? 10;
    if (USE_MOCKS) {
      await delay(200);
      let items = [...reports];
      if (params.q) {
        const q = params.q.toLowerCase();
        items = items.filter(
          (r) =>
            r.targetTitle.toLowerCase().includes(q) ||
            r.reporterUsername.toLowerCase().includes(q) ||
            (r.detail ?? "").toLowerCase().includes(q),
        );
      }
      if (params.target) items = items.filter((r) => r.target === params.target);
      if (params.status) items = items.filter((r) => r.status === params.status);
      items.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
      const total = items.length;
      return {
        items: items.slice((page - 1) * pageSize, page * pageSize),
        total,
        page,
        pageSize,
      };
    }
    const search = new URLSearchParams();
    Object.entries({ ...params, page, pageSize }).forEach(([k, v]) => {
      if (v !== undefined && v !== "") search.set(k, String(v));
    });
    return apiFetch(`/reports?${search.toString()}`);
  },

  async setReportStatus(
    reportId: string,
    status: ReportStatus,
  ): Promise<Report | null> {
    if (USE_MOCKS) {
      await delay(150);
      const r = reports.find((x) => x.id === reportId);
      if (r) r.status = status;
      return r ?? null;
    }
    return apiFetch<Report>(`/reports/${reportId}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },

  async deleteReport(reportId: string): Promise<void> {
    if (USE_MOCKS) {
      await delay(120);
      const i = reports.findIndex((x) => x.id === reportId);
      if (i >= 0) reports.splice(i, 1);
      return;
    }
    await apiFetch<void>(`/reports/${reportId}`, { method: "DELETE" });
  },
};

