import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

export type TerminalLevel = "INFO" | "WARN" | "ERROR";

export interface TerminalLine {
  level: TerminalLevel;
  text: string;
}

const levelClass: Record<TerminalLevel, string> = {
  INFO: "text-emerald-400/95",
  WARN: "text-amber-400/95",
  ERROR: "text-red-400/95",
};

interface TerminalLogFeedProps {
  lines: TerminalLine[];
  /** 已显示的条数（逐行打字机由父组件递增） */
  visibleCount: number;
  /** 是否在运行（显示光标） */
  streaming?: boolean;
}

export function TerminalLogFeed({
  lines,
  visibleCount,
  streaming = false,
}: TerminalLogFeedProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const slice = lines.slice(0, Math.min(visibleCount, lines.length));

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [visibleCount, slice.length]);

  return (
    <div
      className="flex min-h-[140px] flex-col rounded-md border border-white/5 bg-black/50 font-mono text-[11px] leading-tight tracking-wide shadow-inner"
      role="log"
      aria-live="polite"
      aria-relevant="additions"
    >
      <div className="flex shrink-0 items-center justify-between border-b border-white/5 bg-slate-950/80 px-2 py-1">
        <span className="text-[10px] uppercase tracking-wider text-slate-600">
          agent_stream.log
        </span>
        <span className="text-[10px] text-slate-600">SOC · tty1</span>
      </div>
      <div className="max-h-[200px] min-h-[100px] overflow-y-auto p-2 text-slate-500">
        <AnimatePresence initial={false}>
          {slice.map((line, i) => (
            <motion.div
              key={`log-line-${i}`}
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.12 }}
              className="flex gap-2 border-l border-transparent py-0.5 pl-1"
            >
              <span
                className={`shrink-0 select-none font-mono text-[10px] font-semibold tracking-wider ${levelClass[line.level]}`}
              >
                [{line.level}]
              </span>
              <span className="min-w-0 break-all text-slate-400">{line.text}</span>
            </motion.div>
          ))}
        </AnimatePresence>
        {streaming && (
          <span className="ml-1 inline-block h-3 w-1.5 animate-pulse bg-cyan-500/80 align-middle" />
        )}
        <div ref={bottomRef} className="h-px w-full shrink-0" />
      </div>
    </div>
  );
}
