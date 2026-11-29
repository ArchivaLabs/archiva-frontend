import { createContext, useContext, useSyncExternalStore } from "react";
import { guestPath } from "@/lib/guestRoutes";
import type { createGuestWorkspaceService } from "@/services/guestWorkspace.service";
import type { createGuestSearchStore } from "@/store/searchStore";

interface GuestWorkspaceContextValue {
  services: ReturnType<typeof createGuestWorkspaceService>;
  searchStore: ReturnType<typeof createGuestSearchStore>;
}

export const GuestWorkspaceContext =
  createContext<GuestWorkspaceContextValue | null>(null);

export function useGuestWorkspace() {
  return useContext(GuestWorkspaceContext);
}

const subscribeToNothing = () => () => {};
const noSearchChanges = () => 0;

export function useGuestSearchRevision() {
  const guest = useGuestWorkspace();
  const subscribe =
    guest?.services.subscribeSearchChanges ?? subscribeToNothing;
  const getRevision = guest?.services.getSearchRevision ?? noSearchChanges;
  return useSyncExternalStore(subscribe, getRevision, getRevision);
}

const livePath = (path: string) => path;

export function useWorkspacePath() {
  return useGuestWorkspace() ? guestPath : livePath;
}
