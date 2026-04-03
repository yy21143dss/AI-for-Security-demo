import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Circle, Loader2, Pause, Play, Trash2 } from "lucide-react";
import {
  TerminalLogFeed,
  type TerminalLine,
} from "./TerminalLogFeed";
import { useState } from "react";

export type StepState = "pending" | "active" | "done";

function RunningDots() {
  return (
    <span className="ml-1 inline-flex items-center gap-0.5 align-middle">
      <span className="h-1 w-1 animate-pulse rounded-full bg-cyan-400/90 [animation-delay:0ms]" />
      <span className="h-1 w-1 animate-pulse rounded-full bg-cyan-400/90 [animation-delay:150ms]" />
      <span className="h-1 w-1 animate-pulse rounded-full bg-cyan-400/90 [animation-delay:300ms]" />
    </span>
  );
}

export interface ExecutionStep {
  id: string;
  label: string;
  detail?: string;
  state: StepState;
}

interface ExecutionStatusPanelProps {
  active: boolean;
  progress: number;
  statusLine: string;
  steps: ExecutionStep[];
  terminalLines: TerminalLine[];
  terminalVisibleCount: number;
  terminalStreaming: boolean;
  terminalPaused: boolean;
  onToggleTerminalPaused: () => void;
  onClearTerminal: () => void;
}

