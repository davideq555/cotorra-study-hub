import { apiFetch, delay, USE_MOCKS } from "../client";
import { mockUsers } from "../mocks";
import type { AuthSession, User } from "../types";

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  fullName: string;
  username: string;
  email: string;
  password: string;
  career?: string;
}

export interface GoogleLoginInput {
  credential: string;
}

export const auth = {
  async login(input: LoginInput): Promise<AuthSession> {
    if (USE_MOCKS) {
      await delay(400);
      const user = mockUsers[0];
      return { token: `mock-token-${user.id}`, user };
    }
    return apiFetch<AuthSession>("/auth/login", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  async register(input: RegisterInput): Promise<AuthSession> {
    if (USE_MOCKS) {
      await delay(500);
      const user: User = {
        id: `u-${Date.now()}`,
        username: input.username,
        email: input.email,
        fullName: input.fullName,
        career: input.career,
        joinedAt: new Date().toISOString(),
        role: "alumno",
        verified: false,
      };
      return { token: `mock-token-${user.id}`, user };
    }
    return apiFetch<AuthSession>("/auth/register", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  async loginWithGoogle(input: GoogleLoginInput): Promise<AuthSession> {
    if (USE_MOCKS) {
      await delay(400);
      // Decodificar el JWT de Google para tomar email/nombre/picture.
      let payload: { email?: string; name?: string; sub?: string } = {};
      try {
        const [, body] = input.credential.split(".");
        payload = JSON.parse(
          atob(body.replace(/-/g, "+").replace(/_/g, "/")),
        );
      } catch {
        // ignore
      }
      const existing = mockUsers.find((u) => u.email === payload.email);
      const user: User =
        existing ?? {
          id: `u-g-${payload.sub ?? Date.now()}`,
          username:
            payload.email?.split("@")[0]?.replace(/[^a-z0-9._-]/gi, "") ??
            "google.user",
          email: payload.email ?? "google@cotorra.app",
          fullName: payload.name ?? "Usuario de Google",
          joinedAt: new Date().toISOString(),
          role: "alumno",
          verified: true,
        };
      return { token: `mock-google-token-${user.id}`, user };
    }
    return apiFetch<AuthSession>("/auth/google", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  async requestPasswordReset(email: string): Promise<{ message: string }> {
    if (USE_MOCKS) {
      await delay(600);
      return {
        message: `Si existe una cuenta con ${email}, te enviamos un enlace para restablecer tu contraseña.`,
      };
    }
    return apiFetch<{ message: string }>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },

  async me(): Promise<User> {
    if (USE_MOCKS) {
      await delay(150);
      return mockUsers[0];
    }
    return apiFetch<User>("/auth/me");
  },
};
