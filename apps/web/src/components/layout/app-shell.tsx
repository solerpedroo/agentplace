"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppSidebar, WorkspaceNav } from "@/components/layout/app-sidebar";
import { BrandLogo } from "@/components/brand/brand-logo";
import { DemoCoach } from "@/components/demo/demo-coach";
import { Button } from "@/components/ui/button";
import { usePulseStore } from "@/lib/store/pulse-store";

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const discovery = usePulseStore((s) => s.discovery);
  const demoMode = usePulseStore((s) => s.demoMode);
  const reset = usePulseStore((s) => s.reset);

  return (
    <div className="flex min-h-screen bg-atmosphere">
      <div className="sticky top-0 hidden h-screen md:block">
        <AppSidebar />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur-xl">
          <div className="flex h-14 items-center justify-between gap-3 px-4 md:px-6">
            <div className="md:hidden">
              <BrandLogo variant="full" href="/app" imgClassName="h-6 w-auto max-w-[132px]" />
            </div>
            <p className="hidden text-sm font-medium text-muted-foreground md:block">
              {demoMode ? "Demonstração · dados fictícios" : "Área de trabalho"}
            </p>
            <div className="flex items-center gap-2">
              <Button className="hidden sm:inline-flex" variant="ghost" size="sm" asChild>
                <Link href="/methodology">Metodologia</Link>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link href="/demo">Ver demo</Link>
              </Button>
              {discovery && (
                <details className="relative">
                  <summary className="cursor-pointer rounded-lg px-2 py-2 text-sm focus-visible:outline-2 focus-visible:outline-ring">
                    Sessão
                  </summary>
                  <div className="absolute right-0 mt-2 w-48 rounded-xl border bg-card p-2 shadow-lg">
                    <Button variant="ghost" size="sm" asChild className="w-full justify-start sm:hidden">
                      <Link href="/methodology">Metodologia</Link>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start text-destructive"
                      onClick={() => {
                        if (!window.confirm("Limpar os dados locais desta sessão?")) return;
                        reset();
                        router.push("/app");
                      }}
                    >
                      Limpar sessão
                    </Button>
                  </div>
                </details>
              )}
            </div>
          </div>
          <div className="border-t border-border/70 px-4 md:hidden">
            <WorkspaceNav mobile />
          </div>
        </header>
        <main className="flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
      <DemoCoach />
    </div>
  );
}
