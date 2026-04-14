import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { resultsLimiter } from "@/lib/rate-limit";

// POST /api/results — Save a typing test result
export async function POST(request: Request) {
  try {
    // Rate limiting (defense-in-depth alongside Cloudflare)
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";
    const { allowed } = resultsLimiter.check(ip);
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

    const {
      wpm,
      rawWpm,
      accuracy,
      errors,
      correctKeystrokes,
      wrongKeystrokes,
      duration,
      language,
    } = body;

    if (typeof wpm !== "number" || typeof accuracy !== "number") {
      return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    }

    // Anti-cheat: reject absurd values
    if (wpm > 300 || wpm < 0 || accuracy > 100 || accuracy < 0) {
      return NextResponse.json({ error: "Invalid values" }, { status: 400 });
    }

    const result = await db.testResult.create({
      data: {
        userId: session.user.id,
        wpm,
        rawWpm: (rawWpm as number) || 0,
        accuracy,
        errors: (errors as number) || 0,
        correctKeystrokes: (correctKeystrokes as number) || 0,
        wrongKeystrokes: (wrongKeystrokes as number) || 0,
        duration: (duration as number) || 60,
        language: (language as string) || "English",
      },
    });

    // Update profile stats
    const allResults = await db.testResult.findMany({
      where: { userId: session.user.id },
      select: { wpm: true, accuracy: true },
    });

    const avgWpm =
      allResults.reduce(
        (s: number, r: { wpm: number; accuracy: number }) => s + r.wpm,
        0
      ) / allResults.length;
    const bestWpm = Math.max(
      ...allResults.map((r: { wpm: number }) => r.wpm)
    );
    const avgAccuracy =
      allResults.reduce(
        (s: number, r: { wpm: number; accuracy: number }) => s + r.accuracy,
        0
      ) / allResults.length;

    // Calculate percentile rank
    const totalUsers = await db.profile.count();
    const usersBelow = await db.profile.count({
      where: { bestWpm: { lt: bestWpm } },
    });
    const rankPercentile =
      totalUsers > 0 ? Math.round((usersBelow / totalUsers) * 100) : 0;

    await db.profile.upsert({
      where: { userId: session.user.id },
      create: {
        userId: session.user.id,
        avgWpm,
        bestWpm,
        avgAccuracy,
        totalTests: 1,
        rankPercentile,
      },
      update: {
        avgWpm,
        bestWpm,
        avgAccuracy,
        totalTests: allResults.length,
        rankPercentile,
      },
    });

    return NextResponse.json({ id: result.id }, { status: 201 });
  } catch (error) {
    console.error("[API /api/results] Unhandled error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
