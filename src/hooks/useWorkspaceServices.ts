import { useGuestWorkspace } from "@/lib/guestWorkspaceContext";
import { dashboardService } from "@/services/dashboard.service";
import { documentService } from "@/services/documents.service";
import { meetingsService } from "@/services/meetings.service";
import { getFilterOptions, searchRecords } from "@/services/search";

const liveServices = {
  dashboard: dashboardService,
  documents: documentService,
  meetings: meetingsService,
  search: { getFilterOptions, searchRecords },
};

export function useWorkspaceServices(): typeof liveServices {
  return useGuestWorkspace()?.services ?? liveServices;
}
