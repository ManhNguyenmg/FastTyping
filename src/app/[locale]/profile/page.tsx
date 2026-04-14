import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { ProfileClient } from "./ProfileClient";

export const metadata: Metadata = {
  title: "My Profile",
};

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const session = await auth();
  if (!session?.user) redirect(`/${locale}/login`);

  const userId = session.user.id!;

  const user = await db.user.findUnique({
    where: { id: userId },
    include: { profile: true },
  });

  const recentTests = await db.testResult.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return (
    <ProfileClient
      user={{
        id: user!.id,
        username: user!.username || "",
        email: user!.email || "",
        image: user!.image || "",
        role: user!.role,
        createdAt: user!.createdAt.toISOString(),
      }}
      profile={user!.profile ? {
        avgWpm: user!.profile.avgWpm,
        bestWpm: user!.profile.bestWpm,
        avgAccuracy: user!.profile.avgAccuracy,
        totalTests: user!.profile.totalTests,
        rankPercentile: user!.profile.rankPercentile,
        isPublic: user!.profile.isPublic,
      } : null}
      recentTests={recentTests.map((t) => ({
        id: t.id,
        wpm: t.wpm,
        accuracy: t.accuracy,
        duration: t.duration,
        language: t.language,
        createdAt: t.createdAt.toISOString(),
      }))}
      locale={locale}
    />
  );
}
