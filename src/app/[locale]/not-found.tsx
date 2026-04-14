import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center space-y-4">
        <p className="text-7xl font-black" style={{ color: "var(--color-primary)" }}>404</p>
        <h1 className="text-2xl font-black tracking-tight">Page Not Found</h1>
        <p className="text-sm text-slate-400 max-w-sm mx-auto">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          href="/"
          className="ocean-btn-primary inline-block px-6 py-2.5 text-sm"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
