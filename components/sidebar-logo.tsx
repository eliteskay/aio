"use client";

import { useState, useRef, useEffect } from "react";
import { motion, useAnimation } from "motion/react";
import { useSidebar } from "@/components/ui/sidebar";
import { useIsMobile } from "@/hooks/use-mobile";

export function SidebarLogo() {
  const isMobile = useIsMobile();
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed" && isMobile === false;
  const controls = useAnimation();
  const [clickCount, setClickCount] = useState<number>(0);
  const clickTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const audioRef = useRef<HTMLAudioElement | undefined>(undefined);

  useEffect(() => {
    audioRef.current = new Audio("/bonus.mp3");
    audioRef.current.volume = 0.1;
  }, []);

  const punchAnimations = [
    {
      x: [0, 12, -2, 0],
      rotate: [0, 4, -1, 0],
      scale: [1, 0.97, 1.01, 1],
    },
    {
      x: [0, -12, 2, 0],
      rotate: [0, -4, 1, 0],
      scale: [1, 0.97, 1.01, 1],
    },
    {
      y: [0, 8, -2, 0],
      scaleY: [1, 0.92, 1.03, 1],
      scaleX: [1, 1.05, 0.99, 1],
    },
    {
      y: [0, -10, 2, 0],
      scaleY: [1, 1.08, 0.97, 1],
      scaleX: [1, 0.95, 1.01, 1],
    },
    {
      x: [0, -15, 7, -3, 0],
      y: [0, -2, 1, -1, 0],
      rotate: [0, -7, 4, -1, 0],
      scale: [1, 0.94, 1.04, 0.99, 1],
    },
  ];

  const handleClick = async () => {
    const randomPunch =
      punchAnimations[Math.floor(Math.random() * punchAnimations.length)];

    const newCount = clickCount + 1;
    setClickCount(newCount);

    if (clickTimeoutRef.current) {
      clearTimeout(clickTimeoutRef.current);
    }

    if (newCount === 4) {
      audioRef.current?.play();
      await controls.start({
        scale: [1, 0.9, 1.4, 1.15, 1],

        filter: [
          "brightness(1)",
          "brightness(2)",
          "brightness(1.5)",
          "brightness(1)",
        ],
        transition: {
          duration: 0.8,
          times: [0, 0.2, 0.5, 0.8, 1],
          ease: "easeOut",
        },
      });

      setClickCount(0);
    } else {
      clickTimeoutRef.current = setTimeout(() => {
        setClickCount(0);
      }, 500);
    }

    await controls.start({
      ...randomPunch,
      transition: {
        duration: 0.5,
        ease: [0.34, 1.56, 0.64, 1],
      },
    });
  };

  return (
    <motion.div
      className="flex cursor-pointer items-baseline justify-center overflow-hidden px-2 py-4 transition-opacity select-none hover:opacity-80"
      onClick={handleClick}
      animate={controls}
    >
      <span
        className={`font-mono text-xl font-bold whitespace-nowrap transition-all duration-300 ease-in-out ${
          isCollapsed ? "-mr-1 w-0 opacity-0" : "mr-0 w-auto opacity-100"
        }`}
      >
        eliteskay
      </span>
      <span className="text-primary font-mono text-sm font-semibold whitespace-nowrap transition-all duration-300">
        .dev
      </span>
    </motion.div>
  );
}
