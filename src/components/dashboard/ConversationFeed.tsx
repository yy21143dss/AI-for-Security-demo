import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  CheckCircle2,
  ChevronDown,
  Copy,
  Download,
  FileCode2,
  Loader2,
  PlusSquare,
  Terminal,
  User,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TaskFeedback, type FeedbackPayload } from "./TaskFeedback";

export type ChatRole = "user" | "assistant";

export type ChatMessageType = "text" | "task" | "status";

export type StepState = "waiting" | "loading" | "done" | "failed";

export type StepOutput =
  | { type: "text"; title?: string; content: string }
  | { type: "log"; title?: string; lines: string[] }
  | {
      type: "code";
      title?: string;
      filename?: string;
      lang?: string;
      code: string;
    }
  | { type: "json"; title?: string; filename?: string; json: string };

export interface Step {
  id: string;
  title: string;
  state: StepState;
  summary?: string;
  outputs?: StepOutput[];
}

export type MessageActionKind = "open" | "copy" | "flag";

export interface MessageAction {
  id: string;
  label: string;
  kind: MessageActionKind;
  /** kind=copy 时使用 */
  copyText?: string;
}

export interface ChatMessage {
  id: string;
  role: ChatRole;
  type: ChatMessageType;
  content?: string;
  statusLabel?: string;
  rating?: number; // 1-5
  feedbackSubmitted?: boolean;
  taskTitle?: string;
  /** 新结构：步骤（时间轴/手风琴渲染） */
  steps?: Step[];
  /** 兼容旧结构（逐步废弃） */
  items?: { id: string; label: string; state: "pending" | "running" | "done"; detail?: string }[];
  /** 人在回路操作按钮 */
  actions?: MessageAction[];
  createdAt: number;
  /** streaming 时显示光标 */
  streaming?: boolean;
}

function isSystemHintMessage(m: ChatMessage) {
  if (m.type !== "text") return false;
  if (m.role !== "assistant") return false;
  const t = (m.content ?? "").trim();
  if (!t) return false;
  // “已就绪/提示类”弱化：让它更像辅助信息
  return t.includes("已就绪") || t.startsWith("提示") || t.startsWith("已准备");
}

