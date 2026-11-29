import { useWorkspaceServices } from "@/hooks/useWorkspaceServices";
import { useQuery } from "@tanstack/react-query";

export const meetingKeys = {
  detail: (id: number) => ["meetings", "detail", id] as const,
};

export function useMeeting(id: number) {
  const { meetings: meetingsService } = useWorkspaceServices();
  return useQuery({
    queryKey: meetingKeys.detail(id),
    queryFn: () => meetingsService.getMeetingById(id),
    enabled: !!id,
  });
}
