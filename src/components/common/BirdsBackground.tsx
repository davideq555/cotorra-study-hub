import { useEffect, useRef, useState } from "react";
import { useTheme } from "@/lib/theme/ThemeProvider";

/**
 * Fondo animado de aves (Vanta.js) con paleta inspirada en el logo de Cotorra.
 * Se carga solo en el cliente y se reinicia al cambiar de tema.
 */
export function BirdsBackground({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const effectRef = useRef<{ destroy: () => void } | null>(null);
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!mounted || !ref.current) return;
    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;

    (async () => {
      const THREE = await import("three");
      const mod: unknown = await import("vanta/dist/vanta.birds.min");
      type Factory = (o: object) => { destroy: () => void };
      const raw = mod as { default?: unknown };
      const inner = (raw.default ?? raw) as { default?: unknown };
      const BIRDS = (typeof inner === "function" ? inner : inner.default) as Factory;
      if (typeof BIRDS !== "function") return;
      if (cancelled || !ref.current) return;

      effectRef.current?.destroy();
      effectRef.current = BIRDS({
        el: ref.current,
        THREE,
        mouseControls: true,
        touchControls: true,
        gyroControls: false,
        minHeight: 200,
        minWidth: 200,
        scale: 1,
        scaleMobile: 1,
        backgroundAlpha: 0,
        backgroundColor: theme === "dark" ? 0x14201a : 0xfbfdfa,
        color1: 0x7ed957,
        color2: theme === "dark" ? 0x2f9e57 : 0xbdf08f,
        colorMode: "lerpGradient",
        birdSize: 1.1,
        wingSpan: 22,
        speedLimit: 4,
        separation: 40,
        alignment: 30,
        cohesion: 25,
        quantity: 3,
      });
    })();

    return () => {
      cancelled = true;
      effectRef.current?.destroy();
      effectRef.current = null;
    };
  }, [mounted, theme]);

  return <div ref={ref} aria-hidden className={className} />;
}