function formatTime(ts: number) {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function CollapsibleText({
  text,
  streaming,
}: {
  text: string;
  streaming: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const needsCollapse = text.split("\n").length > 3 || text.length > 180;

  return (
    <div className="space-y-2">
      <div
        className="whitespace-pre-wrap break-words font-sans text-sm leading-[1.6] text-slate-300"
        style={
          !expanded && needsCollapse
            ? ({
                display: "-webkit-box",
                WebkitLineClamp: 3,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              } as const)
            : undefined
        }
      >
        {text}
        {streaming && (
          <span className="ml-1 inline-block h-3 w-1.5 animate-pulse bg-cyan-500/80 align-middle" />
        )}
      </div>

      {needsCollapse && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="text-xs text-slate-500 transition hover:text-slate-300"
        >
          {expanded ? "收起" : "展开"}
        </button>
      )}
    </div>
  );
}

export function ConversationFeed({
  messages,
  streaming,
  onRate,
}: {
  messages: ChatMessage[];
  streaming: boolean;
  onRate?: (messageId: string, payload: FeedbackPayload) => void;
}) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const hasMessages = messages.length > 0;
  const sorted = useMemo(
    () => [...messages].sort((a, b) => a.createdAt - b.createdAt),
    [messages]
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [sorted.length, streaming]);

  return (
    <section className="flex min-h-0 flex-1 flex-col border-b border-white/10 bg-slate-950/80">
      <header className="flex shrink-0 items-center justify-between border-b border-white/10 bg-slate-950/90 px-3 py-2">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
          当前对话
        </span>
        <span className="font-mono text-[10px] text-slate-600">
          {messages.length} 条
        </span>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-2">
        {!hasMessages ? (
          <div className="flex h-full min-h-[120px] flex-col items-center justify-center text-center">
            <p className="font-mono text-xs text-slate-600">
              暂无消息
            </p>
            <p className="mt-1 font-mono text-[10px] leading-tight text-slate-700">
              在下方输入指令后，这里会保留多轮对话记录
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <AnimatePresence initial={false}>
              {sorted.map((m) => {
                if (m.type === "status") {
                  return (
                    <motion.div
                      key={m.id}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.16 }}
                    >
                      <TaskFeedback
                        statusLabel={m.statusLabel ?? "任务已完成"}
                        rating={m.rating ?? 0}
                        submitted={Boolean(m.feedbackSubmitted)}
                        onSubmit={(payload) => onRate?.(m.id, payload)}
                      />
                    </motion.div>
                  );
                }
                const isUser = m.role === "user";
                const Icon = isUser ? User : Bot;
                const isTask = m.type === "task";
                const isSystemHint = isSystemHintMessage(m);
                return (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.12 }}
                    className={
                      isSystemHint
                        ? "rounded-lg px-2.5 py-2 bg-transparent"
                        : `rounded-lg border px-2.5 py-2 ${
                            isUser
                              ? "border-white/10 bg-slate-900/50"
                              : "border-cyan-500/15 bg-black/30"
                          }`
                    }
                  >
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={
                            isSystemHint
                              ? "inline-flex h-5 w-5 items-center justify-center rounded bg-transparent text-slate-500/80"
                              : `inline-flex h-6 w-6 items-center justify-center rounded-md border ${
                                  isUser
                                    ? "border-white/10 bg-slate-950/40 text-slate-400"
                                    : "border-cyan-500/20 bg-cyan-950/30 text-cyan-300"
                                }`
                          }
                        >
                          <Icon className="h-3.5 w-3.5" aria-hidden />
                        </span>
                        <span className="text-xs font-medium text-slate-300">
                          {isUser ? "你" : "AI"}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-slate-500">
                        {formatTime(m.createdAt)}
                      </span>
                    </div>
                    {isTask ? (
                      <TaskTimeline
                        title={m.taskTitle ?? "任务"}
                        steps={m.steps ?? []}
                        legacyItems={m.items ?? []}
                        actions={m.actions ?? []}
                        streaming={Boolean(m.streaming || (streaming && !isUser))}
                      />
                    ) : (
                      <div className={isSystemHint ? "opacity-70" : ""}>
                        <CollapsibleText
                          text={m.content ?? ""}
                          streaming={Boolean(m.streaming || (streaming && !isUser))}
                        />
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
            <div ref={bottomRef} className="h-px w-full" />
          </div>
        )}
      </div>
    </section>
  );
}

function TaskTimeline({
  title,
  steps,
  legacyItems,
  actions,
  streaming,
}: {
  title: string;
  steps: Step[];
  legacyItems: { id: string; label: string; state: "pending" | "running" | "done"; detail?: string }[];
  actions: MessageAction[];
  streaming: boolean;
}) {
  const normalizedSteps: Step[] = useMemo(() => {
    if (steps.length) return steps;
    // 兼容旧数据：items -> steps
    return legacyItems.map((it) => ({
      id: it.id,
      title: it.label,
      state:
        it.state === "running" ? "loading" : it.state === "done" ? "done" : "waiting",
      summary: it.detail,
    }));
  }, [legacyItems, steps]);

  const done = normalizedSteps.filter((s) => s.state === "done").length;
  const total = normalizedSteps.length;
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});
  const [actionState, setActionState] = useState<Record<string, { copiedUntil?: number }>>(
    {}
  );

  const toggle = useCallback((id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const runAction = useCallback(async (a: MessageAction) => {
    if (a.kind === "copy") {
      const text = a.copyText ?? "";
      try {
        await navigator.clipboard.writeText(text);
        const until = Date.now() + 2000;
        setActionState((prev) => ({ ...prev, [a.id]: { copiedUntil: until } }));
        window.setTimeout(() => {
          setActionState((prev) => {
            const cur = prev[a.id];
            if (!cur?.copiedUntil) return prev;
            if (cur.copiedUntil > Date.now()) return prev;
            const next = { ...prev };
            delete next[a.id];
            return next;
          });
        }, 2100);
      } catch {
        // 静默失败：不弹遮挡式 toast
      }
    }
    // open/flag：这里仅模拟（后续可接入真实 handler）
  }, []);

  return (
    <div className="rounded-md border border-white/10 bg-slate-950/50">
      <div className="flex items-center justify-between border-b border-white/10 px-2 py-1.5">
        <div className="min-w-0">
          <div className="truncate text-base font-semibold text-slate-50">
            {title.replace(/^任务：/, "")}
            {streaming && (
              <span className="ml-2 inline-flex items-center gap-1 text-cyan-400/80">
                <span className="h-1 w-1 animate-pulse rounded-full bg-cyan-400/90" />
                执行中
              </span>
            )}
          </div>
          <div className="mt-0.5 text-xs text-slate-500">
            {done}/{total} 步已完成
          </div>
        </div>
      </div>

      {/* 垂直步骤列表（状态变化带动画），完成/失败可展开详情 */}
      <ol className="px-2 py-2 space-y-1.5">
        {normalizedSteps.map((s, idx) => {
          const isOpen = Boolean(openIds[s.id]);
          const expandable = s.state === "done" || s.state === "failed";
          return (
            <li key={s.id} className="relative">
              <button
                type="button"
                disabled={!expandable}
                onClick={() => toggle(s.id)}
                className={`group w-full rounded-md border border-white/5 bg-black/15 px-2 py-2 text-left transition-all ${
                  s.state === "loading"
                    ? "border-cyan-500/15 bg-cyan-950/15"
                    : "hover:border-white/10 hover:bg-white/[0.03]"
                } ${expandable ? "cursor-pointer" : "cursor-default opacity-95"}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <motion.span
                        key={`${s.id}-${s.state}`}
                        initial={{ scale: 0.9, opacity: 0.6 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.18 }}
                        className="inline-flex h-5 w-5 items-center justify-center"
                        aria-hidden
                      >
                        {s.state === "waiting" && (
                          <span className="h-2 w-2 rounded-full bg-slate-600" />
                        )}
                        {s.state === "loading" && (
                          <Loader2 className="h-4 w-4 animate-spin text-cyan-400" />
                        )}
                        {s.state === "done" && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        )}
                        {s.state === "failed" && (
                          <XCircle className="h-4 w-4 text-red-400" />
                        )}
                      </motion.span>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] text-slate-600">
                            {idx + 1}
                          </span>
                          <span
                            className={`text-xs font-medium leading-tight ${
                              s.state === "loading"
                                ? "text-cyan-200"
                                : s.state === "done"
                                  ? "text-slate-200"
                                  : s.state === "failed"
                                    ? "text-red-200"
                                    : "text-slate-500"
                            }`}
                          >
                            {s.title}
                          </span>
                        </div>
                        {s.state === "loading" ? (
                          <div className="mt-1 space-y-1">
                            <div className="h-3 w-3/4 rounded bg-slate-700/30 animate-pulse" />
                            <div className="h-3 w-2/3 rounded bg-slate-700/25 animate-pulse" />
                          </div>
                        ) : s.summary ? (
                          <div className="mt-0.5 text-[11px] leading-relaxed text-slate-400">
                            {s.summary}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  {expandable && (
                    <ChevronDown
                      className={`mt-0.5 h-4 w-4 text-slate-600 transition ${
                        isOpen ? "rotate-180 text-slate-400" : "group-hover:text-slate-400"
                      }`}
                      aria-hidden
                    />
                  )}
                </div>
              </button>

              <AnimatePresence initial={false}>
                {expandable && isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="overflow-hidden pb-2"
                  >
                    <div className="mt-2 space-y-2 rounded-lg border border-white/10 bg-black/20 p-2.5">
                      {(s.outputs ?? []).length ? (
                        (s.outputs ?? []).map((o, i) => (
                          <StepOutputView key={i} output={o} />
                        ))
                      ) : (
                        <div className="text-[11px] text-slate-500">
                          暂无可展开内容
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ol>

      {/* 操作按钮组（人在回路） */}
      {actions.length > 0 && (
        <div className="flex flex-wrap gap-2 border-t border-white/10 px-2 py-2 mt-1">
          {actions.map((a) => {
            const copied = (actionState[a.id]?.copiedUntil ?? 0) > Date.now();
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => runAction(a)}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  copied
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                    : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-cyan-500/30 hover:bg-white/[0.06] hover:text-cyan-200"
                }`}
              >
                {a.kind === "copy" ? (
                  <Copy className="h-3.5 w-3.5" aria-hidden />
                ) : a.kind === "open" ? (
                  <FileCode2 className="h-3.5 w-3.5" aria-hidden />
                ) : (
                  <Terminal className="h-3.5 w-3.5" aria-hidden />
                )}
                {copied ? "已复制" : a.label}
              </button>
            );
          })}
        </div>
      )}

      {/* 全局操作区（右对齐） */}
      <div className="flex items-center justify-end gap-2 border-t border-white/10 px-2 py-2">
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-400 transition hover:bg-white/[0.05] hover:text-slate-200"
        >
          <Download className="h-4 w-4" aria-hidden />
          导出报告
        </button>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-400 transition hover:bg-white/[0.05] hover:text-slate-200"
        >
          <PlusSquare className="h-4 w-4" aria-hidden />
          创建工单
        </button>
      </div>
    </div>
  );
}

