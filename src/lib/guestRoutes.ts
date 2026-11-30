const GUEST_ROOT = "/guest";

export const GUEST_DASHBOARD = `${GUEST_ROOT}/dashboard`;

export function isGuestPath(pathname: string): boolean {
  if (!pathname.startsWith("/")) return false;
  const segment = pathname.split("/", 2)[1];
  try {
    return `/${decodeURIComponent(segment).toLowerCase()}` === GUEST_ROOT;
  } catch {
    return false;
  }
}

export function guestPath(path: string): string {
  return `${GUEST_ROOT}${path}`;
}
