import { useId } from "react";

/** 左侧视觉：深色底 + 电路线条 + 数据流光 + 节点网络（纯 CSS/SVG，无外部图） */
export function CinematicHeroBackground({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");

  return (
    <div
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${className ?? ""}`}
      aria-hidden
    >
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-[#070f1a] to-[#020617]" />
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(6, 182, 212, 0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(6, 182, 212, 0.06) 1px, transparent 1px)
          `,
          backgroundSize: "32px 32px",
        }}
      />
      <div className="absolute -left-20 top-1/4 h-72 w-72 rounded-full bg-cyan-500/[0.12] blur-[100px] animate-pulse-soft" />
      <div className="absolute -right-16 bottom-1/4 h-64 w-64 rounded-full bg-sky-500/[0.1] blur-[90px] animate-breathe" />

      {/* 中心数据流光带 */}
      <div className="absolute left-[-10%] top-[42%] h-24 w-[120%] -translate-y-1/2 skew-x-[-8deg]">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-400/25 to-transparent blur-xl animate-cinematic-wave" />
        <div className="absolute inset-y-0 left-1/4 right-1/4 bg-gradient-to-r from-transparent via-cyan-300/15 to-transparent blur-md" />
      </div>

      {/* 微粒 */}
      <div className="absolute inset-0">
        {[12, 28, 44, 61, 78, 22, 55, 88, 35, 67].map((top, i) => (
      <div
            key={i}
            className="absolute h-1 w-1 rounded-full bg-cyan-300/60 shadow-[0_0_8px_rgba(34,211,238,0.8)]"
            style={{
              left: `${(i * 17 + 11) % 92}%`,
              top: `${top}%`,
              opacity: 0.35 + (i % 4) * 0.15,
            }}
          />
        ))}
      </div>

      <svg
        className="absolute inset-0 h-full w-full text-cyan-400/50"
        preserveAspectRatio="none"
        viewBox="0 0 400 320"
      >
        <defs>
          <linearGradient id={`st-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
            <stop offset="45%" stopColor="currentColor" stopOpacity="0.85" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
          <filter id={`glow-${uid}`}>
            <feGaussianBlur stdDeviation="1.2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* 左下 PCB 走线 */}
        <g stroke="currentColor" strokeWidth="0.6" fill="none" opacity="0.7">
          <path d="M 8 288 L 52 288 L 52 252 L 88 252 L 88 220 L 120 220" />
          <path d="M 24 300 L 24 264 L 60 264 L 60 236 L 96 236" />
          <circle cx="120" cy="220" r="2.5" fill="currentColor" className="text-cyan-300" />
          <circle cx="96" cy="236" r="2" fill="currentColor" className="text-cyan-300" />
        </g>
        {/* 右下 PCB */}
        <g stroke="currentColor" strokeWidth="0.6" fill="none" opacity="0.65">
          <path d="M 392 292 L 348 292 L 348 258 L 312 258 L 312 228 L 276 228" />
          <path d="M 376 304 L 376 268 L 340 268 L 340 244 L 300 244" />
          <circle cx="276" cy="228" r="2.5" fill="currentColor" className="text-cyan-300" />
        </g>

        {/* 左侧节点网络 */}
        <g stroke="currentColor" strokeWidth="0.45" opacity="0.55">
          <line x1="42" y1="48" x2="78" y2="72" />
          <line x1="78" y1="72" x2="68" y2="108" />
          <line x1="78" y1="72" x2="108" y2="58" />
          <line x1="108" y1="58" x2="132" y2="88" />
          <circle cx="42" cy="48" r="2.5" fill="rgba(34,211,238,0.35)" stroke="currentColor" />
          <circle cx="78" cy="72" r="2" fill="rgba(34,211,238,0.4)" />
          <circle cx="68" cy="108" r="1.8" fill="rgba(34,211,238,0.35)" />
          <circle cx="108" cy="58" r="2" fill="rgba(34,211,238,0.4)" />
          <circle cx="132" cy="88" r="1.8" fill="rgba(34,211,238,0.3)" />
        </g>

        {/* 中部流动细线 */}
        <path
          d="M 0 155 Q 100 148 200 158 T 400 152"
          fill="none"
          stroke={`url(#st-${uid})`}
          strokeWidth="1.2"
          filter={`url(#glow-${uid})`}
          className="animate-cinematic-flow opacity-80"
        />
        <path
          d="M 0 168 Q 120 175 220 162 T 400 170"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="0.6"
        />
      </svg>

      {/* 二进制雨（极淡） */}
      <div className="absolute left-[8%] top-0 hidden h-full w-8 overflow-hidden font-mono text-[9px] leading-tight text-cyan-500/15 sm:block">
        {"01001101".split("").map((c, i) => (
          <span
            key={i}
            className="block animate-cinematic-fall"
            style={{ animationDelay: `${i * 0.35}s` }}
          >
            {c}
          </span>
        ))}
      </div>
      <div className="absolute left-[14%] top-0 hidden h-full w-6 overflow-hidden font-mono text-[9px] text-cyan-500/10 sm:block">
        {"10110010".split("").map((c, i) => (
          <span
            key={i}
            className="block animate-cinematic-fall"
            style={{ animationDelay: `${0.2 + i * 0.42}s` }}
          >
            {c}
          </span>
        ))}
      </div>
    </div>
  );
}
