import { apiFetch, delay, USE_MOCKS } from "../client";
import { mockResources } from "../mocks";
import type {
  Paginated,
  Resource,
  ResourceFilters,
  ResourceStatus,
} from "../types";

function applyFilters(list: Resource[], f: ResourceFilters): Resource[] {
  let out = list.slice();
  if (f.q) {
    const q = f.q.toLowerCase();
    out = out.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.subject.toLowerCase().includes(q) ||
        r.author.fullName.toLowerCase().includes(q),
    );
  }
  if (f.type) out = out.filter((r) => r.type === f.type);
  if (f.format) out = out.filter((r) => r.format === f.format);
  if (f.career) out = out.filter((r) => r.career === f.career);
  if (f.subject) out = out.filter((r) => r.subject === f.subject);
  if (f.year) out = out.filter((r) => r.year === f.year);
  if (f.status) out = out.filter((r) => r.status === f.status);
  switch (f.sort) {
    case "popular":
      out.sort((a, b) => b.likes - a.likes);
      break;
    case "downloads":
      out.sort((a, b) => b.downloads - a.downloads);
      break;
    default:
      out.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }
  return out;
}

export const resources = {
  async list(filters: ResourceFilters = {}): Promise<Paginated<Resource>> {
    if (USE_MOCKS) {
      await delay(200);
      const filtered = applyFilters(mockResources, filters);
      const page = filters.page ?? 1;
      const pageSize = filters.pageSize ?? 12;
      const start = (page - 1) * pageSize;
      return {
        items: filtered.slice(start, start + pageSize),
        total: filtered.length,
        page,
        pageSize,
      };
    }
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") params.set(k, String(v));
    });
    return apiFetch<Paginated<Resource>>(`/resources?${params.toString()}`);
  },

  async get(id: string): Promise<Resource | undefined> {
    if (USE_MOCKS) {
      await delay(120);
      return mockResources.find((r) => r.id === id);
    }
    return apiFetch<Resource>(`/resources/${id}`);
  },

  async byUser(username: string): Promise<Resource[]> {
    if (USE_MOCKS) {
      await delay(150);
      return mockResources.filter((r) => r.author.username === username);
    }
    return apiFetch<Resource[]>(`/users/${username}/resources`);
  },

  async create(
    payload: {
      titulo: string;
      url_externa: string;
      autor: string;
      descripcion: string;
      tipo: number;
      materia_id: number;
      año_academico: string;
      tags: string[];
    },
    file: File | null,
  ): Promise<{ id: string }> {
    if (USE_MOCKS) {
      await delay(400);
      const id = `r${mockResources.length + 1}`;
      return { id };
    }
    if (file) {
      const fd = new FormData();
      fd.append("data", JSON.stringify(payload));
      fd.append("file", file);
      return apiFetch<{ id: string }>(`/resources`, {
        method: "POST",
        body: fd,
        headers: {},
      });
    }
    return apiFetch<{ id: string }>(`/resources`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async update(
    id: string,
    payload: {
      titulo: string;
      url_externa: string;
      autor: string;
      descripcion: string;
      tipo: number;
      materia_id: number;
      año_academico: string;
      tags: string[];
    },
    file: File | null,
  ): Promise<{ id: string }> {
    if (USE_MOCKS) {
      await delay(350);
      const idx = mockResources.findIndex((r) => r.id === id);
      if (idx >= 0) {
        mockResources[idx] = {
          ...mockResources[idx],
          title: payload.titulo,
          description: payload.descripcion,
          year: Number(payload.año_academico) || mockResources[idx].year,
          linkUrl: payload.url_externa || mockResources[idx].linkUrl,
        };
      }
      return { id };
    }
    if (file) {
      const fd = new FormData();
      fd.append("data", JSON.stringify(payload));
      fd.append("file", file);
      return apiFetch<{ id: string }>(`/resources/${id}`, {
        method: "PUT",
        body: fd,
        headers: {},
      });
    }
    return apiFetch<{ id: string }>(`/resources/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  async adminList(
    filters: ResourceFilters = {},
  ): Promise<Paginated<Resource>> {
    if (USE_MOCKS) {
      await delay(200);
      const filtered = applyFilters(mockResources, filters);
      const page = filters.page ?? 1;
      const pageSize = filters.pageSize ?? 10;
      const start = (page - 1) * pageSize;
      return {
        items: filtered.slice(start, start + pageSize),
        total: filtered.length,
        page,
        pageSize,
      };
    }
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") params.set(k, String(v));
    });
    return apiFetch<Paginated<Resource>>(
      `/admin/resources?${params.toString()}`,
    );
  },

  async setStatus(id: string, status: ResourceStatus): Promise<Resource> {
    if (USE_MOCKS) {
      await delay(150);
      const r = mockResources.find((x) => x.id === id);
      if (!r) throw new Error("Recurso no encontrado");
      r.status = status;
      return r;
    }
    return apiFetch<Resource>(`/admin/resources/${id}/status`, {
      method: "POST",
      body: JSON.stringify({ status }),
    });
  },

  async remove(id: string): Promise<void> {
    if (USE_MOCKS) {
      await delay(250);
      const idx = mockResources.findIndex((r) => r.id === id);
      if (idx >= 0) mockResources.splice(idx, 1);
      return;
    }
    await apiFetch<void>(`/resources/${id}`, { method: "DELETE" });
  },
};
