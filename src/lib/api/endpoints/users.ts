import { apiFetch, delay, USE_MOCKS } from "../client";
import { mockStats, mockUsers } from "../mocks";
import type { Paginated, User, UserRole, UserStats } from "../types";

export interface UserListFilters {
  q?: string;
  role?: UserRole;
  verified?: "all" | "yes" | "no";
  page?: number;
  pageSize?: number;
}

export interface UpdateProfileInput {
  fullName?: string;
  bio?: string;
  university?: string;
  careers?: string[];
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export const users = {
  async getProfile(username: string): Promise<User | undefined> {
    if (USE_MOCKS) {
      await delay(150);
      return mockUsers.find((u) => u.username === username) ?? mockUsers[0];
    }
    return apiFetch<User>(`/users/${username}`);
  },

  async updateProfile(username: string, input: UpdateProfileInput): Promise<User> {
    if (USE_MOCKS) {
      await delay(300);
      const u = mockUsers.find((x) => x.username === username);
      if (!u) throw new Error("Usuario no encontrado");
      Object.assign(u, input);
      return u;
    }
    return apiFetch<User>(`/users/${username}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },

  async changePassword(input: ChangePasswordInput): Promise<void> {
    if (USE_MOCKS) {
      await delay(400);
      if (input.currentPassword.length < 4)
        throw new Error("Contraseña actual incorrecta");
      return;
    }
    await apiFetch<void>("/auth/password", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  async requestRole(role: UserRole, reason: string, file?: File | null): Promise<void> {
    if (USE_MOCKS) {
      await delay(400);
      if (!reason.trim()) throw new Error("Contanos por qué solicitás el rol");
      return;
    }
    if (file) {
      const fd = new FormData();
      fd.append("role", role);
      fd.append("reason", reason);
      fd.append("file", file);
      await apiFetch<void>("/users/role-request", { method: "POST", body: fd });
      return;
    }
    await apiFetch<void>("/users/role-request", {
      method: "POST",
      body: JSON.stringify({ role, reason }),
    });
  },

  async stats(username: string): Promise<UserStats> {
    if (USE_MOCKS) {
      await delay(150);
      return mockStats;
    }
    return apiFetch<UserStats>(`/users/${username}/stats`);
  },

  async list(filters: UserListFilters = {}): Promise<Paginated<User>> {
    const { q, role, verified = "all", page = 1, pageSize = 10 } = filters;
    if (USE_MOCKS) {
      await delay(150);
      let items = [...mockUsers];
      if (q) {
        const s = q.toLowerCase();
        items = items.filter(
          (u) =>
            u.fullName.toLowerCase().includes(s) ||
            u.username.toLowerCase().includes(s) ||
            u.email.toLowerCase().includes(s),
        );
      }
      if (role) items = items.filter((u) => u.role === role);
      if (verified !== "all")
        items = items.filter((u) => u.verified === (verified === "yes"));
      const total = items.length;
      const start = (page - 1) * pageSize;
      return { items: items.slice(start, start + pageSize), total, page, pageSize };
    }
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (role) params.set("role", role);
    if (verified !== "all") params.set("verified", verified);
    params.set("page", String(page));
    params.set("pageSize", String(pageSize));
    return apiFetch<Paginated<User>>(`/admin/users?${params.toString()}`);
  },

  async setVerified(id: string, verified: boolean): Promise<User> {
    if (USE_MOCKS) {
      await delay(150);
      const u = mockUsers.find((x) => x.id === id);
      if (!u) throw new Error("Usuario no encontrado");
      u.verified = verified;
      return u;
    }
    return apiFetch<User>(`/admin/users/${id}/verify`, {
      method: "POST",
      body: JSON.stringify({ verified }),
    });
  },

  async remove(id: string): Promise<void> {
    if (USE_MOCKS) {
      await delay(150);
      const idx = mockUsers.findIndex((x) => x.id === id);
      if (idx >= 0) mockUsers.splice(idx, 1);
      return;
    }
    await apiFetch<void>(`/admin/users/${id}`, { method: "DELETE" });
  },
};
