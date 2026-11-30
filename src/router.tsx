import { createBrowserRouter, Navigate } from "react-router";

import AppShell from "@/components/layout/AppShell";
import AuthRedirectHandler from "@/components/auth/AuthRedirectHandler";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import GuestWorkspace from "@/components/guest/GuestWorkspace";
import GoogleSessionGate from "@/components/auth/GoogleSessionGate";

const workspaceRoutes = [
  {
    path: "dashboard",
    lazy: async () => ({
      Component: (await import("@/pages/dashboard/DashboardPage")).default,
    }),
  },
  {
    path: "meetings",
    lazy: async () => ({
      Component: (await import("@/pages/meetings/MeetingsPage")).default,
    }),
  },
  {
    path: "meetings/:id",
    lazy: async () => ({
      Component: (await import("@/pages/meetings/MeetingDetailsPage")).default,
    }),
  },
  {
    path: "documents/:id",
    lazy: async () => ({
      Component: (await import("@/pages/documents/DocumentPreviewPage"))
        .default,
    }),
  },
  {
    path: "search",
    lazy: async () => ({
      Component: (await import("@/pages/search/SearchPage")).default,
    }),
  },
];

const router = createBrowserRouter([
  {
    // Root layout: processes the MSAL redirect response on every page load
    // and fires syncUser when LOGIN_SUCCESS is detected.
    element: <AuthRedirectHandler />,
    hydrateFallbackElement: (
      <main
        role="status"
        className="flex min-h-dvh items-center justify-center text-sm text-muted-foreground"
      >
        Loading Archiva…
      </main>
    ),
    children: [
      // Public routes
      {
        path: "/",
        lazy: async () => ({
          Component: (await import("@/pages/landing/LandingPage")).default,
        }),
      },
      {
        path: "/login",
        lazy: async () => ({
          Component: (await import("@/pages/auth/LoginPage")).default,
        }),
      },
      {
        path: "/auth/google/complete",
        element: <GoogleSessionGate completing />,
      },
      {
        path: "/guest",
        element: <GuestWorkspace />,
        children: [
          { index: true, element: <Navigate to="dashboard" replace /> },
          ...workspaceRoutes,
        ],
      },
      {
        path: "/help",
        lazy: async () => ({
          Component: (await import("@/pages/help/HelpPage")).default,
        }),
      },
      {
        path: "/help/:slug",
        lazy: async () => ({
          Component: (await import("@/pages/help/HelpArticlePage")).default,
        }),
      },

      {
        element: <GoogleSessionGate />,
        children: [
          {
            path: "/onboarding",
            lazy: async () => ({
              Component: (await import("@/pages/onboarding/OnboardingPage"))
                .default,
            }),
          },
          {
            element: <ProtectedRoute />,
            children: [
              {
                element: <AppShell />,
                children: [
                  ...workspaceRoutes,
                  {
                    path: "users",
                    lazy: async () => ({
                      Component: (await import("@/pages/users/UsersPage"))
                        .default,
                    }),
                  },
                  {
                    path: "settings",
                    lazy: async () => ({
                      Component: (await import("@/pages/settings/SettingsPage"))
                        .default,
                    }),
                  },
                ],
              },
            ],
          },
        ],
      },

      // Fallback
      {
        path: "*",
        lazy: async () => ({
          Component: (await import("@/pages/not-found/NotFoundPage")).default,
        }),
      },
    ],
  },
]);

export default router;
