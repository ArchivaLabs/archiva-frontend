import axios from "axios";
import api from "@/lib/api";
import { setGoogleSession, type GoogleSession } from "@/lib/googleSession";
import type {
  CreateOrganizationPayload,
  CreateOrganizationResponse,
  SyncUserResponse,
} from "@/lib/types";

export const authService = {
  async syncUser(): Promise<SyncUserResponse> {
    const { data } = await api.post<SyncUserResponse>("/api/auth/sync");
    return data;
  },
  async createOrganization(
    payload: CreateOrganizationPayload
  ): Promise<CreateOrganizationResponse> {
    const { data } = await api.post<CreateOrganizationResponse>(
      "/api/organizations",
      payload
    );
    return data;
  },
  async revokeGoogleSessionIfPresent(): Promise<void> {
    let session: GoogleSession;
    try {
      const response = await axios.get<GoogleSession>(
        "/api/auth/google/session"
      );
      session = response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        setGoogleSession(null);
        return;
      }
      throw error;
    }

    if (!session.session || !session.csrf || !session.userId) {
      throw new Error("Google session response is incomplete.");
    }

    await axios.post("/api/auth/google/logout", undefined, {
      headers: {
        "X-Archiva-Session": session.session,
        "X-Archiva-CSRF": session.csrf,
      },
    });
    setGoogleSession(null);
  },
};
