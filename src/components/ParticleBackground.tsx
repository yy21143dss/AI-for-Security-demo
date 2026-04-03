import { useEffect, useRef } from "react";

type Layer = "bg" | "fg";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  layer: Layer;
  /** 前景粒子固定品牌色光晕，避免每帧随机闪烁 */
  brandGlow?: boolean;
};

/** 滚动视差（整体平移绘制层） */
const PARALLAX_FACTOR = 0.04;

/** 全局上浮：约 1px / 秒 @60fps */
const DRIFT_UP_PER_FRAME = 1 / 60;

/** 鼠标影响半径 */
const MOUSE_RADIUS = 100;
const MOUSE_FORCE = 0.22;

export function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scrollYRef = useRef(0);
  const mouseRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  useEffect(() => {
    const onScroll = () => {
      scrollYRef.current = window.scrollY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let particles: Particle[] = [];
    let raf = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      };
    };

    const onPointerLeave = () => {
      mouseRef.current.active = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    canvas.addEventListener("pointerleave", onPointerLeave);

    const init = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const area = w * h;
      const mobile = w < 768;
      const base = mobile
        ? Math.min(45, Math.floor(area / 18000))
        : Math.min(90, Math.floor(area / 12000));
      const total = Math.max(12, Math.floor(base * 0.5));
      const fgCount = Math.max(4, Math.floor(total * 0.38));
      const bgCount = total - fgCount;

      const make = (layer: Layer): Particle => {
        if (layer === "bg") {
          return {
            x: Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.5) * 0.2,
            vy: (Math.random() - 0.5) * 0.2,
            layer: "bg",
          };
        }
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 1.0,
          vy: (Math.random() - 0.5) * 1.0,
          layer: "fg",
          brandGlow: Math.random() < 0.38,
        };
      };

      particles = [
        ...Array.from({ length: bgCount }, () => make("bg")),
        ...Array.from({ length: fgCount }, () => make("fg")),
      ];
    };

    function isMobileWidth(width: number) {
      return width < 768;
    }

    const tick = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const py = scrollYRef.current * PARALLAX_FACTOR;
      const mouse = mouseRef.current;

      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.translate(0, py);

      for (const p of particles) {
        const speedMul = p.layer === "fg" ? 0.5 : 0.1;
        p.x += p.vx * speedMul;
        p.y += p.vy * speedMul;
        p.y -= DRIFT_UP_PER_FRAME;
        if (p.y < -4) p.y = h + 4;
        if (p.y > h + 4) p.y = -4;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        p.x = Math.max(0, Math.min(w, p.x));

        if (mouse.active) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const d = Math.hypot(dx, dy);
          if (d < MOUSE_RADIUS && d > 1) {
            const t = (1 - d / MOUSE_RADIUS) * MOUSE_FORCE;
            p.x += (dx / d) * t;
            p.y += (dy / d) * t;
          }
        }
      }

      const linkDistBg = isMobileWidth(w) ? 68 : 82;
      const linkDistFg = isMobileWidth(w) ? 84 : 100;
      const maxLineAlpha = 0.14;

      const drawLinks = (layer: Layer, dist: number) => {
        const list = particles.filter((p) => p.layer === layer);
        for (let i = 0; i < list.length; i++) {
          for (let j = i + 1; j < list.length; j++) {
            const a = list[i];
            const b = list[j];
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            const d = Math.hypot(dx, dy);
            if (d < dist) {
              const alpha = (1 - d / dist) * maxLineAlpha;
              ctx.strokeStyle = `rgba(34, 211, 238, ${alpha})`;
              ctx.lineWidth = 0.5;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
      };

      drawLinks("bg", linkDistBg);
      drawLinks("fg", linkDistFg);

      for (const p of particles) {
        if (p.layer === "bg") {
          ctx.shadowBlur = 0;
          ctx.fillStyle = "rgba(165, 243, 252, 0.14)";
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1, 0, Math.PI * 2);
          ctx.fill();
        } else {
          if (p.brandGlow) {
            ctx.shadowColor = "rgba(34, 211, 238, 0.5)";
            ctx.shadowBlur = 5;
          } else {
            ctx.shadowBlur = 0;
          }
          ctx.fillStyle = "rgba(186, 250, 255, 0.36)";
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      ctx.restore();

      raf = requestAnimationFrame(tick);
    };

    init();
    tick();

    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      init();
      tick();
    });
    ro.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full"
      aria-hidden
    />
  );
}
