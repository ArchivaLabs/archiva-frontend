import type { SyncStatus, UserRole } from "@/lib/types";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type AuthProvider = "microsoft" | "google";

interface AuthState {
  provider: AuthProvider | null;
  userId: string | null;
  organizationId: number | null;
  role: UserRole | null;
  status: SyncStatus | null;
  displayName: string | null;
  email: string | null;
  avatarUrl: string | null;
  organizationName: string | null;
  organizationUrl: string | null;

  setAuth: (payload: {
    provider?: AuthProvider;
    userId: string;
    organizationId: number | null;
    role: UserRole | null;
    status: SyncStatus;
    displayName: string | null;
    email: string | null;
    avatarUrl: string | null;
    organizationName: string | null;
    organizationUrl: string | null;
  }) => void;

  setOrganization: (payload: {
    organizationId: number;
    role: UserRole;
    organizationName: string;
    organizationUrl: string | null;
  }) => void;

  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      provider: null,
      userId: null,
      organizationId: null,
      role: null,
      status: null,
      displayName: null,
      email: null,
      avatarUrl: null,
      organizationName: null,
      organizationUrl: null,

      setAuth: ({ provider = "microsoft", ...payload }) =>
        set({ provider, ...payload }),

      setOrganization: ({
        organizationId,
        role,
        organizationName,
        organizationUrl,
      }) =>
        set({
          organizationId,
          role,
          organizationName,
          organizationUrl,
          status: "existing",
        }),

      clearAuth: () =>
        set({
          provider: null,
          userId: null,
          organizationId: null,
          role: null,
          status: null,
          displayName: null,
          email: null,
          avatarUrl: null,
          organizationName: null,
          organizationUrl: null,
        }),
    }),
    {
      name: "archiva-auth",
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);
