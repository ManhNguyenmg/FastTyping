import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { profileLimiter } from "@/lib/rate-limit";

// PATCH /api/profile — Update username and public visibility
export async function PATCH(request: Request) {
  try {
    // Rate limiting
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";
    const { allowed } = profileLimiter.check(ip);
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please slow down." },
        { status: 429 }
      );
    }

    // Auth check
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Parse body safely
    let body: Record<string, unknown>;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON body" },
        { status: 400 }
      );
    }

    const { username, isPublic } = body;

    // Validate username
    if (username !== undefined) {
      if (
        typeof username !== "string" ||
        username.length < 3 ||
        username.length > 20
      ) {
        return NextResponse.json(
          { error: "Username must be 3-20 characters" },
          { status: 400 }
        );
      }
      if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        return NextResponse.json(
          {
            error:
              "Username can only contain letters, numbers, and underscores",
          },
          { status: 400 }
        );
      }

      // Check uniqueness
      const existing = await db.user.findUnique({ where: { username } });
      if (existing && existing.id !== session.user.id) {
        return NextResponse.json(
          { error: "Username already taken" },
          { status: 409 }
        );
      }

      await db.user.update({
        where: { id: session.user.id },
        data: { username },
      });
    }

    if (isPublic !== undefined) {
      await db.profile.update({
        where: { userId: session.user.id },
        data: { isPublic: Boolean(isPublic) },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[API /api/profile] Unhandled error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
