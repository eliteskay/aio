"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Github,
  Mail,
  Terminal,
  Sparkles,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { motion } from "motion/react";

const Scene3D = dynamic(() => import("@/components/3d/scene-3d"), {
  ssr: false,
});

export default function Page() {
  const t = useTranslations("home");

  const currentYear = new Date().getFullYear();
  const age = currentYear - 2005;
  const experience = currentYear - 2024;

  const techStack = {
    frontend: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Jotai",
      "Zustand",
      "React Query",
      "Next Actions",
    ],
    backend: [
      "NestJS",
      "Node.js",
      "Express",
      "Fastify",
      "REST API",
      "GraphQL",
      "WebSockets",
      "tRPC",
    ],
    database: [
      "Prisma",
      "TypeORM",
      "MySQL",
      "PostgreSQL",
      "MongoDB",
      "Redis",
      "Drizzle ORM",
    ],
    tools: [
      "Docker",
      "Git",
      "i18n",
      "Webpack",
      "Vite",
      "ESLint",
      "Prettier",
      "Jest",
      "Vitest",
    ],
  };

  return (
    <>
      <Scene3D />
      <div className="mx-auto w-full max-w-6xl space-y-8">
        <motion.section 
          className="relative z-2 space-y-6"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <motion.div 
            className="space-y-2"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="flex items-center gap-3">
              <Terminal className="text-primary size-8" />
              <h1 className="text-5xl font-bold tracking-tight">eliteskay</h1>
            </div>
            <p className="text-muted-foreground text-2xl font-medium">
              {t("subtitle")}
            </p>
          </motion.div>

          <motion.div 
            className="space-y-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <p className="text-muted-foreground text-lg">
              {t("intro", { age, experience })}
            </p>
            <div className="text-muted-foreground flex items-center gap-2">
              <Sparkles className="size-4" />
              <span className="text-sm">{t("status")}</span>
            </div>
          </motion.div>

          <motion.div 
            className="flex flex-wrap gap-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Button
              nativeButton={false}
              render={(props) => (
                <a {...props} href="mailto:eliteskay.ru@gmail.com" />
              )}
            >
              <Mail className="mr-2 size-4" />
              {t("contact")}
            </Button>
            <Button
              nativeButton={false}
              variant="outline"
              render={(props) => (
                <a
                  {...props}
                  href="https://github.com/eliteskay"
                  target="_blank"
                  rel="noopener noreferrer"
                />
              )}
            >
              <Github className="mr-2 size-4" />
              GitHub
            </Button>
          </motion.div>
        </motion.section>

        <motion.section 
          className="space-y-4"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <div>
            <h2 className="text-2xl font-bold">{t("stack.title")}</h2>
            <p className="text-muted-foreground">{t("stack.description")}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.5 }}
            >
              <Card>
                <CardHeader className="relative z-2">
                  <CardTitle className="text-lg">{t("stack.frontend")}</CardTitle>
                </CardHeader>
                <CardContent className="relative z-2">
                  <div className="flex flex-wrap gap-2">
                    {techStack.frontend.map((tech, index) => (
                      <motion.div
                        key={tech}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3, delay: 0.5 + index * 0.05 }}
                      >
                        <Badge variant="secondary" className="px-3 py-1">
                          {tech}
                        </Badge>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.6 }}
            >
              <Card>
                <CardHeader className="relative z-2">
                  <CardTitle className="text-lg">{t("stack.backend")}</CardTitle>
                </CardHeader>
                <CardContent className="relative z-2">
                  <div className="flex flex-wrap gap-2">
                    {techStack.backend.map((tech, index) => (
                      <motion.div
                        key={tech}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3, delay: 0.6 + index * 0.05 }}
                      >
                        <Badge variant="secondary" className="px-3 py-1">
                          {tech}
                        </Badge>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.7 }}
            >
              <Card>
                <CardHeader className="relative z-2">
                  <CardTitle className="text-lg">{t("stack.database")}</CardTitle>
                </CardHeader>
                <CardContent className="relative z-2">
                  <div className="flex flex-wrap gap-2">
                    {techStack.database.map((tech, index) => (
                      <motion.div
                        key={tech}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3, delay: 0.7 + index * 0.05 }}
                      >
                        <Badge variant="secondary" className="px-3 py-1">
                          {tech}
                        </Badge>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.8 }}
            >
              <Card>
                <CardHeader className="relative z-2">
                  <CardTitle className="text-lg">{t("stack.tools")}</CardTitle>
                </CardHeader>
                <CardContent className="relative z-2">
                  <div className="flex flex-wrap gap-2">
                    {techStack.tools.map((tech, index) => (
                      <motion.div
                        key={tech}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3, delay: 0.8 + index * 0.05 }}
                      >
                        <Badge variant="secondary" className="px-3 py-1">
                          {tech}
                        </Badge>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </motion.section>
      </div>
    </>
  );
}