function highlightCve(text: string) {
  const re = /(CVE-\d{4}-\d{4,7})/g;
  const parts = text.split(re);
  return parts.map((p, i) => {
    if (re.test(p)) {
      return (
        <span
          key={i}
          className="font-semibold text-cyan-300"
          title="点击展开该 CVE 的详细信息"
        >
          {p}
        </span>
      );
    }
    return <span key={i}>{p}</span>;
  });
}

function LogLine({ line }: { line: string }) {
  const m = line.match(/^\[(INFO|WARN|ERROR)\]\s*(.*)$/);
  if (!m) {
    return <span className="text-slate-300">{highlightCve(line)}</span>;
  }
  const [, lvl, rest] = m;
  const lvlClass =
    lvl === "ERROR"
      ? "text-red-400"
      : lvl === "WARN"
        ? "text-amber-400"
        : "text-slate-400";
  return (
    <span className="text-slate-300">
      <span className={`w-14 inline-block ${lvlClass}`}>[{lvl}]</span>{" "}
      <span>{highlightCve(rest)}</span>
    </span>
  );
}

function BashHighlighted({ code }: { code: string }) {
  const tokens = code.trim().split(/\s+/);
  const cmd = tokens[0] ?? "";
  const rest = tokens.slice(1);
  return (
    <>
      <span className="text-green-400">{cmd}</span>
      {rest.length ? (
        <span className="text-slate-100"> {rest.join(" ")}</span>
      ) : null}
    </>
  );
}

