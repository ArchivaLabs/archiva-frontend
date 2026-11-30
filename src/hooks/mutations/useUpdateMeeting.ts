import { documentKeys } from "@/hooks/queries/useDocument";
import { useGuestWorkspace } from "@/lib/guestWorkspaceContext";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useWorkspaceServices } from "@/hooks/useWorkspaceServices";
import { meetingKeys } from "@/hooks/queries/useMeeting";
import { meetingsKeys } from "@/hooks/queries/useMeetings";
import type { UpdateMeetingPayload } from "@/lib/types";

export function useUpdateMeeting(meetingId: number, onSuccess?: () => void) {
  const { meetings: meetingsService } = useWorkspaceServices();
  const guest = useGuestWorkspace();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateMeetingPayload) =>
      meetingsService.updateMeeting(meetingId, payload),
    onSuccess: (updatedMeeting) => {
      if (guest && !guest.services.isActive()) return;
      // Update the meeting detail cache directly from the response
      // so the page reflects changes instantly without a refetch.
      queryClient.setQueryData(meetingKeys.detail(meetingId), updatedMeeting);

      // Invalidate the meetings list so the card on /meetings reflects
      // any title/date/tag changes too.
      queryClient.invalidateQueries({ queryKey: meetingsKeys.all });

      if (guest) queryClient.invalidateQueries({ queryKey: documentKeys.all });

      toast.success("Meeting updated successfully.");
      onSuccess?.();
    },
    onError: () => {
      if (guest && !guest.services.isActive()) return;
      toast.error("Failed to update meeting. Please try again.");
    },
  });
}
