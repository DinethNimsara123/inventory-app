import { cookies } from "next/headers";
import { jwtVerify, SignJWT } from "jose";
import type { UserRole } from "@/lib/users";

export const SESSION_COOKIE_NAME = "inventory_session";

export interface SessionUser {
  sub: string;
  name: string;
  email: string;
  role: UserRole;
}

/**
 * Reads JWT_SECRET from environment variables and encodes it for jose.
 * Throws a clear error if JWT_SECRET is missing so secrets are never hard-coded.
 */
function getJwtSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim().length === 0) {
    throw new Error(
      "Missing required environment variable: JWT_SECRET. Set it in .env.local or your deployment environment."
    );
  }
  return new TextEncoder().encode(secret);
}

/**
 * Signs a JWT containing user claims (sub, name, email, role) and stores it
 * in an HTTP-only, SameSite=Lax cookie.
 */
export async function createSession(user: {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}): Promise<string> {
  const expiresIn = process.env.JWT_EXPIRES_IN || "1d";

  const token = await new SignJWT({
    name: user.name,
    email: user.email,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(getJwtSecretKey());

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24, // 1 day in seconds
  });

  return token;
}

/**
 * Removes the session cookie on logout.
 */
export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

/**
 * Verifies a JWT string using jose (Edge-runtime compatible — no fs or bcrypt).
 * Returns the decoded SessionUser payload or null if invalid/expired.
 */
export async function verifyToken(token: string): Promise<SessionUser | null> {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey(), {
      algorithms: ["HS256"],
    });

    if (
      typeof payload.sub !== "string" ||
      typeof payload.name !== "string" ||
      typeof payload.email !== "string" ||
      (payload.role !== "admin" && payload.role !== "user")
    ) {
      return null;
    }

    return {
      sub: payload.sub,
      name: payload.name,
      email: payload.email,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

/**
 * Reads and verifies the current session from the HTTP-only cookie.
 * Returns null if no valid session exists.
 */
export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}

/**
 * Role check helper: returns true if the user holds the given role.
 */
export function hasRole(user: SessionUser | null, role: UserRole): boolean {
  return user !== null && user.role === role;
}

/**
 * Role check helper: returns true if the user is an administrator.
 */
export function isAdmin(user: SessionUser | null): boolean {
  return hasRole(user, "admin");
}

/**
 * Server-side guard for authenticated actions/routes.
 * Throws if there is no verified session cookie.
 */
export async function requireUser(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) {
    throw new Error("Authentication required. Please sign in.");
  }
  return session;
}

/**
 * Server-side guard for admin-only mutations (e.g., deleteItem).
 * Reads the verified JWT role from the cookie and rejects non-admin users.
 */
export async function requireAdmin(
  errorMessage = "Only admins can delete items"
): Promise<SessionUser> {
  const session = await requireUser();
  if (!isAdmin(session)) {
    throw new Error(errorMessage);
  }
  return session;
}
