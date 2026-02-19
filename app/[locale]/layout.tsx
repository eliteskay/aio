import { locales, type Locale } from "@/i18n";
import { notFound } from "next/navigation";

export default async function RootLayout({
  children,
  params
}: {
  children: React.ReactNode;
    params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!locales.includes(locale as Locale)) {
    notFound();
  }

  return children;
}
