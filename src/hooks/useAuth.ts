import { loginRequest } from "@/lib/msalConfig";
import { useAuthStore } from "@/store/authStore";
import { useMsal } from "@azure/msal-react";
import { useQueryClient } from "@tanstack/react-query";
import { authService } from "@/services/auth.service";
import { toast } from "sonner";
import { useSearchStore } from "@/store/searchStore";

export function useAuth() {
  const { instance, accounts } = useMsal();
  const { provider, userId, organizationId, role, status, clearAuth } =
    useAuthStore();
  const queryClient = useQueryClient();

  const isAuthenticated = !!userId;

  async function login() {
    await instance.loginPopup(loginRequest);
  }

  async function logout() {
    if (provider === "google") {
      try {
        await authService.revokeGoogleSessionIfPresent();
      } catch {
        toast.error("Could not sign out of Google. Please try again.");
        return;
      }
    }
    clearAuth();
    queryClient.clear();
    useSearchStore.getState().clearSearch();
    if (provider === "google") {
      window.location.replace("/login");
      return;
    }
    await instance.logoutRedirect({ postLogoutRedirectUri: "/login" });
  }

  return {
    isAuthenticated,
    userId,
    organizationId,
    role,
    status,
    account:
      provider === "google"
        ? null
        : (instance.getActiveAccount() ?? accounts[0] ?? null),
    login,
    logout,
  };
}
