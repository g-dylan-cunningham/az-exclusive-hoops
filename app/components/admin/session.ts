import { adminSessionHours, adminSessionKey } from "./constants";

export function writeAdminSession() {
  window.localStorage.setItem(
    adminSessionKey,
    JSON.stringify({
      authenticated: true,
      expiresAt: Date.now() + adminSessionHours * 60 * 60 * 1000,
    }),
  );
}

function readAdminSession() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return JSON.parse(window.localStorage.getItem(adminSessionKey) || "null") as
      | { authenticated?: boolean; expiresAt?: number }
      | null;
  } catch {
    return null;
  }
}

export function hasValidAdminSession() {
  const session = readAdminSession();
  const isValid = Boolean(session?.authenticated && session.expiresAt && session.expiresAt > Date.now());

  if (!isValid && typeof window !== "undefined") {
    window.localStorage.removeItem(adminSessionKey);
  }

  return isValid;
}
