import { useQuery } from "@tanstack/react-query";
import { useWorkspaceServices } from "@/hooks/useWorkspaceServices";

export const dashboardKeys = {
  all: ["dashboard"] as const,
  stats: () => [...dashboardKeys.all, "stats"] as const,
};

export function useDashboardStats() {
  const { dashboard: dashboardService } = useWorkspaceServices();
  return useQuery({
    queryKey: dashboardKeys.stats(),
    queryFn: dashboardService.getStats,
  });
}
