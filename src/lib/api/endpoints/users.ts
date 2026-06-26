import { apiFetch, delay, USE_MOCKS } from "../client";
import { mockStats, mockUsers } from "../mocks";
import type { User, UserStats } from "../types";

export const users = {
  async getProfile(username: string): Promise<User | undefined> {
    if (USE_MOCKS) {
      await delay(150);
      return mockUsers.find((u) => u.username === username) ?? mockUsers[0];
    }
    return apiFetch<User>(`/users/${username}`);
  },

  async stats(username: string): Promise<UserStats> {
    if (USE_MOCKS) {
      await delay(150);
      return mockStats;
    }
    return apiFetch<UserStats>(`/users/${username}/stats`);
  },
};
