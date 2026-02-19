"use client";

import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeSwitcher } from "@/components/toggle-theme";
import { LanguageSwitcher } from "@/components/language-switcher";

export function SidebarLayout({
  children,
  defaultOpen = true,
}: {
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar />
      <SidebarInset>
        <header className="ring-foreground/10 sticky top-2 z-10 ml-2 flex w-fit justify-center rounded-xl ring-1 backdrop-blur-xs md:fixed">
          <SidebarTrigger />
          <ThemeSwitcher />
          <LanguageSwitcher />
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
