import axios, { CanceledError } from "axios";
import {
  getGoogleSession,
  setGoogleSession,
  type GoogleSession,
} from "@/lib/googleSession";
import { isGuestPath } from "@/lib/guestRoutes";
import type { SyncUserResponse } from "@/lib/types";
import { useAuthStore } from "@/store/authStore";
import { InteractionRequiredAuthError } from "@azure/msal-browser";
import { msalInstance, apiTokenRequest } from "@/lib/msalConfig";

const googleRequests = new WeakMap<object, string>();

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5150",
});

/**
 * Raised when a request could not be given an access token.
 *
 * Distinct from a server 401 on purpose. Previously the interceptor swallowed
 * token-acquisition failures and let the request go out with no Authorization
 * header, so the server answered 401 — making a client-side token problem
 * indistinguishable from the server rejecting a valid token. That ambiguity is
 * what made a tenancy bug take hours to diagnose.
 */
export class TokenAcquisitionError extends Error {
  readonly cause?: unknown;

  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = "TokenAcquisitionError";
    this.cause = cause;
  }
}

api.interceptors.request.use(async (config) => {
  if (isGuestPath(window.location.pathname)) {
    throw new CanceledError("The guest workspace uses local data.");
  }

  if (useAuthStore.getState().provider === "google") {
    const session = getGoogleSession();
    if (!session)
      throw new TokenAcquisitionError(
        "Restore your Google session to continue."
      );

    config.baseURL = window.location.origin;
    config.headers.set("X-Archiva-Session", session.session);
    if (!["get", "head", "options"].includes(config.method ?? "")) {
      config.headers.set("X-Archiva-CSRF", session.csrf);
    }
    googleRequests.set(config, session.session);
    return config;
  }

  // Prefer the active account. getAllAccounts()[0] is whichever account MSAL
  // happens to list first, and the same person signing in with a work account
  // versus a personal one has two different object ids — picking the wrong one
  // mints a token for the wrong identity, and therefore the wrong organisation.
  const account =
    msalInstance.getActiveAccount() ?? msalInstance.getAllAccounts()[0];

  if (!account) {
    throw new TokenAcquisitionError(
      "No signed-in account; cannot authorise request."
    );
  }

  try {
    const { accessToken } = await msalInstance.acquireTokenSilent({
      ...apiTokenRequest,
      account,
    });
    if (
      isGuestPath(window.location.pathname) ||
      useAuthStore.getState().provider === "google"
    ) {
      throw new CanceledError("The active workspace changed.");
    }
    config.headers.Authorization = `Bearer ${accessToken}`;
    return config;
  } catch (err) {
    if (axios.isCancel(err)) throw err;

    // The session cannot be renewed without the user interacting. Send them to
    // login rather than calling acquireTokenRedirect here, which would hijack
    // navigation mid-request.
    if (err instanceof InteractionRequiredAuthError) {
      window.location.replace("/login");
    }

    // Reject either way. Returning `config` here would send the request with no
    // Authorization header, turning a token failure into a silent 401.
    throw new TokenAcquisitionError(
      err instanceof Error
        ? `Could not acquire an access token: ${err.message}`
        : "Could not acquire an access token.",
      err
    );
  }
});

api.interceptors.response.use(
  (response) => {
    const session = googleRequests.get(response.config);
    if (
      session &&
      (session !== getGoogleSession()?.session ||
        isGuestPath(window.location.pathname))
    ) {
      throw new CanceledError("The Google session changed.");
    }
    return response;
  },
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.config) {
      const session = googleRequests.get(error.config);
      if (
        session &&
        (session !== getGoogleSession()?.session ||
          isGuestPath(window.location.pathname))
      ) {
        throw new CanceledError("The Google session changed.");
      }
      if (
        session &&
        error.response?.status === 401 &&
        !isGuestPath(window.location.pathname)
      ) {
        setGoogleSession(null);
        useAuthStore.getState().clearAuth();
        window.location.replace("/login?google=expired");
      }
    }
    throw error;
  }
);

export async function restoreGoogleProfile(
  signal: AbortSignal,
  expectedUser?: string | null
) {
  if (isGuestPath(window.location.pathname))
    throw new CanceledError("The guest workspace uses local data.");
  let session: GoogleSession;
  try {
    const response = await axios.get<GoogleSession>(
      "/api/auth/google/session",
      {
        signal,
        timeout: 30_000,
      }
    );
    session = response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      return null;
    }
    throw error;
  }
  if (!session.session || !session.csrf || !session.userId) {
    throw new Error("Google session response is incomplete.");
  }

  if (expectedUser && session.userId !== expectedUser) return null;

  const { data: profile } = await axios.post<SyncUserResponse>(
    "/api/auth/sync",
    undefined,
    {
      signal,
      timeout: 30_000,
      headers: {
        "X-Archiva-Session": session.session,
        "X-Archiva-CSRF": session.csrf,
      },
    }
  );
  return profile.userId === session.userId ? { session, profile } : null;
}

export default api;
