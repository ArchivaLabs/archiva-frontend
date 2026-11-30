import { useEffect, useState } from "react";
import axios from "axios";
import { Link, Navigate, Outlet } from "react-router";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/authStore";
import { useSearchStore } from "@/store/searchStore";
import { restoreGoogleProfile } from "@/lib/api";
import { useQueryClient } from "@tanstack/react-query";
import {
  getGoogleSession,
  googleSignInEnabled,
  setGoogleSession,
} from "@/lib/googleSession";

export default function GoogleSessionGate({
  completing = false,
}: {
  completing?: boolean;
}) {
  const provider = useAuthStore((state) => state.provider);
  const userId = useAuthStore((state) => state.userId);
  const status = useAuthStore((state) => state.status);
  const queryClient = useQueryClient();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<
    "pending" | "ready" | "expired" | "anonymous" | "unavailable"
  >(() =>
    provider === "google" && getGoogleSession() && !completing
      ? "ready"
      : "pending"
  );
  const restore =
    googleSignInEnabled &&
    (completing ||
      (provider === "google" && result !== "ready") ||
      (provider === null &&
        !userId &&
        result !== "anonymous" &&
        result !== "expired"));

  useEffect(() => {
    if (!restore) return;

    const controller = new AbortController();
    async function load() {
      try {
        const auth = useAuthStore.getState();
        const restored = await restoreGoogleProfile(
          controller.signal,
          completing ? null : auth.userId
        );
        if (controller.signal.aborted) return;

        if (!restored) {
          const hadGoogleSession =
            completing || auth.provider === "google";
          auth.clearAuth();
          setGoogleSession(null);
          queryClient.clear();
          useSearchStore.getState().clearSearch();
          setResult(hadGoogleSession ? "expired" : "anonymous");
          return;
        }
        const { session, profile } = restored;
        setGoogleSession(session);
        if (
          completing ||
          auth.userId !== profile.userId ||
          auth.organizationId !== profile.organizationId
        ) {
          queryClient.clear();
          useSearchStore.getState().clearSearch();
        }
        auth.setAuth({ ...profile, provider: "google" });
        setResult("ready");
      } catch (error) {
        if (controller.signal.aborted) return;
        setGoogleSession(null);
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          useAuthStore.getState().clearAuth();
          setResult("expired");
        } else {
          setResult("unavailable");
        }
      }
    }

    void load();
    return () => controller.abort();
  }, [attempt, completing, queryClient, restore, userId]);

  if (!completing && status === "invitationReview") {
    return <Navigate to="/login?auth=invitation" replace />;
  }

  if (
    result === "expired" ||
    (!googleSignInEnabled && (completing || provider === "google"))
  ) {
    return (
      <Navigate
        to={
          completing || provider === "google"
            ? "/login?google=expired"
            : "/login"
        }
        replace
      />
    );
  }

  if (!restore) return <Outlet />;

  if (result === "ready") {
    const destination =
      status === "new"
        ? "/onboarding"
        : status === "invitationReview"
          ? "/login?auth=invitation"
          : "/dashboard";
    return <Navigate to={destination} replace />;
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-4 px-6">
      {result === "unavailable" ? (
        <>
          <h1 className="text-xl font-semibold">
            Google sign-in is temporarily unavailable
          </h1>
          <Button
            onClick={() => {
              setResult("pending");
              setAttempt(attempt + 1);
            }}
          >
            Try again
          </Button>
          <Button asChild variant="ghost">
            <Link to="/login">Back to sign in</Link>
          </Button>
        </>
      ) : (
        <div role="status" className="space-y-4">
          <h1 className="text-xl font-semibold">
            Restoring your Google session
          </h1>
          <div
            aria-hidden="true"
            className="h-3 w-3/4 animate-pulse rounded bg-muted"
          />
        </div>
      )}
    </main>
  );
}