export function ExecutionStatusPanel({
  active,
  progress,
  statusLine,
  steps,
  terminalLines,
  terminalVisibleCount,
  terminalStreaming,
  terminalPaused,
  onToggleTerminalPaused,
  onClearTerminal,
}: ExecutionStatusPanelProps) {
  const [stepsOpen, setStepsOpen] = useState(true);
  const [terminalOpen, setTerminalOpen] = useState(true);

  return (
    <div className="flex min-h-0 flex-1 flex-col border-t border-white/10 bg-slate-950/80">
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 bg-slate-950/90 px-3 py-2">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
          当前任务 / 执行状态
        </span>
        {active && (
          <span className="flex items-center gap-1.5 font-mono text-[10px] text-cyan-400/90">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-40" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-500" />
            </span>
            RUNNING
          </span>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        <AnimatePresence mode="wait">
          {!active ? (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex h-full min-h-[120px] flex-col items-center justify-center px-2 text-center"
            >
              <p className="font-mono text-xs text-slate-600">等待任务</p>
              <p className="mt-1 font-mono text-[10px] leading-tight text-slate-700">
                下发任务后将展示步骤流水线与 agent 日志流
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="running"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-3"
            >
              <div>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-slate-500">
                    流水线
                  </p>
                  <span className="font-mono text-[10px] tabular-nums leading-tight text-slate-600">
                    {Math.round(progress)}%
                  </span>
                </div>
                <div className="h-1 w-full overflow-hidden rounded-sm border border-white/10 bg-slate-900">
                  <motion.div
                    className="h-full origin-left bg-cyan-500 shadow-[0_0_10px_rgba(34,211,238,0.35)]"
                    initial={false}
                    animate={{ width: `${progress}%` }}
                    transition={{ type: "spring", stiffness: 140, damping: 22 }}
                  />
                </div>
                <p className="mt-1.5 font-mono text-[10px] leading-tight text-cyan-500/75">
                  {statusLine}
                </p>
              </div>

              <div className="overflow-hidden rounded-md border border-white/10 bg-slate-900/40">
                <button
                  type="button"
                  onClick={() => setStepsOpen((v) => !v)}
                  className="flex w-full items-center justify-between border-b border-white/10 bg-slate-950/60 px-2.5 py-2 text-left"
                >
                  <span className="font-mono text-[10px] uppercase tracking-wider text-slate-600">
                    steps.pipeline
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-600 transition ${stepsOpen ? "rotate-180" : ""}`}
                    aria-hidden
                  />
                </button>
                <AnimatePresence initial={false}>
                  {stepsOpen && (
                    <motion.ol
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.16 }}
                      className="overflow-hidden"
                    >
                      {steps.map((step, index) => (
                        <li
                          key={step.id}
                          className={`flex gap-2.5 border-b border-white/10 px-2.5 py-2 last:border-b-0 ${
                            step.state === "active" ? "bg-cyan-950/30" : ""
                          }`}
                        >
                          <div className="mt-0.5 flex w-5 shrink-0 justify-center">
                            <AnimatePresence mode="wait">
                              {step.state === "done" && (
                                <motion.span
                                  key="done"
                                  initial={{ opacity: 0, scale: 0.5 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  transition={{ type: "spring", stiffness: 420, damping: 18 }}
                                  className="inline-flex"
                                >
                                  <Check
                                    className="h-4 w-4 text-emerald-500"
                                    strokeWidth={2.5}
                                    aria-hidden
                                  />
                                </motion.span>
                              )}
                              {step.state === "active" && (
                                <motion.span
                                  key="active"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  className="inline-flex"
                                >
                                  <Loader2
                                    className="h-4 w-4 animate-spin text-cyan-400"
                                    aria-hidden
                                  />
                                </motion.span>
                              )}
                              {step.state === "pending" && (
                                <motion.span
                                  key="pending"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  className="inline-flex"
                                >
                                  <Circle
                                    className="h-4 w-4 text-slate-600"
                                    strokeWidth={1.5}
                                    aria-hidden
                                  />
                                </motion.span>
                              )}
                            </AnimatePresence>
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline gap-1.5">
                              <span className="font-mono text-[10px] text-slate-600">
                                {index + 1}.
                              </span>
                              <motion.span
                                key={`${step.id}-${step.state}`}
                                initial={
                                  step.state === "done"
                                    ? { scale: 1.06 }
                                    : { scale: 1 }
                                }
                                animate={{ scale: 1 }}
                                transition={
                                  step.state === "done"
                                    ? { type: "spring", stiffness: 520, damping: 22 }
                                    : { duration: 0 }
                                }
                                className={`text-xs font-medium leading-tight ${
                                  step.state === "active"
                                    ? "text-cyan-200"
                                    : step.state === "done"
                                      ? "text-slate-300"
                                      : "text-slate-600"
                                }`}
                              >
                                {step.label}
                                {step.state === "active" && <RunningDots />}
                              </motion.span>
                            </div>
                            {step.state === "active" && step.detail && (
                              <p className="mt-0.5 pl-5 font-mono text-[10px] leading-tight text-cyan-500/80">
                                {step.detail}
                              </p>
                            )}
                          </div>
                        </li>
                      ))}
                    </motion.ol>
                  )}
                </AnimatePresence>
              </div>

              <div className="overflow-hidden rounded-md border border-white/10 bg-slate-900/40">
                <div className="flex items-center justify-between border-b border-white/10 bg-slate-950/60 px-2.5 py-2">
                  <button
                    type="button"
                    onClick={() => setTerminalOpen((v) => !v)}
                    className="flex items-center gap-2"
                  >
                    <span className="font-mono text-[10px] uppercase tracking-wider text-slate-600">
                      agent_stream.log
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-slate-600 transition ${terminalOpen ? "rotate-180" : ""}`}
                      aria-hidden
                    />
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={onToggleTerminalPaused}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-slate-950/40 text-slate-400 transition hover:border-cyan-500/25 hover:text-cyan-300"
                      title={terminalPaused ? "继续" : "暂停"}
                      aria-label={terminalPaused ? "继续日志" : "暂停日志"}
                    >
                      {terminalPaused ? (
                        <Play className="h-4 w-4" aria-hidden />
                      ) : (
                        <Pause className="h-4 w-4" aria-hidden />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={onClearTerminal}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-slate-950/40 text-slate-400 transition hover:border-white/20 hover:text-slate-200"
                      title="清屏"
                      aria-label="清空日志"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                </div>
                <AnimatePresence initial={false}>
                  {terminalOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.16 }}
                      className="overflow-hidden p-2.5"
                    >
                      <TerminalLogFeed
                        lines={terminalLines}
                        visibleCount={terminalVisibleCount}
                        streaming={terminalStreaming && !terminalPaused}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
