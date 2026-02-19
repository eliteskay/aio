"use client"

import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { ThemeSwitcher } from "@/components/toggle-theme"
import { LanguageSwitcher } from "@/components/language-switcher"

export function SidebarLayout({ 
  children, 
  defaultOpen = true 
}: { 
  children: React.ReactNode
  defaultOpen?: boolean
}) {
  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar />
      <SidebarInset>
        <header className="sticky top-2 w-fit md:fixed ml-2 mt-2 backdrop-blur-xs ring-1 ring-foreground/10 rounded-xl flex justify-center z-10">
          <SidebarTrigger />
          <ThemeSwitcher />
          <LanguageSwitcher />
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  )
}
