import { useEffect, useRef } from "react";

// Slow particle net behind the home page: a fixed canvas of drifting
// dots with short connecting lines. The "Soft" preset John picked:
// dots radius 2 to 3 at fill alpha 0.6, lines up to alpha 0.25 fading
// to 0 at a link distance of 100px. In dark mode the brand blues with
// a little orange; in light mode a deeper blue (2, 132, 199) for dots
// and lines so the net stays visible on white. Pure canvas, no
// libraries and no CDN scripts. It pauses when the tab is hidden, when
// it is off-screen, and when the visitor prefers reduced motion (then
// only the static gradient behind it shows). Dot count stays low on
// small screens and the pixel ratio is capped, so it stays cheap on
// phones.

const LINK_DISTANCE = 100;
const BLUE = "14, 165, 233";
const DEEP_BLUE = "2, 132, 199";
const ORANGE = "249, 115, 22";

type Dot = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  orange: boolean;
};

export function HomeParticleNet() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvasEl = canvasRef.current;
    if (!canvasEl || typeof window === "undefined") return;
    const context = canvasEl.getContext("2d");
    if (!context) return;
    // Narrowed copies: the ref and context are captured by closures
    // below, where TypeScript can no longer narrow them.
    const canvas: HTMLCanvasElement = canvasEl;
    const ctx: CanvasRenderingContext2D = context;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let dots: Dot[] = [];
    let raf = 0;
    let running = false;
    let width = 0;
    let height = 0;
    let resizeTimer = 0;

    function sizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function seed() {
      sizeCanvas();
      const area = width * height;
      const count = width < 640
        ? Math.min(28, Math.max(18, Math.round(area / 30000)))
        : Math.min(56, Math.max(24, Math.round(area / 26000)));
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: 2 + Math.random() * 1,
        orange: Math.random() < 0.25,
      }));
    }

    function draw() {
      // The theme lives on <html> (.dark / .light) and can change while
      // the net is running, so the colours are read every frame.
      const dark = document.documentElement.classList.contains("dark");
      const lineColor = dark ? BLUE : DEEP_BLUE;
      ctx.clearRect(0, 0, width, height);
      for (const dot of dots) {
        dot.x += dot.vx;
        dot.y += dot.vy;
        if (dot.x < 0) dot.x = width;
        else if (dot.x > width) dot.x = 0;
        if (dot.y < 0) dot.y = height;
        else if (dot.y > height) dot.y = 0;
      }
      for (let i = 0; i < dots.length; i++) {
        for (let j = i + 1; j < dots.length; j++) {
          const dx = dots[i].x - dots[j].x;
          const dy = dots[i].y - dots[j].y;
          const distanceSquared = dx * dx + dy * dy;
          if (distanceSquared >= LINK_DISTANCE * LINK_DISTANCE) continue;
          const alpha = (1 - Math.sqrt(distanceSquared) / LINK_DISTANCE) * 0.25;
          ctx.strokeStyle = `rgba(${lineColor}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(dots[i].x, dots[i].y);
          ctx.lineTo(dots[j].x, dots[j].y);
          ctx.stroke();
        }
      }
      for (const dot of dots) {
        // Orange dots only in dark mode; light mode is all deep blue.
        const dotColor = dot.orange && dark ? ORANGE : dark ? BLUE : DEEP_BLUE;
        ctx.fillStyle = `rgba(${dotColor}, 0.6)`;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function tick() {
      if (!running) return;
      draw();
      raf = requestAnimationFrame(tick);
    }

    function start() {
      if (running || reduceMotion.matches || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(tick);
    }

    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }

    function onVisibilityChange() {
      if (document.hidden) stop();
      else start();
    }

    function onReduceMotionChange() {
      if (reduceMotion.matches) {
        stop();
        ctx.clearRect(0, 0, width, height);
      } else {
        start();
      }
    }

    function onResize() {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        sizeCanvas();
        for (const dot of dots) {
          dot.x = Math.min(dot.x, width);
          dot.y = Math.min(dot.y, height);
        }
      }, 150);
    }

    seed();
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) start();
      else stop();
    });
    observer.observe(canvas);
    document.addEventListener("visibilitychange", onVisibilityChange);
    reduceMotion.addEventListener("change", onReduceMotionChange);
    window.addEventListener("resize", onResize);
    start();

    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reduceMotion.removeEventListener("change", onReduceMotionChange);
      window.removeEventListener("resize", onResize);
      window.clearTimeout(resizeTimer);
    };
  }, []);

  return (
    <>
      <div className="home-particle-fallback" aria-hidden="true" />
      <canvas ref={canvasRef} className="home-particle-net" aria-hidden="true" />
    </>
  );
}
