import { useState } from "react";
import { ScrollText, Shield, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import AuthLeftPanel from "@/components/layout/AuthLeftPanel";
import { useMsal } from "@azure/msal-react";
import { loginRequest } from "@/lib/msalConfig";
import { toast } from "sonner";
import MicrosoftRedirectLoader from "@/components/auth/MicrosoftRedirectLoader";
import { Link, useSearchParams } from "react-router";
import { googleSignInEnabled } from "@/lib/googleSession";
import { useAuthStore } from "@/store/authStore";
import { useSearchStore } from "@/store/searchStore";
import queryClient from "@/lib/queryClient";
import { authService } from "@/services/auth.service";

const featureCards = [
  { icon: ScrollText, label: "GOVERNANCE", title: "Senate Records" },
  { icon: Shield, label: "SECURITY", title: "Enterprise SSO" },
];

export default function LoginPage() {
  const { instance } = useMsal();
  const [params] = useSearchParams();
  const googleError = params.get("google");
  const authError = params.get("auth");
  const [isRedirecting, setIsRedirecting] = useState(false);

  async function handleMicrosoftLogin() {
    if (isRedirecting) return;
    setIsRedirecting(true);

    const provider = useAuthStore.getState().provider;
    if (provider === "google" || googleSignInEnabled) {
      try {
        await authService.revokeGoogleSessionIfPresent();
      } catch (err) {
        setIsRedirecting(false);
        console.error("[Login] Google session revocation failed:", err);
        toast.error("Could not verify your current session. Please try again.");
        return;
      }
    }

    if (provider === "google") {
      useAuthStore.getState().clearAuth();
      queryClient.clear();
      useSearchStore.getState().clearSearch();
    }
    sessionStorage.removeItem("msal.interaction.status");
    sessionStorage.setItem("archiva.login_pending", "true");
    try {
      await instance.loginRedirect(loginRequest);
    } catch (err) {
      sessionStorage.removeItem("archiva.login_pending");
      setIsRedirecting(false);
      console.error("[Login] loginRedirect threw:", err);
      toast.error("Sign in failed. Please try again.");
    }
  }

  if (isRedirecting) return <MicrosoftRedirectLoader />;

  return (
    <section className="flex min-h-dvh flex-col overflow-y-auto lg:h-dvh lg:flex-row lg:overflow-hidden">
      <AuthLeftPanel
        headline="Your organisation's meeting memory."
        subtext="The quiet infrastructure for university administration. Securely manage records, Senate Committee minutes, and institutional knowledge with academic precision and modern speed."
        footer={
          <>
            <span className="size-1.5 rounded-full bg-green-400/80" />
            System Status: Active
            <span className="text-white/20">•</span>
            v2.4.0-Academic
          </>
        }
      >
        <div className="grid max-w-xl grid-cols-2 gap-4">
          {featureCards.map(({ icon: Icon, label, title }) => (
            <div
              key={label}
              className="rounded-lg border border-white/20 bg-white/10 p-4"
            >
              <Icon className="mb-3 size-4 text-white/80" />
              <p className="mb-0.5 text-[11px] font-semibold tracking-wider text-white/50 uppercase">
                {label}
              </p>
              <p className="text-sm font-semibold text-white">{title}</p>
            </div>
          ))}
        </div>
      </AuthLeftPanel>

      {/* ── Right panel ───────────────────────────────── */}
      <article className="flex w-full flex-1 flex-col justify-start gap-4 bg-surface-container-low px-margin-mobile py-8 sm:px-gutter lg:w-[45%] lg:justify-center lg:overflow-y-auto lg:px-10 lg:py-10">
        {/* Form card */}
        <div className="mx-auto w-full max-w-md rounded-2xl border border-border bg-card px-5 py-7 shadow-sm sm:px-8 sm:py-8 lg:max-w-none">
          <div className="mb-7 text-center">
            <h2 className="text-2xl font-bold text-foreground">Archiva</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Sign in to your university workspace
            </p>
          </div>

          <Button
            variant="outline"
            className="h-12 w-full gap-3 text-sm font-medium"
            onClick={handleMicrosoftLogin}
            disabled={isRedirecting}
          >
            {isRedirecting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <MicrosoftIcon />
            )}
            {isRedirecting ? "Signing in…" : "Sign in with Microsoft"}
          </Button>

          {googleSignInEnabled && (
            <Button
              asChild
              variant="outline"
              className="mt-3 h-12 w-full gap-3 font-medium"
            >
              <a href="/api/auth/google/start">
                <GoogleIcon />
                Continue with Google
              </a>
            </Button>
          )}
          {googleError === "failed" && (
            <p role="alert" className="mt-3 text-sm text-destructive">
              Google sign-in could not be completed. Please try again.
            </p>
          )}
          {googleError === "expired" && (
            <p role="alert" className="mt-3 text-sm text-destructive">
              Your Google session has ended. Sign in again to continue.
            </p>
          )}
          {authError === "invitation" && (
            <p role="alert" className="mt-3 text-sm text-destructive">
              We found multiple pending invitations for this email. Ask your
              workspace administrator to remove the duplicate invitation, then
              sign in again.
            </p>
          )}
          <div className="my-5 border-t border-border pt-5 text-center">
            <Button asChild variant="secondary" className="h-12 w-full">
              <Link to="/guest/dashboard">Login as Guest</Link>
            </Button>
            <p className="mt-2 text-xs text-muted-foreground">
              Explore a sample workspace. Your edits stay in this browser until
              you reload or leave.
            </p>
          </div>

          <p className="text-center text-sm text-muted-foreground">
            New to Archiva?{" "}
            <Link
              to="/help/get-started"
              className="font-semibold text-primary hover:underline"
            >
              Read the user manual
            </Link>
          </p>
        </div>

        {/* Compliance card */}
        <div className="mx-auto hidden w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card shadow-sm sm:block lg:max-w-none">
          <img
            src="/login.png"
            alt="University campus"
            className="h-24 w-full object-cover sm:h-30"
          />
          <div className="px-6 py-4">
            <p className="text-center text-xs leading-relaxed text-muted-foreground">
              Signed-in workspace activity is logged and audited for compliance.
            </p>
          </div>
        </div>
      </article>
    </section>
  );
}

function MicrosoftIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
    >
      <rect x="0" y="0" width="8.5" height="8.5" fill="#f25022" />
      <rect x="9.5" y="0" width="8.5" height="8.5" fill="#7fba00" />
      <rect x="0" y="9.5" width="8.5" height="8.5" fill="#00a4ef" />
      <rect x="9.5" y="9.5" width="8.5" height="8.5" fill="#ffb900" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 48 48">
      <path
        fill="#4285f4"
        d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15z"
      />
      <path
        fill="#34a853"
        d="M24 44c5.5 0 10.1-1.8 13.5-4.5l-6.6-5.1a12 12 0 0 1-17.9-6.3H6.2v5.2A20 20 0 0 0 24 44z"
      />
      <path
        fill="#fbbc05"
        d="M13 28.1a12 12 0 0 1 0-8.2v-5.2H6.2a20 20 0 0 0 0 18.6l6.8-5.2z"
      />
      <path
        fill="#ea4335"
        d="M24 12c3 0 5.6 1 7.7 3l5.8-5.7A19.3 19.3 0 0 0 24 4a20 20 0 0 0-17.8 10.7l6.8 5.2C14.6 15.3 18.9 12 24 12z"
      />
    </svg>
  );
}
