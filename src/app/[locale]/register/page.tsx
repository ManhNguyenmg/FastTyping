import type { Metadata } from "next";
import RegisterClient from "./RegisterClient";

export const metadata: Metadata = {
  title: "Register – Create Account",
  description:
    "Create a free FastTyping account to save your typing results, compete on the leaderboard, and play multiplayer.",
};

export default function RegisterPage() {
  return <RegisterClient />;
}
