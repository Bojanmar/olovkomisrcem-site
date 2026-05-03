import type { ReadonlyRequestCookies } from "next/dist/server/web/spec-extension/adapters/request-cookies";

export const ADMIN_SESSION_COOKIE = "olovkom_admin_session";

function getFallbackSecret() {
  return process.env.ADMIN_PANEL_SECRET || process.env.ADMIN_PANEL_PASSWORD || "";
}

export function getAdminUsername() {
  return process.env.ADMIN_PANEL_USERNAME || "admin";
}

export function getAdminPassword() {
  return process.env.ADMIN_PANEL_PASSWORD || process.env.ADMIN_PANEL_SECRET || "";
}

export function getAdminSessionValue() {
  return getFallbackSecret();
}

export function isAdminCredentialsValid(username: string, password: string) {
  return (
    Boolean(getAdminPassword()) &&
    username === getAdminUsername() &&
    password === getAdminPassword()
  );
}

export function isAdminSecretKeyValid(key?: string) {
  return Boolean(getFallbackSecret()) && key === getFallbackSecret();
}

export function hasAdminSessionCookie(cookieStore: ReadonlyRequestCookies) {
  return cookieStore.get(ADMIN_SESSION_COOKIE)?.value === getAdminSessionValue();
}

export function buildAdminSessionCookie() {
  return {
    name: ADMIN_SESSION_COOKIE,
    value: getAdminSessionValue(),
    options: {
      httpOnly: true,
      sameSite: "lax" as const,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    },
  };
}
