import { useEffect, useState, useRef } from "react";

interface Vector2 {
  x: number;
  y: number;
  set: (x: number, y: number) => void;
}

export function useMouseTracking() {
  const [cursorPosition, setCursorPosition] = useState<Vector2>({ x: 0, y: 0, set: () => {} });
  const targetRotation = useRef<Vector2>({ x: 0, y: 0, set: (x: number, y: number) => { targetRotation.current.x = x; targetRotation.current.y = y; } });

  useEffect(() => {
    const onMouseMove = (event: MouseEvent) => {
      const sceneLeft = window.innerWidth / 2;
      const sceneWidth = window.innerWidth / 2;
      let x = ((event.clientX - sceneLeft) / sceneWidth) * 2 - 1;
      const limit = 0.75;
      x = Math.min(Math.max(x, -limit), limit);
      x = x - 0.7;

      let y = -((event.clientY / window.innerHeight) * 2 - 1);
      y = y + 0.5;
      y = Math.min(Math.max(y, -0.1), 0.7);

      setCursorPosition({ x, y, set: () => {} });
      targetRotation.current.x = x;
      targetRotation.current.y = y;
    };

    window.addEventListener("mousemove", onMouseMove);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
    };
  }, []);

  return { cursorPosition, targetRotation };
}
