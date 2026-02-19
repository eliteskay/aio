"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Home, ArrowLeft } from "lucide-react";

const wordKeys = [
  "space",
  "memories",
  "dreams",
  "time",
  "thoughts",
  "void",
  "silence",
  "echoes",
] as const;

export default function NotFound() {
  const t = useTranslations("notFound");
  const [wordKey, setWordKey] = useState<typeof wordKeys[number]>("space");

  useEffect(() => {
    setWordKey(wordKeys[Math.floor(Math.random() * wordKeys.length)]);
  }, []);

  return (
    <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center gap-8">
      <div className="text-center">
        <p className="mt-4 text-2xl text-muted-foreground">
          {t("lostIn", { word: t(`words.${wordKey}`) })}
        </p>
      </div>

      <div className="flex gap-3">
        <Button variant="outline" onClick={() => window.history.back()}>
          <ArrowLeft className="mr-2 size-4" />
          {t("back")}
        </Button>
        <Button
          nativeButton={false}
          render={(props) => <Link {...props} href="/" />}
        >
          <Home className="mr-2 size-4" />
          {t("home")}
        </Button>
      </div>
    </div>
  );
}
