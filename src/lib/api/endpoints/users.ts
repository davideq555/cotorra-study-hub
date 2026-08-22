import { apiFetch, delay, USE_MOCKS } from "../client";
import { mockMaterias, mockStats, mockUsers } from "../mocks";
import type { Materia } from "../mocks";
import type { Paginated, User, UserRole, UserStats } from "../types";

export interface DeviceSession {
  id: string;
  device: string;
  kind: "browser" | "mobile";
  browser?: string;
  os: string;
  location: string;
  ip: string;
  lastActive: string;
  current: boolean;
}

const sessionsMock: Record<string, DeviceSession[]> = {};

function seedSessions(username: string): DeviceSession[] {
  const now = Date.now();
  return [
    {
      id: `s-${username}-1`,
      device: "Chrome en Windows",
      kind: "browser",
      browser: "Chrome 128",
      os: "Windows 11",
      location: "Salta, Argentina",
      ip: "190.104.22.51",
      lastActive: new Date(now).toISOString(),
      current: true,
    },
    {
      id: `s-${username}-2`,
      device: "Cotorra App",
      kind: "mobile",
      browser: "App 1.4.0",
      os: "Android 14",
      location: "Salta, Argentina",
      ip: "181.88.10.7",
      lastActive: new Date(now - 1000 * 60 * 60 * 5).toISOString(),
      current: false,
    },
    {
      id: `s-${username}-3`,
      device: "Safari en iPhone",
      kind: "mobile",
      browser: "Safari 17",
      os: "iOS 17.5",
      location: "Buenos Aires, Argentina",
      ip: "200.61.90.14",
      lastActive: new Date(now - 1000 * 60 * 60 * 24 * 3).toISOString(),
      current: false,
    },
    {
      id: `s-${username}-4`,
      device: "Firefox en Ubuntu",
      kind: "browser",
      browser: "Firefox 129",
      os: "Ubuntu 24.04",
      location: "Córdoba, Argentina",
      ip: "168.227.4.88",
      lastActive: new Date(now - 1000 * 60 * 60 * 24 * 12).toISOString(),
      current: false,
    },
  ];
}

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

const followedMock: Record<string, number[]> = {};
const teacherSubjectsMock: Record<string, number[]> = {};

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

  async materias(carreras?: string[]): Promise<Materia[]> {
    if (USE_MOCKS) {
      await delay(120);
      if (!carreras || carreras.length === 0) return mockMaterias;
      return mockMaterias.filter((m) => carreras.includes(m.carrera));
    }
    const params = new URLSearchParams();
    (carreras ?? []).forEach((c) => params.append("carrera", c));
    return apiFetch<Materia[]>(`/materias?${params.toString()}`);
  },

  async followedSubjects(username: string): Promise<number[]> {
    if (USE_MOCKS) {
      await delay(120);
      return [...(followedMock[username] ?? [])];
    }
    return apiFetch<number[]>(`/users/${username}/materias-seguidas`);
  },

  async setFollowedSubject(
    username: string,
    materiaId: number,
    follow: boolean,
  ): Promise<number[]> {
    if (USE_MOCKS) {
      await delay(200);
      const cur = new Set(followedMock[username] ?? []);
      if (follow) cur.add(materiaId);
      else cur.delete(materiaId);
      followedMock[username] = [...cur];
      return [...cur];
    }
    await apiFetch<void>(`/users/${username}/materias-seguidas/${materiaId}`, {
      method: follow ? "POST" : "DELETE",
    });
    return users.followedSubjects(username);
  },

  async teacherSubjects(id: string): Promise<number[]> {
    if (USE_MOCKS) {
      await delay(120);
      return [...(teacherSubjectsMock[id] ?? [])];
    }
    return apiFetch<number[]>(`/admin/users/${id}/materias`);
  },

  async setTeacherSubjects(id: string, materiaIds: number[]): Promise<number[]> {
    if (USE_MOCKS) {
      await delay(250);
      teacherSubjectsMock[id] = [...materiaIds];
      return [...materiaIds];
    }
    return apiFetch<number[]>(`/admin/users/${id}/materias`, {
      method: "PUT",
      body: JSON.stringify({ materiaIds }),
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

  async sessions(username: string): Promise<DeviceSession[]> {
    if (USE_MOCKS) {
      await delay(200);
      if (!sessionsMock[username]) sessionsMock[username] = seedSessions(username);
      return [...sessionsMock[username]];
    }
    return apiFetch<DeviceSession[]>(`/users/${username}/sessions`);
  },

  async revokeSession(username: string, sessionId: string): Promise<DeviceSession[]> {
    if (USE_MOCKS) {
      await delay(250);
      sessionsMock[username] = (sessionsMock[username] ?? []).filter(
        (s) => s.id !== sessionId,
      );
      return [...sessionsMock[username]];
    }
    await apiFetch<void>(`/users/${username}/sessions/${sessionId}`, {
      method: "DELETE",
    });
    return users.sessions(username);
  },

  async revokeOtherSessions(username: string): Promise<DeviceSession[]> {
    if (USE_MOCKS) {
      await delay(300);
      sessionsMock[username] = (sessionsMock[username] ?? []).filter(
        (s) => s.current,
      );
      return [...sessionsMock[username]];
    }
    await apiFetch<void>(`/users/${username}/sessions`, { method: "DELETE" });
    return users.sessions(username);
  },
};
