import { useQuery } from "@tanstack/react-query";
import { useWorkspaceServices } from "@/hooks/useWorkspaceServices";
import type { DocumentAnalysisStatus } from "@/lib/types";

export const documentKeys = {
  all: ["documents", "detail"] as const,
  detail: (id: number) => ["documents", "detail", id] as const,
};

const isStillProcessing = (status?: DocumentAnalysisStatus) =>
  status === "Pending" || status === "Processing" || status === "Extracted";

export function useDocument(id: number) {
  const { documents: documentService } = useWorkspaceServices();
  return useQuery({
    queryKey: documentKeys.detail(id),
    queryFn: ({ signal }) => documentService.getDocument(id, signal),
    enabled: Number.isSafeInteger(id) && id > 0,
    refetchInterval: (query) =>
      isStillProcessing(query.state.data?.analysisStatus) ? 3000 : false,
  });
}
