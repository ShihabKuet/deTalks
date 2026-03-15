// app/(public)/layout.tsx
import { Header } from "@/components/layouts/Header";
import { Footer } from "@/components/layouts/Footer";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-zinc-950">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
