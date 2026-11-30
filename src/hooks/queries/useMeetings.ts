import { useWorkspaceServices } from "@/hooks/useWorkspaceServices";
import { useQuery } from "@tanstack/react-query";

export const meetingsKeys = {
  all: ["meetings"] as const,
  list: (page: number, pageSize: number) =>
    [...meetingsKeys.all, "list", { page, pageSize }] as const,
};

export function useMeetings(page = 1, pageSize = 10) {
  const { meetings: meetingsService } = useWorkspaceServices();
  return useQuery({
    queryKey: meetingsKeys.list(page, pageSize),
    queryFn: () => meetingsService.getMeetings({ page, pageSize }),
  });
}
