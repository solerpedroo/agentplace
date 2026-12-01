"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { AppSidebar, WorkspaceNav } from "@/components/layout/app-sidebar";
import { BrandLogo } from "@/components/brand/brand-logo";
import { Button } from "@/components/ui/button";
import { usePulseStore } from "@/lib/store/pulse-store";

const SIDEBAR_PREFERENCE = "agentplace-sidebar-collapsed";
const SIDEBAR_EVENT = "agentplace-sidebar-change";
let localFallback: boolean | null = null;

function readSidebarPreference() {
  if (localFallback !== null) return localFallback;
  try {
    return window.localStorage.getItem(SIDEBAR_PREFERENCE) === "true";
  } catch {
    return false;
  }
}

function subscribeSidebarPreference(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key === SIDEBAR_PREFERENCE) {
      localFallback = null;
      onChange();
    }
  }

  window.addEventListener("storage", onStorage);
  window.addEventListener(SIDEBAR_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(SIDEBAR_EVENT, onChange);
  };
}

function toggleSidebar() {
  const next = !readSidebarPreference();
  try {
    window.localStorage.setItem(SIDEBAR_PREFERENCE, String(next));
    localFallback = null;
  } catch {
    localFallback = next;
  }
  window.dispatchEvent(new Event(SIDEBAR_EVENT));
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const discovery = usePulseStore((s) => s.discovery);
  const reset = usePulseStore((s) => s.reset);
  const storageIssue = usePulseStore((s) => s.storageIssue);
  const collapsed = useSyncExternalStore(subscribeSidebarPreference, readSidebarPreference, () => false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const SidebarIcon = collapsed ? PanelLeftOpen : PanelLeftClose;
  const sidebarAction = collapsed ? "Expandir navegação lateral" : "Recolher navegação lateral";

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 48rem)");
    const closeOnDesktop = () => {
      if (desktop.matches) setMobileOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <div className="flex min-h-screen bg-atmosphere">
      <a
        href="#workspace-main"
        className="sr-only z-50 rounded-lg bg-card px-4 py-2 text-brand focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:outline-2 focus:outline-ring"
      >
        Ir para o conteúdo
      </a>
      <div className="sticky top-0 hidden h-dvh shrink-0 md:block">
        <AppSidebar collapsed={collapsed} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur-xl">
          <div className="flex min-h-16 items-center justify-between gap-2 px-3 sm:px-4 md:px-6">
            <div className="flex min-w-0 items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-controls="workspace-sidebar"
                aria-expanded={!collapsed}
                aria-label={sidebarAction}
                title={sidebarAction}
                onClick={toggleSidebar}
                className="hidden md:inline-flex"
              >
                <SidebarIcon className="size-[18px]" aria-hidden="true" />
              </Button>
              <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
                <Dialog.Trigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Abrir menu de navegação"
                    className="size-11 shrink-0 md:hidden"
                  >
                    <Menu className="size-5" aria-hidden="true" />
                  </Button>
                </Dialog.Trigger>
                <Dialog.Portal>
                  <Dialog.Overlay className="fixed inset-0 z-40 bg-foreground/35" />
                  <Dialog.Content className="fixed inset-y-0 left-0 z-50 flex w-[min(20rem,90vw)] flex-col border-r border-sidebar-border bg-sidebar shadow-xl md:hidden">
                    <div className="flex min-h-16 shrink-0 items-center justify-between border-b border-sidebar-border px-4">
                      <Dialog.Title className="font-display text-base">Área de trabalho</Dialog.Title>
                      <Dialog.Description className="sr-only">
                        Acesse o catálogo, o diagnóstico e os resultados do Pulse.
                      </Dialog.Description>
                      <Dialog.Close asChild>
                        <Button type="button" variant="ghost" size="icon" aria-label="Fechar menu de navegação" className="size-11">
                          <X className="size-5" aria-hidden="true" />
                        </Button>
                      </Dialog.Close>
                    </div>
                    <WorkspaceNav includeMethodology onNavigate={() => setMobileOpen(false)} />
                  </Dialog.Content>
                </Dialog.Portal>
              </Dialog.Root>
              <BrandLogo variant="full" href="/app" className="min-w-0 md:hidden" imgClassName="h-6 w-auto max-w-full" />
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Button className="hidden md:inline-flex" variant="ghost" size="sm" asChild>
                <Link href="/methodology">Metodologia</Link>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link href="/demo">Ver demo</Link>
              </Button>
              {discovery && (
                <details className="relative">
                  <summary className="cursor-pointer rounded-lg px-1.5 py-2 text-sm focus-visible:outline-2 focus-visible:outline-ring sm:px-2">
                    Sessão
                  </summary>
                  <div className="absolute right-0 mt-2 w-48 rounded-xl border bg-card p-2 shadow-lg">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start text-destructive"
                      onClick={() => {
                        if (!window.confirm("Encerrar o ciclo ativo neste navegador?")) return;
                        if (reset()) router.push("/app");
                      }}
                    >
                      Encerrar ciclo
                    </Button>
                  </div>
                </details>
              )}
            </div>
          </div>
        </header>
        <main id="workspace-main" tabIndex={-1} className="flex-1 px-4 py-6 md:px-8 md:py-8">
          {storageIssue && (
            <p role="alert" className="mx-auto mb-5 max-w-4xl rounded-xl border border-destructive/50 bg-card p-4 text-sm">
              {storageIssue}
            </p>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
