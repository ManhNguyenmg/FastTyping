import type { Metadata } from "next";
import { TypingTestClient } from "../TypingTestClient";

const DURATION_MAP: Record<string, { seconds: number; label: string }> = {
  "1-minute": { seconds: 60, label: "1 Minute" },
  "3-minute": { seconds: 180, label: "3 Minutes" },
  "5-minute": { seconds: 300, label: "5 Minutes" },
  "30-seconds": { seconds: 30, label: "30 Seconds" },
  "10-seconds": { seconds: 10, label: "10 Seconds" },
};

export async function generateStaticParams() {
  return Object.keys(DURATION_MAP).map((duration) => ({ duration }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ duration: string; locale: string }>;
}): Promise<Metadata> {
  const { duration } = await params;
  const info = DURATION_MAP[duration];
  if (!info) return { title: "Typing Test" };

  return {
    title: `${info.label} Typing Test – Free Speed Test`,
    description: `Take a free ${info.label.toLowerCase()} typing test. Measure your WPM and accuracy with FastTyping.`,
    alternates: {
      languages: {
        en: `/en/typing-test/${duration}`,
        vi: `/vi/typing-test/${duration}`,
      },
    },
  };
}

export default async function DurationTestPage({
  params,
}: {
  params: Promise<{ duration: string; locale: string }>;
}) {
  const { duration } = await params;
  const info = DURATION_MAP[duration] || { seconds: 60, label: "1 Minute" };

  return <TypingTestClient defaultDuration={info.seconds} />;
}
