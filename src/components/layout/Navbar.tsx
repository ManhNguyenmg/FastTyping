"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  Keyboard, Users, GraduationCap, Trophy, User, Search, LogOut,
  LayoutDashboard, HelpCircle, Menu, X,
} from "lucide-react";
import { getLocaleFromPathname } from "@/lib/locale";

const navItems = [
  { icon: Keyboard, label: "Typing Test", path: "/typing-test" },
  { icon: Users, label: "Multiplayer", path: "/multiplayer" },
  { icon: GraduationCap, label: "Practice", path: "/learn/how-to-type-faster" },
];

const sidebarItems = [
  { icon: Keyboard, label: "Typing Test", path: "/typing-test" },
  { icon: Users, label: "Multiplayer", path: "/multiplayer" },
  { icon: GraduationCap, label: "Practice", path: "/learn/how-to-type-faster" },
  { icon: Trophy, label: "Leaderboard", path: "/leaderboard" },
  { icon: User, label: "Profile", path: "/profile" },
  { icon: HelpCircle, label: "About", path: "/about" },
];

export function Navbar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const locale = getLocaleFromPathname(pathname);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (path: string) => pathname.includes(path);

  return (
    <>
      {/* ─── Top Navbar ──────────────────────── */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-ocean-surface border-b border-black/5 shadow-sm flex justify-between items-center px-4 md:px-6 h-16 w-full font-sans antialiased">
        <div className="flex items-center gap-4 md:gap-8">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-full text-ocean-muted hover:bg-primary/10 hover:text-primary transition-all focus:outline-none flex flex-col justify-center items-center gap-1 w-10 h-10"
            aria-label="Toggle Sidebar"
          >
            <span className="w-5 h-0.5 bg-current rounded-full"></span>
            <span className="w-5 h-0.5 bg-current rounded-full"></span>
            <span className="w-5 h-0.5 bg-current rounded-full"></span>
          </button>
          <Link href={`/${locale}/typing-test`} className="text-xl md:text-2xl font-black text-primary tracking-tight">
            FastTyping
          </Link>
          <nav className="hidden lg:flex items-center gap-6 h-full">
            {navItems.map((item) => (
              <Link
                key={item.path}
                href={`/${locale}${item.path}`}
                className={`px-3 py-2 font-medium transition-colors ${
                  isActive(item.path) ? "text-primary" : "text-ocean-muted hover:text-primary"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2 md:gap-4">
          <div className="hidden lg:flex items-center bg-ocean-card rounded-full px-4 py-1.5 border border-black/5">
            <Search className="w-4 h-4 text-ocean-muted mr-2" />
            <input
              className="bg-transparent border-none focus:ring-0 text-sm w-48 outline-none text-ocean-text placeholder-ocean-muted"
              placeholder="Search..."
              type="text"
            />
          </div>
          {session?.user ? (
            <div className="flex items-center gap-2 md:gap-4">
              <Link href={`/${locale}/profile`} className="flex items-center gap-2 bg-ocean-card px-2 md:px-3 py-1.5 rounded-lg border border-black/5">
                <div className="w-6 h-6 bg-primary/10 text-primary rounded-md flex items-center justify-center text-xs font-bold uppercase">
                  {session.user.name?.[0] || "U"}
                </div>
                <span className="text-sm font-bold text-ocean-text hidden sm:block">
                  {(session.user as any).username || session.user.name || "User"}
                </span>
              </Link>
              <button
                onClick={() => signOut()}
                className="text-ocean-muted hover:text-ocean-red transition-colors p-2"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 md:gap-3">
              <Link href={`/${locale}/login`} className="text-ocean-muted font-bold text-sm hover:text-primary transition-colors px-2 md:px-4">
                Login
              </Link>
              <Link href={`/${locale}/register`} className="bg-primary text-white px-4 md:px-6 py-2 rounded-xl font-bold text-sm active:scale-95 duration-150 transition-all shadow-md shadow-primary/20">
                Register
              </Link>
            </div>
          )}
        </div>
      </header>

      {/* ─── Sidebar Overlay ─────────────────── */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-30" onClick={() => setSidebarOpen(false)} />
      )}

      {/* ─── Sidebar ─────────────────────────── */}
      <aside
        className={`fixed left-0 top-16 bottom-0 w-64 bg-ocean-surface border-r border-black/5 flex flex-col p-4 space-y-2 text-sm font-medium z-40 transition-transform duration-300 ease-in-out overflow-x-hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-4 px-2">
          <h2 className="text-lg font-bold text-ocean-text">Navigation</h2>
          <p className="text-xs text-ocean-muted">Improve your typing speed</p>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto overflow-x-hidden">
          {sidebarItems.map((item) => (
            <Link
              key={item.path}
              href={`/${locale}${item.path}`}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                isActive(item.path)
                  ? "bg-primary/10 text-primary"
                  : "text-ocean-muted hover:bg-ocean-card hover:text-ocean-text hover:translate-x-1"
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="pt-4 border-t border-black/5 space-y-1">
          <Link
            href={`/${locale}/learn/what-is-wpm`}
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 text-ocean-muted hover:bg-ocean-card hover:text-ocean-text hover:translate-x-1 transition-all rounded-lg"
          >
            <HelpCircle className="w-5 h-5" />
            <span>Help</span>
          </Link>
        </div>
      </aside>
    </>
  );
}
