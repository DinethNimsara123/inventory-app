"use server";

import { redirect } from "next/navigation";
import { clearSession, createSession } from "@/lib/auth";
import { verifyUserCredentials } from "@/lib/users";
import { validateLoginInput } from "@/lib/validation";

export interface LoginActionState {
  error?: string;
  fieldErrors?: {
    email?: string;
    password?: string;
  };
}

/**
 * Authenticates a user with email + password against bcrypt hashes in data/users.json,
 * issues a signed JWT in an HTTP-only cookie, and redirects to /dashboard (or ?from=).
 */
export async function loginAction(
  _prevState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  const validation = validateLoginInput(formData);
  if (!validation.success) {
    return {
      error: "Please check your email and password.",
      fieldErrors: validation.errors,
    };
  }

  const user = await verifyUserCredentials(
    validation.data.email,
    validation.data.password
  );

  if (!user) {
    return {
      error: "Invalid email or password. Please try again.",
    };
  }

  await createSession({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  });

  // Prevent open-redirect attacks by allowing only relative internal paths
  const rawFrom = String(formData.get("from") ?? "").trim();
  const safeRedirect =
    rawFrom.startsWith("/") && !rawFrom.startsWith("//")
      ? rawFrom
      : "/dashboard";

  redirect(safeRedirect);
}

/**
 * Clears the HTTP-only session cookie and redirects to /login.
 */
export async function logoutAction(): Promise<void> {
  await clearSession();
  redirect("/login");
}
