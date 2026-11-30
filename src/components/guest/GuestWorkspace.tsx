import { useLayoutEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router";
import AppShell from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { GUEST_DASHBOARD } from "@/lib/guestRoutes";
import { GuestWorkspaceContext } from "@/lib/guestWorkspaceContext";
import { createGuestWorkspaceService } from "@/services/guestWorkspace.service";
import { createGuestSearchStore } from "@/store/searchStore";

export function GuestWorkspace() {
  const navigate = useNavigate();
  const [version, setVersion] = useState(0);

  function resetDemo() {
    setVersion((current) => current + 1);
    void navigate(GUEST_DASHBOARD, { replace: true });
  }

  return <GuestSession key={version} onReset={resetDemo} />;
}

function GuestSession({ onReset }: { onReset: () => void }) {
  const [session] = useState(() => ({
    services: createGuestWorkspaceService(),
    searchStore: createGuestSearchStore(),
    queryClient: new QueryClient({
      defaultOptions: {
        queries: { networkMode: "always", retry: false },
        mutations: { networkMode: "always", retry: false },
      },
    }),
  }));

  useLayoutEffect(() => {
    const { services, queryClient } = session;
    services.activate();
    return () => {
      services.deactivate();
      // Strict Mode immediately re-runs setup on mount. Dispose only when
      // this session really leaves the route or is replaced by a reset.
      queueMicrotask(() => {
        if (services.isActive()) return;
        queryClient.clear();
        services.dispose();
      });
    };
  }, [session]);

  return (
    <GuestWorkspaceContext.Provider value={session}>
      <QueryClientProvider client={session.queryClient}>
        <AppShell
          banner={
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border bg-primary/8 px-margin-mobile py-2.5 sm:px-6">
              <div>
                <p className="text-sm font-semibold text-primary">
                  Guest workspace
                </p>
                <p className="text-xs text-muted-foreground">
                  Changes are discarded when you refresh, reset, or exit.
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onReset}
                >
                  Reset demo
                </Button>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/login" replace>
                    Exit guest
                  </Link>
                </Button>
              </div>
            </div>
          }
        />
      </QueryClientProvider>
    </GuestWorkspaceContext.Provider>
  );
}

export default GuestWorkspace;