function StepOutputView({ output }: { output: StepOutput }) {
  if (output.type === "text") {
    const noise =
      (output.content ?? "").includes("已完成该步骤，并生成可复用的证据与建议") ||
      (output.title ?? "") === "产出";
    if (noise) {
      return (
        <div className="text-xs text-[#666]">
          {output.content.replace("已完成该步骤，并生成可复用的证据与建议。", "已完成该步骤。")}
        </div>
      );
    }
    return (
      <div>
        {output.title && (
          <div className="mb-1 text-[11px] font-semibold text-slate-300">
            {output.title}
          </div>
        )}
        <div className="text-[11px] leading-relaxed text-slate-300 whitespace-pre-wrap">
          {output.content}
        </div>
      </div>
    );
  }
  if (output.type === "log") {
    return (
      <div>
        {output.title && (
          <div className="mb-1 text-[11px] font-semibold text-slate-300">
            {output.title}
          </div>
        )}
        <div className="rounded-md border border-white/10 bg-black/35 p-2 font-mono text-[11px] leading-[1.5] text-slate-200">
          {output.lines.map((l, i) => (
            <div key={i} className="whitespace-pre-wrap break-words">
              <LogLine line={l} />
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (output.type === "code") {
    const [copied, setCopied] = useState(false);
    const copy = async () => {
      try {
        await navigator.clipboard.writeText(output.code);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      } catch {
        setCopied(false);
      }
    };
    return (
      <div>
        <div className="mb-1 flex items-center justify-between gap-2">
          <div className="text-[11px] font-semibold text-slate-300">
            {output.title ?? "代码片段"}
          </div>
          <div className="flex items-center gap-2">
            <div className="font-mono text-[10px] text-slate-500">
              {(output.lang ?? "text").toUpperCase()}
            </div>
            {output.title?.includes("修复命令") && (
              <button
                type="button"
                onClick={copy}
                className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.03] px-2 py-1 text-[11px] text-slate-300 transition hover:bg-white/[0.06] hover:text-white"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden />
                {copied ? "已复制" : "复制"}
              </button>
            )}
          </div>
        </div>
        <div className="rounded-md border border-white/10 bg-slate-950/50 p-2 font-mono text-[11px] leading-relaxed text-slate-200 overflow-x-auto">
          <pre className="whitespace-pre">
            {output.lang?.toLowerCase() === "bash" ||
            output.lang?.toLowerCase() === "shell" ? (
              <code>
                <BashHighlighted code={output.code} />
              </code>
            ) : (
              <code>{output.code}</code>
            )}
          </pre>
        </div>
      </div>
    );
  }
  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-2">
        <div className="text-[11px] font-semibold text-slate-300">
          {output.title ?? "JSON"}
        </div>
        <div className="font-mono text-[10px] text-cyan-400">JSON</div>
      </div>
      <div className="rounded-md border border-white/10 bg-slate-950/50 p-2 font-mono text-[11px] leading-relaxed text-slate-200 overflow-x-auto">
        <pre className="whitespace-pre">{output.json}</pre>
      </div>
    </div>
  );
}

