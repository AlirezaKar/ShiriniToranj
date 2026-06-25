"use client";

import { cn } from "@/lib/utils/cn";
import {
  AnimatePresence,
  type MotionValue,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import Link from "next/link";
import { useRef, useState } from "react";

export type FloatingDockItem = {
  title: string;
  icon: React.ReactNode;
  href: string;
};

type Props = {
  items: FloatingDockItem[];
  className?: string;
};

export function FloatingDock({ items, className }: Props) {
  const mouseX = useMotionValue(Infinity);

  function updatePointer(clientX: number) {
    mouseX.set(clientX);
  }

  return (
    <motion.div
      dir="ltr"
      onMouseMove={(e) => updatePointer(e.pageX)}
      onMouseLeave={() => mouseX.set(Infinity)}
      onTouchMove={(e) => {
        if (e.touches[0]) updatePointer(e.touches[0].clientX);
      }}
      onTouchEnd={() => mouseX.set(Infinity)}
      className={cn(
        "mx-auto flex h-16 w-max max-w-full items-end gap-2 rounded-2xl border border-border bg-background/95 px-3 pb-3 shadow-lg backdrop-blur-md sm:gap-3 sm:px-4",
        className,
      )}
    >
      {items.map((item) => (
        <IconContainer key={item.href} mouseX={mouseX} {...item} />
      ))}
    </motion.div>
  );
}

function IconContainer({
  mouseX,
  title,
  icon,
  href,
}: FloatingDockItem & { mouseX: MotionValue<number> }) {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const widthTransform = useTransform(distance, [-150, 0, 150], [40, 80, 40]);
  const heightTransform = useTransform(distance, [-150, 0, 150], [40, 80, 40]);
  const widthTransformIcon = useTransform(distance, [-150, 0, 150], [20, 40, 20]);
  const heightTransformIcon = useTransform(distance, [-150, 0, 150], [20, 40, 20]);

  const width = useSpring(widthTransform, { mass: 0.1, stiffness: 150, damping: 12 });
  const height = useSpring(heightTransform, { mass: 0.1, stiffness: 150, damping: 12 });
  const widthIcon = useSpring(widthTransformIcon, { mass: 0.1, stiffness: 150, damping: 12 });
  const heightIcon = useSpring(heightTransformIcon, { mass: 0.1, stiffness: 150, damping: 12 });

  return (
    <Link href={href} className="shrink-0" aria-label={title}>
      <motion.div
        ref={ref}
        style={{ width, height }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onTouchStart={() => setHovered(true)}
        onTouchEnd={() => setHovered(false)}
        className="relative flex aspect-square items-center justify-center rounded-full bg-muted"
      >
        <AnimatePresence>
          {hovered ? (
            <motion.div
              initial={{ opacity: 0, y: 8, x: "-50%" }}
              animate={{ opacity: 1, y: 0, x: "-50%" }}
              exit={{ opacity: 0, y: 4, x: "-50%" }}
              className="pointer-events-none absolute -top-9 left-1/2 z-10 w-max max-w-[8rem] truncate rounded-md border border-border bg-background px-2 py-0.5 text-center text-[10px] font-medium text-foreground shadow-sm sm:max-w-none sm:text-xs"
            >
              {title}
            </motion.div>
          ) : null}
        </AnimatePresence>
        <motion.div
          style={{ width: widthIcon, height: heightIcon }}
          className="flex items-center justify-center text-foreground"
        >
          {icon}
        </motion.div>
      </motion.div>
    </Link>
  );
}
