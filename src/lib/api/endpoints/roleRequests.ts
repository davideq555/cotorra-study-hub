import { apiFetch, delay, USE_MOCKS } from "../client";
import { mockMaterias, mockUsers } from "../mocks";
import type { Paginated, UserRole } from "../types";

export type RoleRequestStatus = "PENDIENTE" | "APROBADA" | "RECHAZADA";

export const ROLE_REQUEST_STATUS_LABEL: Record<RoleRequestStatus, string> = {
  PENDIENTE: "Pendiente",
  APROBADA: "Aprobada",
  RECHAZADA: "Rechazada",
};

export interface RoleRequest {
  id: string;
  user: {
    id: string;
    username: string;
    fullName: string;
    email: string;
    role: UserRole;
  };
  requestedRole: UserRole;
  reason: string;
  fileName?: string;
  status: RoleRequestStatus;
  createdAt: string;
  materiaIds: number[];
}

export interface RoleRequestFilters {
  q?: string;
  role?: UserRole;
  status?: RoleRequestStatus | "all";
  page?: number;
  pageSize?: number;
}

const requestedRoles: UserRole[] = ["docente", "colaborador", "docente", "admin"];

const mockRoleRequests: RoleRequest[] = Array.from({ length: 14 }, (_, i) => {
  const u = mockUsers[(i * 3) % mockUsers.length];
  const requestedRole = requestedRoles[i % requestedRoles.length];
  return {
    id: `rr${i + 1}`,
    user: {
      id: u.id,
      username: u.username,
      fullName: u.fullName,
      email: u.email,
      role: u.role,
    },
    requestedRole,
    reason:
      requestedRole === "docente"
        ? "Soy profesor titular de la cátedra y quiero subir material oficial."
        : "Colaboro moderando y ordenando material de mi carrera.",
    fileName: i % 3 === 0 ? `constancia-${i + 1}.pdf` : undefined,
    status: (i % 4 === 1
      ? "APROBADA"
      : i % 4 === 2
        ? "RECHAZADA"
        : "PENDIENTE") as RoleRequestStatus,
    createdAt: new Date(Date.now() - i * 86_400_000 * 2).toISOString(),
    materiaIds: [],
  };
});

export const roleRequests = {
  async list(filters: RoleRequestFilters = {}): Promise<Paginated<RoleRequest>> {
    const { q, role, status = "all", page = 1, pageSize = 10 } = filters;
    if (USE_MOCKS) {
      await delay(150);
      let items = [...mockRoleRequests];
      if (q) {
        const s = q.toLowerCase();
        items = items.filter(
          (r) =>
            r.user.fullName.toLowerCase().includes(s) ||
            r.user.username.toLowerCase().includes(s) ||
            r.user.email.toLowerCase().includes(s),
        );
      }
      if (role) items = items.filter((r) => r.requestedRole === role);
      if (status !== "all") items = items.filter((r) => r.status === status);
      const total = items.length;
      const start = (page - 1) * pageSize;
      return { items: items.slice(start, start + pageSize), total, page, pageSize };
    }
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (role) params.set("role", role);
    if (status !== "all") params.set("status", status);
    params.set("page", String(page));
    params.set("pageSize", String(pageSize));
    return apiFetch<Paginated<RoleRequest>>(
      `/admin/role-requests?${params.toString()}`,
    );
  },

  async approve(id: string, materiaIds: number[] = []): Promise<RoleRequest> {
    if (USE_MOCKS) {
      await delay(250);
      const r = mockRoleRequests.find((x) => x.id === id);
      if (!r) throw new Error("Solicitud no encontrada");
      if (r.requestedRole === "docente" && materiaIds.length === 0)
        throw new Error("Asigná al menos una materia");
      r.status = "APROBADA";
      r.materiaIds = materiaIds;
      const u = mockUsers.find((x) => x.id === r.user.id);
      if (u) u.role = r.requestedRole;
      return r;
    }
    return apiFetch<RoleRequest>(`/admin/role-requests/${id}/approve`, {
      method: "POST",
      body: JSON.stringify({ materiaIds }),
    });
  },

  async reject(id: string): Promise<RoleRequest> {
    if (USE_MOCKS) {
      await delay(200);
      const r = mockRoleRequests.find((x) => x.id === id);
      if (!r) throw new Error("Solicitud no encontrada");
      r.status = "RECHAZADA";
      return r;
    }
    return apiFetch<RoleRequest>(`/admin/role-requests/${id}/reject`, {
      method: "POST",
    });
  },

  async materias() {
    if (USE_MOCKS) {
      await delay(100);
      return mockMaterias;
    }
    return apiFetch<typeof mockMaterias>("/materias");
  },
};
