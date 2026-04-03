import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Dot, Send } from "lucide-react";
import type { ExecutionStep, StepState } from "./ExecutionStatusPanel";
import type { SessionItem } from "./SessionHistory";
import { ConversationFeed, type ChatMessage } from "./ConversationFeed";
import type { FeedbackPayload } from "./TaskFeedback";
import { LeftSidebar } from "./LeftSidebar";
import { ReportPane } from "./ReportPane";
import {
  getSecurityReportMarkdown,
  getZeroFindingsReportMarkdown,
} from "./securityReportMarkdown";

const STEP_DEF = [
  { id: "s1", label: "规划任务", detail: "正在分解目标与约束…" },
  { id: "s2", label: "执行搜索", detail: "正在检索知识库与遥测…" },
  { id: "s3", label: "编写代码", detail: "正在分析代码…" },
  { id: "s4", label: "生成报告", detail: "正在生成报告…" },
] as const;

function initialSteps(): ExecutionStep[] {
  return STEP_DEF.map((s, i) => ({
    id: s.id,
    label: s.label,
    detail: s.detail,
    state: (i === 0 ? "active" : "pending") as StepState,
  }));
}

const MOCK_SESSIONS: SessionItem[] = [
  {
    id: "1",
    title: "供应链漏洞风险评估",
    updatedAt: "今天 09:12",
    preview: "已输出受影响组件清单与缓解建议。",
  },
  {
    id: "2",
    title: "SIEM 规则误报排查",
    updatedAt: "昨天 18:40",
    preview: "对比近 7 日告警与基线…",
  },
];

