"use client";

import { User, Mail, Code2, Github, Download, Music } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useTranslations } from "next-intl";
import { SidebarLogo } from "@/components/sidebar-logo";
import { usePathname } from "next/navigation";

export function AppSidebar() {
  const t = useTranslations("nav");
  const pathname = usePathname();

  const aboutItems = [{ title: t("aboutMe"), url: `/`, icon: User }];

  const toolsItems = [
    {
      title: t("videoDownloader"),
      url: `/tools/youtube-downloader`,
      icon: Download,
    },
    {
      title: t("musicDownloader"),
      url: `/tools/music-downloader`,
      icon: Music,
    },
    { title: t("tempMail"), url: `/tools/temp-mail`, icon: Mail },
    {
      title: t("stackblitzGenerator"),
      url: `/tools/stackblitz-generator`,
      icon: Code2,
    },
  ];

  const socialLinks = [
    { title: t("github"), url: "https://github.com/eliteskay/aio", icon: Github },
  ];

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-sidebar-border border-b">
        <SidebarLogo />
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {aboutItems.map((item) => {
                const isActive =
                  pathname === item.url || pathname === "";
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      className="transition-all duration-300"
                      isActive={isActive}
                      data-active={isActive ? "true" : undefined}
                      render={(props) => <a {...props} href={item.url} />}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>{t("tools")}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-2">
              {toolsItems.map((item) => {
                const isActive = pathname === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      className="transition-all duration-300"
                      isActive={isActive}
                      data-active={isActive ? "true" : undefined}
                      render={(props) => <a {...props} href={item.url} />}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-sidebar-border border-t">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {socialLinks.map((link) => (
                <SidebarMenuItem key={link.title}>
                  <SidebarMenuButton
                    className="transition-all duration-300"
                    isActive={pathname === link.url}
                    render={(props) => (
                      <a
                        {...props}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      />
                    )}
                  >
                    <link.icon />
                    <span>{link.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarFooter>
    </Sidebar>
  );
}
