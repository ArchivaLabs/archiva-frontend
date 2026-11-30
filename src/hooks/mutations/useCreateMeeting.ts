import { useGuestWorkspace } from "@/lib/guestWorkspaceContext";
import { useWorkspaceServices } from "@/hooks/useWorkspaceServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { meetingsKeys } from "../queries/useMeetings";
import { dashboardKeys } from "../queries/useDashboardStats";
import { toast } from "sonner";

export function useCreateMeeting(onSuccess?: () => void) {
  const { meetings: meetingsService } = useWorkspaceServices();
  const guest = useGuestWorkspace();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: meetingsService.createMeeting,
    onSuccess: () => {
      if (guest && !guest.services.isActive()) return;
      queryClient.invalidateQueries({ queryKey: meetingsKeys.all });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
      toast.success("Meeting created successfully");
      onSuccess?.();
    },
    onError: () => {
      if (guest && !guest.services.isActive()) return;
      toast.error("Failed to create meeting. Please try again.");
    },
  });
}
