import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Careers & AI Recruitment Portal",
  description: "Find your next career opportunity and apply with AI-driven candidate matching.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100 min-h-screen flex flex-col antialiased">
        <Navbar />
        <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8">
          {children}
        </main>
        <footer className="border-t border-slate-800/80 py-6 text-center text-sm text-slate-500 glass-panel mt-auto">
          <p>© {new Date().getFullYear()} TalentAI Recruitment Portal. Powered by Next.js & FastAPI.</p>
        </footer>
      </body>
    </html>
  );
}
