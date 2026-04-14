import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

/**
 * Get server session — use in Server Components and API Routes.
 */
export async function getServerSession() {
  return await auth();
}

/**
 * Require authentication — redirects to /login if not authenticated.
 * Use at the top of protected Server Components.
 */
export async function requireAuth() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }
  return session;
}

/**
 * Require admin role — redirects to / if not admin.
 */
export async function requireAdmin() {
  const session = await requireAuth();
  const user = session.user as { role?: string };
  if (user.role !== "admin") {
    redirect("/");
  }
  return session;
}

