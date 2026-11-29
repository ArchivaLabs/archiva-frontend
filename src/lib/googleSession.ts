export const googleSignInEnabled =
  import.meta.env.VITE_GOOGLE_SIGN_IN === "true";

export interface GoogleSession {
  session: string;
  userId: string;
  csrf: string;
}

let activeSession: GoogleSession | null = null;

export function getGoogleSession() {
  return activeSession;
}

export function setGoogleSession(session: GoogleSession | null) {
  activeSession = session;
}
