import { Providers } from "@/components/Providers";
import { Navbar } from "@/components/layout/Navbar";

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  return (
    <Providers>
      {/* Set <html lang> to match current locale for SEO + accessibility */}
      <script
        dangerouslySetInnerHTML={{
          __html: `document.documentElement.lang="${locale}";`,
        }}
      />
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main style={{ paddingTop: "5rem" }} className="flex-1 pb-8 px-4 md:px-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
        <footer className="py-6 text-center text-xs text-slate-400 border-t border-black/5">
          © {new Date().getFullYear()} FastTyping. All rights reserved.
        </footer>
      </div>
    </Providers>
  );
}

