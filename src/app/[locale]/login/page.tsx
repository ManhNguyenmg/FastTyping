import type { Metadata } from "next";
import LoginClient from "./LoginClient";

export const metadata: Metadata = {
  title: "Login – Sign In to FastTyping",
  description:
    "Sign in to FastTyping to track your typing speed, save test results, and compete on the global leaderboard.",
};

export default function LoginPage() {
  return <LoginClient />;
}