export default function DashboardApp() {
  const [sessions] = useState<SessionItem[]>(MOCK_SESSIONS);
  const [activeSessionId, setActiveSessionId] = useState(MOCK_SESSIONS[0].id);
  const [input, setInput] = useState("");

  const [processing, setProcessing] = useState(false);
  const [steps, setSteps] = useState<ExecutionStep[]>(() =>
    STEP_DEF.map((s) => ({
      id: s.id,
      label: s.label,
      detail: s.detail,
      state: "pending" as StepState,
    }))
  );
  const [reportStateBySession, setReportStateBySession] = useState<
    Record<
      string,
      {
        loading: boolean;
        visible: boolean;
        streamStep: number;
        zeroFindings?: boolean;
      }
    >
  >(() => ({}));

  const taskMsgIdRef = useRef<Record<string, string>>({});

  const [chatBySession, setChatBySession] = useState<
    Record<string, ChatMessage[]>
  >(() => ({
    "1": [
      {
        id: "m-1",
        role: "assistant",
        type: "text",
        content:
          "已就绪。你可以下发分析指令，我会在此保留多轮对话记录，并在右侧生成工件与报告。",
        createdAt: Date.now() - 1000 * 60 * 9,
      },
    ],
    "2": [
      {
        id: "m-2",
        role: "assistant",
        type: "text",
        content: "请描述你遇到的误报现象（规则名称、触发字段、时间范围）。",
        createdAt: Date.now() - 1000 * 60 * 60 * 20,
      },
    ],
  }));

  const activeChat = useMemo(
    () => chatBySession[activeSessionId] ?? [],
    [chatBySession, activeSessionId]
  );

  const activeReportState =
    reportStateBySession[activeSessionId] ?? ({
      loading: false,
      visible: false,
      streamStep: 0,
    } satisfies {
      loading: boolean;
      visible: boolean;
      streamStep: number;
      zeroFindings?: boolean;
    });

  const reportMarkdown = useMemo(
    () =>
      activeReportState.zeroFindings
        ? getZeroFindingsReportMarkdown(activeSessionId)
        : getSecurityReportMarkdown(activeSessionId),
    [activeSessionId, activeReportState.zeroFindings],
  );

  const showReportColumn = activeReportState.loading || activeReportState.visible;

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  /** 用户中止右侧「报告生成」模拟流水线 */
  const stopReportGeneration = useCallback(() => {
    clearTimers();
    setProcessing(false);
    setSteps(
      STEP_DEF.map((s) => ({
        id: s.id,
        label: s.label,
        detail: s.detail,
        state: "pending" as StepState,
      })),
    );
    setReportStateBySession((prev) => ({
      ...prev,
      [activeSessionId]: {
        loading: false,
        visible: false,
        streamStep: 0,
        zeroFindings: false,
      },
    }));
  }, [activeSessionId, clearTimers]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const runJobSimulation = useCallback(() => {
    clearTimers();
    setProcessing(true);
    setReportStateBySession((prev) => ({
      ...prev,
      [activeSessionId]: {
        loading: true,
        visible: false,
        streamStep: 0,
        zeroFindings: false,
      },
    }));
    setSteps(initialSteps());

    const advance = (stepIndex: number) => {
      if (stepIndex >= STEP_DEF.length) {
        setSteps(
          STEP_DEF.map((s) => ({
            id: s.id,
            label: s.label,
            detail: s.detail,
            state: "done" as StepState,
          }))
        );
        setReportStateBySession((prev) => ({
          ...prev,
          // 扫描完成后：直接呈现“最终交付物”报告（不再停留在骨架/分步替换状态）
          // 演示：会话 "2" 模拟零漏洞结果，其余会话展示含 CVE 的完整报告
          [activeSessionId]: {
            loading: false,
            visible: true,
            streamStep: 4,
            zeroFindings: activeSessionId === "2",
          },
        }));
        const t = setTimeout(() => {
          setProcessing(false);
        }, 600);
        timersRef.current.push(t);
        return;
      }

      setSteps(
        STEP_DEF.map((s, i) => {
          let state: StepState = "pending";
          if (i < stepIndex) state = "done";
          else if (i === stepIndex) state = "active";
          return {
            id: s.id,
            label: s.label,
            detail: s.detail,
            state,
          };
        })
      );

      const t = setTimeout(() => advance(stepIndex + 1), 1150);
      timersRef.current.push(t);
    };

    const t0 = setTimeout(() => advance(0), 80);
    timersRef.current.push(t0);
  }, [activeSessionId, clearTimers]);

  // 将执行步骤同步进对话流里的“任务块”（更接近 Manus 的交互逻辑）
  useEffect(() => {
    const taskId = taskMsgIdRef.current[activeSessionId];
    if (!taskId) return;
    setChatBySession((prev) => {
      const list = prev[activeSessionId] ?? [];
      const next = list.map((m) => {
        if (m.id !== taskId) return m;
        if (m.type !== "task") return m;
        return {
          ...m,
          streaming: processing,
          steps: steps.map((s) => {
            const state =
              s.state === "active"
                ? ("loading" as const)
                : s.state === "done"
                  ? ("done" as const)
                  : ("waiting" as const);
            const outputs =
              s.state === "done"
                ? s.id === "s2"
                  ? [
                      {
                        type: "log" as const,
                        title: "证据节选",
                        lines: [
                          "[INFO] query: searching advisories for foo-bar@1.2.3",
                          "[WARN] match: CVE-2024-0142 affects default proxy chain",
                          "[INFO] reachability: direct (build-worker-03)",
                        ],
                      },
                    ]
                  : s.id === "s3"
                    ? [
                        {
                          type: "code" as const,
                          title: "修复命令（建议）",
                          lang: "bash",
                          code: "pnpm up foo-bar@1.2.6 --filter ./workspace/apps/web",
                        },
                      ]
                    : s.id === "s4"
                      ? [
                          {
                            type: "json" as const,
                            title: "扫描摘要（JSON）",
                            filename: "scan-summary.json",
                            json: `{
  "sid": ${JSON.stringify(activeSessionId)},
  "findings": 2,
  "critical": 1,
  "high": 1,
  "policyGate": "BLOCK"
}`,
                          },
                        ]
                      : [
                          {
                            type: "text" as const,
                            title: "产出",
                            content: "已完成该步骤，并生成可复用的证据与建议。",
                          },
                        ]
                : undefined;
            return {
              id: s.id,
              title: s.label,
              state,
              summary: s.state === "active" ? s.detail : undefined,
              outputs,
            };
          }),
        } satisfies ChatMessage;
      });
      return { ...prev, [activeSessionId]: next };
    });
  }, [activeSessionId, processing, steps]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || processing) return;
    const now = Date.now();
    const taskId = `t-${now}`;
    taskMsgIdRef.current[activeSessionId] = taskId;
    setChatBySession((prev) => {
      const list = prev[activeSessionId] ?? [];
      return {
        ...prev,
        [activeSessionId]: [
          ...list,
          { id: `u-${now}`, role: "user", type: "text", content: text, createdAt: now },
          {
            id: taskId,
            role: "assistant",
            type: "task",
            taskTitle: `任务：${text}`,
            steps: STEP_DEF.map((s, i) => ({
              id: s.id,
              title: s.label,
              state: i === 0 ? ("loading" as const) : ("waiting" as const),
              summary: i === 0 ? s.detail : undefined,
            })),
            actions: [
              {
                id: `a-${now}-logs`,
                label: "查看完整日志",
                kind: "open",
              },
              {
                id: `a-${now}-copyfix`,
                label: "复制修复命令",
                kind: "copy",
                copyText: "pnpm up foo-bar@1.2.6 --filter ./workspace/apps/web",
              },
              {
                id: `a-${now}-fp`,
                label: "标记误报",
                kind: "flag",
              },
            ],
            createdAt: now + 1,
            streaming: true,
          },
        ],
      };
    });
    setInput("");
    runJobSimulation();
  }

  // 当报告完成后：结束 streaming，并插入“任务已完成”状态条（替代气泡）
  useEffect(() => {
    if (processing) return;
    if (!activeReportState.visible) return;
    const now = Date.now();
    setChatBySession((prev) => {
      const list = prev[activeSessionId] ?? [];
      const patched = list.map((m) =>
        m.streaming ? { ...m, streaming: false } : m
      );
      // 避免重复追加（按类型判断）
      const last = patched[patched.length - 1];
      if (
        last &&
        last.type === "status" &&
        (last.statusLabel ?? "").includes("任务已完成")
      ) {
        return prev;
      }
      return {
        ...prev,
        [activeSessionId]: [
          ...patched,
          {
            id: `done-${now}`,
            role: "assistant",
            type: "status",
            statusLabel: "任务已完成",
            feedbackSubmitted: false,
            createdAt: now,
          },
        ],
      };
    });
  }, [processing, activeReportState.visible, activeSessionId]);

  return (
    <>
      <div className="flex h-screen min-h-0 flex-col bg-slate-950 text-slate-200 lg:flex-row">
        {/* ① 最左侧：对话切换侧边栏（Manus 风格） */}
        <LeftSidebar
          sessions={sessions}
          activeId={activeSessionId}
          onSelect={setActiveSessionId}
        />

        {/* ② 合并面板：首次进入（无报告）时不留空，输入居中（Manus 风格） */}
        {!showReportColumn ? (
          <section className="dash-dark-chrome relative flex min-h-0 flex-1 flex-col bg-slate-950/95">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(34,211,238,0.08),transparent_55%)]" />
            <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center px-4 py-10">
              <div className="w-full max-w-3xl">
                <p className="text-center text-3xl font-semibold tracking-tight text-slate-100 sm:text-4xl">
                  我能为你做什么？
                </p>
                <p className="mt-3 text-center text-sm text-slate-500">
                  输入指令开始一个新的安全分析任务，生成结论、漏洞清单与工件报告
                </p>

                <form onSubmit={onSubmit} className="mt-8">
                  <label htmlFor="dash-input" className="sr-only">
                    任务输入
                  </label>
                  <div className="rounded-2xl border border-white/10 bg-slate-900/50 shadow-[0_0_0_1px_rgba(15,23,42,0.35)] backdrop-blur">
                    <textarea
                      id="dash-input"
                      rows={3}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="分配一个任务或提问任何问题"
                      disabled={processing}
                      className="w-full resize-none bg-transparent px-4 py-4 pr-16 font-sans text-base leading-relaxed text-slate-100 placeholder:text-slate-500 focus:outline-none disabled:opacity-50"
                    />
                    <div className="flex items-center justify-between border-t border-white/10 px-3 py-2">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono text-[11px] text-slate-600">
                          SID#{activeSessionId}
                        </span>
                        <span className="text-slate-700">|</span>
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px]">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              processing
                                ? "bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.35)]"
                                : "bg-slate-600"
                            }`}
                          />
                          {processing ? "RUNNING" : "IDLE"}
                        </span>
                      </div>
                      <button
                        type="submit"
                        disabled={processing || !input.trim()}
                        className="group inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-slate-950/60 text-slate-300 transition hover:border-cyan-500/30 hover:text-cyan-200 disabled:opacity-40"
                        title="发送"
                        aria-label="发送"
                      >
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full transition group-hover:shadow-[0_0_18px_rgba(34,211,238,0.22)]">
                          <Send className="h-5 w-5" aria-hidden />
                        </span>
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </section>
        ) : (
          <>
            {/* ② 中间：对话控制台（生成后恢复三栏） */}
            <section className="dash-dark-chrome flex min-h-0 flex-1 flex-col border-b border-white/10 bg-slate-950/95 lg:max-w-[520px] lg:border-b-0 lg:border-r lg:border-white/10">
              <div className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/90 px-3 py-2 backdrop-blur">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-mono text-[10px] text-slate-500">
                    <span className="text-slate-600">SID</span>#{activeSessionId}
                    <span className="px-2 text-slate-700">|</span>
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          processing
                            ? "bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.35)]"
                            : "bg-slate-600"
                        }`}
                      />
                      {processing ? "RUNNING" : "IDLE"}
                    </span>
                  </div>
                  <div className="hidden sm:flex items-center gap-2 text-[11px] text-slate-500">
                    <Dot className="h-4 w-4 text-slate-700" aria-hidden />
                    <span className="truncate">
                      {processing
                        ? "正在执行：流水线推进 + 终端日志流式输出"
                        : "输入指令以启动分析任务"}
                    </span>
                  </div>
                </div>
              </div>

          <ConversationFeed
            messages={activeChat}
            streaming={processing}
            onRate={(messageId, payload: FeedbackPayload) => {
              setChatBySession((prev) => {
                const list = prev[activeSessionId] ?? [];
                const next = list.map((m) => {
                  if (m.id !== messageId) return m;
                  if (m.type !== "status") return m;
                  const r = Math.max(1, Math.min(5, payload.rating));
                  return {
                    ...m,
                    rating: r,
                    feedbackSubmitted: true,
                  };
                });
                return { ...prev, [activeSessionId]: next };
              });
            }}
          />

              <footer className="shrink-0 border-t border-white/10 bg-slate-950/95 p-3">
                <form onSubmit={onSubmit} className="flex flex-col gap-2">
                  <label htmlFor="dash-input" className="sr-only">
                    任务输入
                  </label>
                  <div className="relative rounded-lg border border-white/10 bg-slate-900/70 shadow-inner focus-within:border-cyan-500/25 focus-within:ring-1 focus-within:ring-cyan-500/20">
                    <textarea
                      id="dash-input"
                      rows={3}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="输入指令，例如：‘深度扫描供应链风险’..."
                      disabled={processing}
                      className="w-full resize-none bg-transparent px-3 py-2 pr-12 font-mono text-xs leading-tight text-slate-200 placeholder:text-slate-600 focus:outline-none disabled:opacity-50"
                    />
                    <button
                      type="submit"
                      disabled={processing || !input.trim()}
                      className="group absolute bottom-2 right-2 inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-slate-950/70 text-slate-300 transition hover:border-cyan-500/30 hover:text-cyan-200 disabled:opacity-40"
                      title="发送"
                      aria-label="发送"
                    >
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full transition group-hover:shadow-[0_0_14px_rgba(34,211,238,0.28)]">
                        <Send className="h-4 w-4" aria-hidden />
                      </span>
                    </button>
                  </div>
                </form>
              </footer>
            </section>

            {/* ③ 右侧：报告区 */}
            <main className="min-h-[45vh] min-w-0 flex-1 lg:min-h-0">
              <ReportPane
                loading={activeReportState.loading}
                markdown={reportMarkdown}
                reportReady={
                  activeReportState.visible &&
                  !activeReportState.loading &&
                  activeReportState.streamStep >= 4
                }
                sessionId={activeSessionId}
                zeroFindings={!!activeReportState.zeroFindings}
                onRescan={runJobSimulation}
                onStopGeneration={stopReportGeneration}
                onClose={() => {
                  setReportStateBySession((prev) => {
                    const cur = prev[activeSessionId] ?? {
                      loading: false,
                      visible: false,
                      streamStep: 0,
                    };
                    return {
                      ...prev,
                      [activeSessionId]: {
                        ...cur,
                        visible: false,
                        loading: false,
                        zeroFindings: false,
                      },
                    };
                  });
                }}
              />
            </main>
          </>
        )}
      </div>
    </>
  );
}
