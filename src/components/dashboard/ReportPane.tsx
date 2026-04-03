import { AnimatePresence, motion } from "framer-motion";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import {
  Check,
  Copy,
  Database,
  FileCode2,
  FileText,
  GitBranch,
  Layers3,
  Loader2,
  Maximize2,
  Minimize2,
  RefreshCw,
  Share2,
  ShieldCheck,
  Waypoints,
  X,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
  type SVGProps,
} from "react";
/** 与 Dashboard 侧任务模拟总时长大致对齐（~4×1150ms），用于进度与倒计时观感 */
const LOADING_ESTIMATE_MS = 5200;

const LOADING_STEPS = [
  { text: "正在分析依赖树…", Icon: GitBranch },
  { text: "正在关联 CVE 数据库…", Icon: Database },
  { text: "正在评估可达性与影响面…", Icon: Waypoints },
  { text: "正在聚合证据与生成报告…", Icon: Layers3 },
] as const;

function useReportLoadingMetrics(loading: boolean) {
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    if (!loading) {
      setElapsedMs(0);
      return;
    }
    const t0 = performance.now();
    const id = window.setInterval(() => {
      setElapsedMs(performance.now() - t0);
    }, 100);
    return () => clearInterval(id);
  }, [loading]);

  const progressPct = loading
    ? Math.min(96, (elapsedMs / LOADING_ESTIMATE_MS) * 100)
    : 0;
  const pastEstimate = loading && elapsedMs >= LOADING_ESTIMATE_MS;
  const rawRemainSec = pastEstimate
    ? 0
    : Math.ceil((LOADING_ESTIMATE_MS - elapsedMs) / 1000);
  const remainSec = loading && !pastEstimate ? Math.max(1, rawRemainSec) : 0;
  const stepIdx = loading
    ? Math.min(
        LOADING_STEPS.length - 1,
        Math.floor(elapsedMs / 1300),
      )
    : 0;
  const step = LOADING_STEPS[stepIdx];
  const stepLine = `Step ${stepIdx + 1}/${LOADING_STEPS.length}：${step.text}`;
  const mm = String(Math.floor(remainSec / 60)).padStart(2, "0");
  const ss = String(remainSec % 60).padStart(2, "0");

  return {
    progressPct,
    stepIdx,
    stepLine,
    stepText: step.text,
    StepIcon: step.Icon,
    mm,
    ss,
    pastEstimate,
    elapsedMs,
  };
}

function ShimmerBar({
  className,
  variant = "muted",
}: {
  className?: string;
  variant?: "muted" | "cyan" | "card";
}) {
  const surface =
    variant === "cyan"
      ? "border border-cyan-500/30 bg-cyan-900/30"
      : variant === "card"
        ? "border border-slate-800/60 bg-slate-900/40"
        : "bg-slate-800/55";
  return (
    <div
      className={`relative overflow-hidden rounded ${surface} animate-pulse ${className ?? ""}`}
    >
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-[55%] bg-gradient-to-r from-transparent via-cyan-400/25 to-transparent animate-shimmer-sweep"
        aria-hidden
      />
    </div>
  );
}

const TERMINAL_LOG_TEMPLATE = [
  "[INFO] scanner v2.4.1 — session binding OK",
  "[INFO] resolving lockfile: workspace/apps/web/pnpm-lock.yaml",
  "[INFO] graph_nodes=12,345 · transitive_depth=7",
  "[WARN] advisory match: CVE-2024-0142 touches proxy chain",
  "[INFO] reachability: foo-bar@1.2.3 — direct ← dashboard-widgets@4.0.1",
  "[INFO] policy gate: evaluating BLOCK rules for default branch",
  "[ERROR] simulated: policy would BLOCK deploy until fixVersion=1.2.6",
  "[INFO] egress_audit: 192.168.44.12 · allowed_groups=[builders]",
  "[INFO] streaming evidence bundle → report composer…",
] as const;

const LOG_LEVEL_CLASS: Record<string, string> = {
  INFO: "text-sky-400 font-semibold",
  WARN: "text-amber-400 font-semibold",
  ERROR: "text-red-400 font-semibold",
};

function TerminalLogLine({ line }: { line: string }) {
  const m = line.match(/^\[(INFO|WARN|ERROR)\]\s*(.*)$/);
  if (!m) {
    return (
      <div className="whitespace-pre-wrap break-all text-slate-500">{line}</div>
    );
  }
  const [, lvl, rest] = m;
  const tagCls = LOG_LEVEL_CLASS[lvl] ?? "text-slate-400";
  return (
    <div className="whitespace-pre-wrap break-all leading-relaxed">
      <span className={tagCls}>{`[${lvl}]`}</span>
      <span className="text-slate-400"> {rest}</span>
    </div>
  );
}

function TerminalLogStream({ elapsedMs }: { elapsedMs: number }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const tick = Math.max(0, Math.floor(elapsedMs / 380));
  const visibleCount = Math.min(TERMINAL_LOG_TEMPLATE.length, 1 + tick);
  const lines = TERMINAL_LOG_TEMPLATE.slice(0, visibleCount);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [lines.length]);

  return (
    <div className="overflow-hidden rounded-lg border border-slate-700/80 bg-[#060a10] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] ring-1 ring-black/40">
      <div className="flex items-center gap-2 border-b border-slate-800 bg-[#0d1219] px-3 py-2">
        <div className="flex gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </div>
        <span className="font-mono text-[10px] font-medium tracking-wide text-slate-500">
          scan-agent — zsh
        </span>
        <span className="ml-auto rounded border border-emerald-500/25 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-emerald-400/90">
          live
        </span>
      </div>
      <div
        ref={scrollRef}
        className="max-h-[11.5rem] min-h-[10rem] overflow-y-auto overscroll-contain px-3 py-2.5 font-mono text-[10px] leading-relaxed sm:text-[11px] sm:leading-relaxed"
        style={{
          scrollbarGutter: "stable",
        }}
      >
        <div className="space-y-1.5">
          {lines.map((line, i) => (
            <TerminalLogLine key={`${i}-${line.slice(0, 24)}`} line={line} />
          ))}
          <span className="inline-block h-3 w-2 animate-pulse bg-cyan-400/80 align-middle" aria-hidden />
        </div>
      </div>
    </div>
  );
}

const ANALYSIS_FOCUS_LINES = [
  "正在深度比对 CVE-2024-3001 漏洞特征与安全规则库……",
  "正在分析依赖树中的传递性风险与版本约束……",
  "正在聚合同步 SBOM 与历史构建指纹，交叉验证暴露面……",
  "正在根据策略门控模拟部署阻断路径与误报抑制……",
] as const;

function AnalysisFocusCaption({ elapsedMs }: { elapsedMs: number }) {
  const period = 3800;
  const idx =
    Math.floor(elapsedMs / period) % ANALYSIS_FOCUS_LINES.length;
  const line = ANALYSIS_FOCUS_LINES[idx]!;
  const inCycle = elapsedMs % period;
  const typeSpeed = 28;
  const typedLen =
    inCycle < 1400
      ? Math.min(line.length, Math.floor(inCycle / typeSpeed))
      : line.length;
  const display = line.slice(0, typedLen);

  return (
    <div className="rounded-lg border border-cyan-500/15 bg-slate-900/50 px-3 py-3 sm:px-4">
      <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-500">
        当前分析重点
      </p>
      <p className="mt-2 flex min-h-[3rem] flex-wrap items-end gap-0.5 text-[13px] leading-relaxed text-slate-200 sm:min-h-[2.75rem] sm:text-sm">
        <span>{display}</span>
        <span
          className="mb-0.5 inline-block h-4 w-px shrink-0 animate-pulse bg-cyan-400"
          aria-hidden
        />
      </p>
    </div>
  );
}

function ReportSkeleton({
  progressPct,
  pastEstimate,
  mm,
  ss,
  elapsedMs,
  onStopGeneration,
}: {
  progressPct: number;
  pastEstimate: boolean;
  mm: string;
  ss: string;
  elapsedMs: number;
  onStopGeneration?: () => void;
}) {
  const filled = Math.round(progressPct / 10);
  const bar = `${"█".repeat(filled)}${"░".repeat(Math.max(0, 10 - filled))}`;

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-slate-950 ring-1 ring-cyan-500/25 shadow-inner">
          <div
            className="relative h-full overflow-hidden rounded-full transition-[width] duration-100 ease-out shadow-[0_0_24px_rgba(34,211,238,0.35)]"
            style={{ width: `${Math.max(progressPct, 2)}%` }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-sky-400 to-blue-600" />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-90 animate-progress-sheen"
              aria-hidden
            />
            <div
              className="pointer-events-none absolute -left-1/3 top-0 h-full w-[40%] bg-gradient-to-r from-transparent via-cyan-200/50 to-transparent blur-[1px] animate-shimmer-sweep"
              aria-hidden
            />
          </div>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-600">
              Pipeline fill
            </p>
            <p className="mt-0.5 font-mono text-sm font-medium tabular-nums text-slate-100">
              <span className="text-cyan-400/90">{Math.round(progressPct)}%</span>
              <span className="ml-2 text-[11px] font-normal text-slate-500">
                [{bar}]
              </span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-medium text-slate-500">预计剩余时间</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums leading-none sm:text-3xl">
              {pastEstimate ? (
                <span className="text-lg text-amber-400/95 sm:text-xl">即将完成</span>
              ) : (
                <span className="text-cyan-400">
                  {mm}:{ss}
                </span>
              )}
            </p>
            <p className="mt-1 font-mono text-[9px] text-slate-600">ETA</p>
          </div>
        </div>
      </div>

      <AnalysisFocusCaption elapsedMs={elapsedMs} />

      <div className="peer/log space-y-4 pb-1">
        <TerminalLogStream elapsedMs={elapsedMs} />
        <ShimmerBar className="h-3 w-2/5" />
        <div className="space-y-2">
          <ShimmerBar className="h-2.5 w-full" variant="cyan" />
          <ShimmerBar className="h-2.5 w-11/12" />
        </div>
      </div>

      <div className="space-y-3 border-t border-white/[0.06] pt-4">
        <p className="text-center font-mono text-sm text-slate-200">
          正在扫描{" "}
          <span className="tabular-nums text-cyan-400">12,345</span>{" "}
          <span className="text-slate-500">个依赖项</span>
        </p>
        {pastEstimate && (
          <p className="text-center font-mono text-xs text-amber-400/90">
            深度解析收尾中 — 引擎仍在线
          </p>
        )}
        <div className="flex flex-col items-stretch justify-between gap-3 pt-1 sm:flex-row sm:items-end">
          {onStopGeneration ? (
            <button
              type="button"
              onClick={onStopGeneration}
              className="order-2 w-fit rounded-lg border border-red-500/40 bg-transparent px-3 py-2 text-xs font-medium text-red-400/80 opacity-[0.72] transition-all duration-200 hover:border-red-400/60 hover:bg-red-500/10 hover:text-red-200 hover:opacity-100 peer-hover/log:border-red-400/65 peer-hover/log:text-red-100 peer-hover/log:opacity-100 peer-hover/log:shadow-[0_0_18px_rgba(248,113,113,0.18)] sm:order-1"
            >
              停止任务
            </button>
          ) : (
            <span className="order-2 sm:order-1" />
          )}
          <p className="order-1 max-w-[min(100%,20rem)] text-right text-[13px] leading-relaxed text-slate-500 sm:order-2 sm:ml-auto">
            💡 小贴士：你可以先去喝杯咖啡，我们帮你盯着！
          </p>
        </div>
      </div>
    </div>
  );
}

type StepIconType = ComponentType<SVGProps<SVGSVGElement>>;

function LoadingHeaderStep({
  stepIdx,
  stepText,
  StepIcon,
  total,
}: {
  stepIdx: number;
  stepText: string;
  StepIcon: StepIconType;
  total: number;
}) {
  return (
    <div className="flex min-w-0 max-w-[min(100%,13rem)] flex-1 items-center gap-2.5 sm:max-w-[min(100%,24rem)] lg:max-w-none">
      <Loader2
        className="h-4 w-4 shrink-0 animate-spin text-cyan-400"
        aria-hidden
      />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={stepIdx}
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="flex min-w-0 flex-1 items-start gap-2"
        >
          <StepIcon
            className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.75] text-cyan-400/90"
            aria-hidden
          />
          <div className="min-w-0 flex-1 leading-tight">
            <div className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-500">
              Step {stepIdx + 1} / {total}
            </div>
            <div className="mt-0.5 truncate font-mono text-[11px] text-cyan-300">
              {stepText}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

interface ReportPaneProps {
  loading: boolean;
  /** 报告 Markdown 全文（预览 / 源码 / 复制共用） */
  markdown: string;
  /** 生成完毕后可展示文档工具栏与正文 */
  reportReady?: boolean;
  /** 关闭右栏报告（保留对话区） */
  onClose?: () => void;
  sessionId?: string;
  /** 元数据：生成日期 YYYY-MM-DD */
  generatedAt?: string;
  /** 元数据：报告类型 */
  reportType?: string;
  /** 生成报告中止（右侧「停止任务」） */
  onStopGeneration?: () => void;
  /** 扫描完成且未发现高危漏洞时展示空状态（预览区） */
  zeroFindings?: boolean;
  /** 零漏洞空态：重新发起扫描 */
  onRescan?: () => void;
}

const iconBtn =
  "rounded p-2 text-slate-400 transition-colors duration-200 hover:bg-slate-700 hover:text-cyan-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/50";

const docProseComponents = {
  h1: ({ children }: { children?: ReactNode }) => (
    <h1 className="mb-6 mt-1 border-b border-gray-200 pb-3 text-2xl font-bold text-[#1F2937] sm:text-[1.65rem]">
      {children}
    </h1>
  ),
  h2: ({ children }: { children?: ReactNode }) => (
    <h2 className="mb-5 mt-10 text-[18px] font-semibold leading-snug text-[#1F2937] sm:mt-12">
      {children}
    </h2>
  ),
  h3: ({ children }: { children?: ReactNode }) => (
    <h3 className="mb-4 mt-9 text-[16px] font-semibold leading-snug text-[#1F2937]">
      {children}
    </h3>
  ),
  p: ({ children }: { children?: ReactNode }) => (
    <p className="mb-5 text-[14px] leading-[1.7] text-[#1F2937] sm:text-[15px]">
      {children}
    </p>
  ),
  ul: ({ children }: { children?: ReactNode }) => (
    <ul className="mb-6 list-disc space-y-2 pl-5 text-[14px] leading-[1.7] text-[#1F2937] sm:text-[15px]">
      {children}
    </ul>
  ),
  ol: ({ children }: { children?: ReactNode }) => (
    <ol className="mb-6 list-decimal space-y-2 pl-5 text-[14px] leading-[1.7] text-[#1F2937] sm:text-[15px]">
      {children}
    </ol>
  ),
  li: ({ children }: { children?: ReactNode }) => (
    <li className="leading-[1.7]">{children}</li>
  ),
  blockquote: ({ children }: { children?: ReactNode }) => (
    <blockquote className="my-6 border-l-4 border-cyan-600/50 py-1 pl-4 text-[14px] italic leading-[1.7] text-[#374151] sm:text-[15px]">
      {children}
    </blockquote>
  ),
  table: ({ children }: { children?: ReactNode }) => (
    <div className="my-8 overflow-x-auto rounded-lg border border-gray-200 bg-white">
      <table className="w-full border-collapse text-left text-[14px] leading-[1.65] text-[#1F2937] sm:text-[15px] [&_td:nth-child(3)]:text-center [&_th:nth-child(3)]:text-center">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }: { children?: ReactNode }) => (
    <thead className="bg-gray-100 font-semibold text-[#1F2937]">{children}</thead>
  ),
  tbody: ({ children }: { children?: ReactNode }) => <tbody>{children}</tbody>,
  tr: ({ children }: { children?: ReactNode }) => (
    <tr className="border-b border-gray-200 bg-white odd:bg-white even:bg-[#F3F4F6] transition-colors duration-200 hover:bg-cyan-50/70">
      {children}
    </tr>
  ),
  th: ({ children }: { children?: ReactNode }) => (
    <th className="border border-gray-200 px-3 py-3 text-left align-middle [&:nth-child(3)]:text-center">
      {children}
    </th>
  ),
  td: ({ children }: { children?: ReactNode }) => (
    <td className="border border-gray-200 px-3 py-3 align-top text-[#1F2937] [&:nth-child(3)]:text-center [&:nth-child(3)]:font-mono [&:nth-child(3)]:tabular-nums">
      {children}
    </td>
  ),
  a: ({ href, children }: { href?: string; children?: ReactNode }) => (
    <a
      href={href ?? "#"}
      className="text-cyan-800 underline transition-colors duration-200 hover:text-cyan-950"
    >
      {children}
    </a>
  ),
  strong: ({ children }: { children?: ReactNode }) => (
    <strong className="font-bold text-[#1F2937]">{children}</strong>
  ),
  hr: () => <hr className="my-8 border-gray-200" />,
  code: ({
    inline,
    className,
    children,
  }: {
    inline?: boolean;
    className?: string;
    children?: ReactNode;
  }) =>
    inline ? (
      <code className="rounded-md border border-gray-200/95 bg-[#eceff1] px-1.5 py-0.5 font-mono text-[0.88em] text-[#1e293b]">
        {children}
      </code>
    ) : (
      <code className={className}>{children}</code>
    ),
  pre: ({ children }: { children?: ReactNode }) => (
    <pre className="my-6 overflow-x-auto rounded-lg border border-gray-200 bg-[#ECEFF1] p-4 font-mono text-sm leading-[1.65] text-[#0f172a]">
      {children}
    </pre>
  ),
};

function ReportEmptyState({
  onRescan,
  onExportReport,
  exportBusy,
}: {
  onRescan?: () => void;
  onExportReport?: () => void;
  exportBusy?: boolean;
}) {
  return (
    <div
      className="report-empty-root flex flex-col items-center px-3 py-8 text-center font-sans sm:px-6 sm:py-10"
      role="status"
      aria-live="polite"
    >
      <div
        className="mb-4 flex h-[118px] w-[118px] shrink-0 items-center justify-center rounded-full bg-emerald-500/[0.12] ring-2 ring-emerald-500/35 contrast-more:bg-emerald-200 contrast-more:ring-2 contrast-more:ring-emerald-900 sm:mb-5 sm:h-[124px] sm:w-[124px]"
        aria-hidden
      >
        <ShieldCheck
          className="h-[100px] w-[100px] text-emerald-600 contrast-more:text-emerald-900"
          strokeWidth={1.1}
        />
      </div>
      <h2 className="text-[24px] font-bold leading-snug tracking-tight text-[#111827] contrast-more:text-black">
        未发现已知高危漏洞
      </h2>
      <p className="mt-3 max-w-lg text-left text-sm leading-relaxed text-[#666666] contrast-more:text-black sm:text-center">
        本次扫描未在依赖与暴露面规则中匹配到需立即处置的 Critical / High
        级条目。请继续保持更新与例行扫描节奏。
      </p>
      <p className="mt-3 max-w-lg text-left text-sm leading-relaxed text-[#666666] contrast-more:text-black sm:text-center">
        本次扫描覆盖范围：依赖库、暴露面、配置项。
      </p>
      <p className="mt-4 max-w-lg rounded-lg border border-emerald-500/15 bg-emerald-500/[0.06] px-3 py-2.5 text-left text-sm font-medium text-[#374151] contrast-more:border-slate-900 contrast-more:bg-white contrast-more:text-black sm:text-center">
        建议：定期更新依赖库并开启自动扫描
      </p>
      <div className="mt-8 flex w-full max-w-md flex-col items-stretch gap-3 sm:flex-row sm:justify-center sm:gap-4">
        {onRescan ? (
          <button
            type="button"
            onClick={onRescan}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition duration-200 hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 contrast-more:ring-2 contrast-more:ring-slate-900 sm:w-auto sm:min-w-[9.5rem]"
          >
            <RefreshCw className="h-4 w-4 shrink-0" aria-hidden />
            重新扫描
          </button>
        ) : null}
        {onExportReport ? (
          <button
            type="button"
            disabled={exportBusy}
            onClick={() => onExportReport()}
            className="min-h-[44px] w-full text-sm font-semibold text-cyan-800 underline decoration-cyan-800/40 underline-offset-4 transition hover:text-cyan-950 hover:decoration-cyan-950 disabled:pointer-events-none disabled:opacity-45 contrast-more:text-black contrast-more:decoration-black sm:min-h-0 sm:w-auto sm:self-center"
          >
            {exportBusy ? "正在导出…" : "导出报告"}
          </button>
        ) : null}
      </div>
    </div>
  );
}

function ReportMarkdownBody({ markdown }: { markdown: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw]}
      components={docProseComponents}
    >
      {markdown}
    </ReactMarkdown>
  );
}

export function ReportPane({
  loading,
  markdown,
  reportReady = true,
  onClose,
  sessionId = "1",
  generatedAt = "2026-04-03",
  reportType = "供应链风险评估",
  onStopGeneration,
  zeroFindings = false,
  onRescan,
}: ReportPaneProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [shareHint, setShareHint] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"preview" | "markdown">("preview");
  const [copyHint, setCopyHint] = useState<string | null>(null);
  const [pdfBusy, setPdfBusy] = useState(false);
  const loadingUi = useReportLoadingMetrics(loading);

  useEffect(() => {
    const onFs = () => {
      setFullscreen(document.fullscreenElement === rootRef.current);
    };
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const el = rootRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      /* 部分环境拒绝全屏 */
    }
  }, []);

  const handleShare = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareHint("链接已复制");
      window.setTimeout(() => setShareHint(null), 2000);
    } catch {
      setShareHint("复制失败，请手动复制地址栏");
      window.setTimeout(() => setShareHint(null), 2500);
    }
  }, []);

  const handleCopyReport = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopyHint("已复制全文");
      window.setTimeout(() => setCopyHint(null), 2000);
    } catch {
      setCopyHint("复制失败");
      window.setTimeout(() => setCopyHint(null), 2000);
    }
  }, [markdown]);

  const pdfBusyRef = useRef(false);
  const handleExportPdf = useCallback(async () => {
    if (!paperRef.current || pdfBusyRef.current) return;
    pdfBusyRef.current = true;
    setPdfBusy(true);
    try {
      const canvas = await html2canvas(paperRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#F8F9FA",
        logging: false,
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`security-report-sid-${sessionId}.pdf`);
    } finally {
      pdfBusyRef.current = false;
      setPdfBusy(false);
    }
  }, [sessionId]);

  return (
    <div
      ref={rootRef}
      className="flex h-full min-h-0 flex-col border-l border-white/10 bg-slate-950/90"
    >
      <header className="flex shrink-0 items-center gap-2 border-b border-white/10 px-2 py-2 sm:px-3">
        <FileText className="h-4 w-4 shrink-0 text-slate-500" aria-hidden />
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          分析报告
        </h2>
        {loading && (
          <div title={loadingUi.stepLine}>
            <LoadingHeaderStep
              stepIdx={loadingUi.stepIdx}
              stepText={loadingUi.stepText}
              StepIcon={loadingUi.StepIcon}
              total={LOADING_STEPS.length}
            />
          </div>
        )}
        {shareHint && (
          <span className="hidden font-mono text-[10px] text-emerald-400/90 sm:inline">
            {shareHint}
          </span>
        )}
        {copyHint && (
          <span className="hidden font-mono text-[10px] text-emerald-400/90 sm:inline">
            {copyHint}
          </span>
        )}
        <div className="ml-auto flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            className={iconBtn}
            title="分享：复制当前页面链接"
            aria-label="分享"
            onClick={handleShare}
          >
            <Share2 className="h-4 w-4" aria-hidden />
          </button>
          <button
            type="button"
            className={iconBtn}
            title={fullscreen ? "退出全屏" : "全屏查看报告"}
            aria-label={fullscreen ? "退出全屏" : "全屏"}
            onClick={toggleFullscreen}
          >
            {fullscreen ? (
              <Minimize2 className="h-4 w-4" aria-hidden />
            ) : (
              <Maximize2 className="h-4 w-4" aria-hidden />
            )}
          </button>
          {onClose && (
            <button
              type="button"
              className="rounded p-2 text-slate-400 transition-colors duration-200 hover:bg-red-900/30 hover:text-red-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40"
              title="关闭报告栏"
              aria-label="关闭报告"
              onClick={onClose}
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          )}
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {loading ? (
          <div className="mx-auto max-w-3xl px-3 py-4">
            <motion.div
              key="sk"
              initial={{ opacity: 0.75 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35 }}
            >
              <ReportSkeleton
                progressPct={loadingUi.progressPct}
                pastEstimate={loadingUi.pastEstimate}
                mm={loadingUi.mm}
                ss={loadingUi.ss}
                elapsedMs={loadingUi.elapsedMs}
                onStopGeneration={onStopGeneration}
              />
            </motion.div>
          </div>
        ) : !reportReady ? (
          <div className="mx-auto max-w-3xl px-3 py-4">
            <div className="rounded-xl border border-slate-800/60 bg-slate-900/50 p-6 shadow-xl shadow-black/20">
              <div className="animate-pulse space-y-4">
                <div className="h-4 w-1/3 rounded bg-slate-700/50" />
                <div className="space-y-2">
                  <div className="h-3 rounded bg-slate-700/50" />
                  <div className="h-3 w-5/6 rounded bg-slate-700/50" />
                  <div className="h-3 w-4/6 rounded bg-slate-700/50" />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex min-h-full flex-col">
            <div className="sticky top-0 z-10 border-b border-white/10 bg-slate-950/95 px-3 py-2.5 backdrop-blur-md sm:px-4">
              <div className="mx-auto flex max-w-3xl flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex min-w-0 flex-1 flex-col gap-1 text-[11px] leading-snug text-slate-400 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-1">
                  <span className="font-mono text-slate-300">
                    报告ID: <span className="text-cyan-400/90">SID#{sessionId}</span>
                  </span>
                  <span className="hidden text-slate-600 sm:inline" aria-hidden>
                    |
                  </span>
                  <span>生成时间: {generatedAt}</span>
                  <span className="hidden text-slate-600 sm:inline" aria-hidden>
                    |
                  </span>
                  <span className="text-slate-300">类型: {reportType}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex w-fit rounded-lg bg-white/5 p-1">
                    <button
                      type="button"
                      onClick={() => setViewMode("preview")}
                      className={`relative rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-200 ${
                        viewMode === "preview"
                          ? "text-cyan-300"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {viewMode === "preview" && (
                        <motion.span
                          layoutId="report-view-segment"
                          className="absolute inset-0 z-0 rounded-md bg-cyan-500/20"
                          transition={{
                            type: "tween",
                            duration: 0.2,
                            ease: "easeInOut",
                          }}
                        />
                      )}
                      <span className="relative z-[1]">预览</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode("markdown")}
                      className={`relative rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-200 ${
                        viewMode === "markdown"
                          ? "text-cyan-300"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {viewMode === "markdown" && (
                        <motion.span
                          layoutId="report-view-segment"
                          className="absolute inset-0 z-0 rounded-md bg-cyan-500/20"
                          transition={{
                            type: "tween",
                            duration: 0.2,
                            ease: "easeInOut",
                          }}
                        />
                      )}
                      <span className="relative z-[1]">Markdown</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={pdfBusy}
                    onClick={() => void handleExportPdf()}
                    className="inline-flex items-center rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition duration-200 hover:brightness-110 disabled:opacity-50"
                  >
                    {pdfBusy ? (
                      <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" aria-hidden />
                    ) : null}
                    导出 PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleCopyReport()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition duration-200 hover:border-white/25 hover:bg-white/10"
                    title="复制报告全文（Markdown）"
                    aria-label="复制报告全文"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden />
                    复制
                  </button>
                </div>
              </div>
            </div>

            <div className="mx-auto w-full max-w-3xl flex-1 px-3 py-4 sm:px-4 sm:py-5">
              <motion.div
                key="preview"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
              >
                <div
                  ref={paperRef}
                  className="min-h-[12rem] rounded-lg border border-black/10 bg-[#F8F9FA] p-6 font-sans shadow-[0_1px_3px_rgba(0,0,0,0.06)] sm:p-8 md:p-10"
                >
                  {viewMode === "preview" && zeroFindings ? (
                    <ReportEmptyState
                      onRescan={onRescan}
                      onExportReport={() => void handleExportPdf()}
                      exportBusy={pdfBusy}
                    />
                  ) : viewMode === "preview" ? (
                    <ReportMarkdownBody markdown={markdown} />
                  ) : (
                    <pre className="whitespace-pre-wrap break-words font-mono text-[14px] leading-[1.7] text-[#1F2937]">
                      {markdown}
                    </pre>
                  )}
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** 高密度模块卡片 */
export function ReportSectionCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-slate-800/60 bg-slate-900/50 p-6 shadow-xl shadow-black/20">
      <header className="mb-4">
        <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          {title}
        </h3>
        {subtitle && (
          <p className="mt-1 text-xs text-slate-500">
            {subtitle}
          </p>
        )}
      </header>
      <div className="text-sm leading-relaxed text-slate-300">{children}</div>
    </section>
  );
}

function highlightJsonLine(line: string): ReactNode {
  const indentMatch = line.match(/^(\s*)/);
  const indent = indentMatch?.[1] ?? "";
  const rest = line.slice(indent.length);
  const keyMatch = rest.match(/^"((?:\\.|[^"\\])*)":\s*(.*)$/);
  if (keyMatch) {
    const [, key, valuePart] = keyMatch;
    return (
      <>
        <span className="text-slate-600">{indent}</span>
        <span className="text-slate-500">&quot;</span>
        <span className="text-blue-400">{key}</span>
        <span className="text-slate-500">&quot;</span>
        <span className="text-slate-500">:</span>
        <span className="text-slate-500"> </span>
        {highlightJsonValue(valuePart)}
      </>
    );
  }
  return (
    <>
      <span className="text-slate-600">{indent}</span>
      <span className="text-slate-500">{rest}</span>
    </>
  );
}

function highlightJsonValue(v: string): ReactNode {
  const t = v.trimEnd();
  const trailing = v.slice(t.length);
  const trimmed = t.trimStart();
  const ws = t.slice(0, t.length - trimmed.length);
  if (trimmed.startsWith('"')) {
    const comma = trimmed.endsWith(",") ? "," : "";
    const raw = comma ? trimmed.slice(0, -1) : trimmed;
    const inner = raw.slice(1, -1);
    return (
      <>
        <span className="text-slate-600">{ws}</span>
        <span className="text-slate-500">&quot;</span>
        <span className="text-green-400">{inner}</span>
        <span className="text-slate-500">&quot;</span>
        {comma && <span className="text-slate-500">,</span>}
        <span className="text-slate-600">{trailing}</span>
      </>
    );
  }
  if (
    /^-?\d/.test(trimmed) ||
    trimmed === "true" ||
    trimmed === "false" ||
    trimmed === "null"
  ) {
    const comma = trimmed.endsWith(",") ? "," : "";
    const raw = comma ? trimmed.slice(0, -1) : trimmed;
    const isBool = raw === "true" || raw === "false";
    return (
      <>
        <span className="text-slate-600">{ws}</span>
        <span className={isBool ? "text-purple-400" : "text-orange-400"}>
          {raw}
        </span>
        {comma && <span className="text-slate-500">,</span>}
        <span className="text-slate-600">{trailing}</span>
      </>
    );
  }
  return <span className="text-slate-500">{v}</span>;
}

function HighlightedJsonBody({ code }: { code: string }) {
  const lines = code.replace(/\n$/, "").split("\n");
  return (
    <code className="block">
      {lines.map((line, i) => (
        <div key={i} className="whitespace-pre">
          {highlightJsonLine(line)}
        </div>
      ))}
    </code>
  );
}

/** 代码/JSON 工件：顶栏 + Tailwind 模拟 JSON 高亮 + 复制 */
export function ReportCodeBlock({
  filename,
  code,
  lang = "json",
}: {
  filename: string;
  code: string;
  lang?: string;
}) {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }, [code]);

  const isJson = lang.toLowerCase() === "json";

  return (
    <div className="rounded-lg overflow-hidden border border-slate-700/50 bg-slate-950/60 backdrop-blur-sm">
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/60 border-b border-slate-800/60">
        <div className="flex items-center gap-2 min-w-0">
          <FileCode2 className="w-4 h-4 text-slate-400" aria-hidden />
          <code className="text-xs font-mono text-slate-300 truncate">
            {filename}
          </code>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-cyan-400 font-mono uppercase">
            {lang}
          </span>
          <button
            type="button"
            onClick={copy}
            className="h-7 w-7 inline-flex items-center justify-center rounded hover:bg-slate-800 transition"
            title="复制"
            aria-label="复制代码"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden />
            ) : (
              <Copy className="w-3.5 h-3.5 text-slate-400" aria-hidden />
            )}
          </button>
        </div>
      </div>

      <div className="p-4 bg-slate-900/50 overflow-x-auto">
        <pre className="text-sm font-mono leading-relaxed text-slate-200">
          {isJson ? <HighlightedJsonBody code={code} /> : <code>{code}</code>}
        </pre>
      </div>
    </div>
  );
}

const logLevelClass: Record<string, string> = {
  INFO: "text-emerald-400/90",
  WARN: "text-amber-400/90",
  ERROR: "text-red-400/90",
};

/** 报告内日志块：解析 [LEVEL] 前缀着色 */
export function ReportLogBlock({ lines }: { lines: string[] }) {
  return (
    <div className="rounded-lg border border-slate-800/60 bg-black/40 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/40 border-b border-slate-800/60">
        <div>
          <h4 className="text-xs font-semibold text-slate-300">流水线日志</h4>
          <p className="text-xs text-slate-500 mt-0.5">节选 · 与左侧 agent 流对齐</p>
        </div>
      </div>
      <div className="p-4 font-mono text-xs space-y-1.5">
      {lines.map((line, i) => {
        const m = line.match(/^\[(INFO|WARN|ERROR)\]\s*(.*)$/);
        if (m) {
          const [, lvl, rest] = m;
          return (
            <div key={i} className="flex items-start gap-2">
              <span className="text-slate-600 select-none w-4">{i + 1}</span>
              <span className={`w-14 ${logLevelClass[lvl] ?? "text-slate-500"}`}>
                [{lvl}]
              </span>
              <span className="text-slate-300">{rest}</span>
            </div>
          );
        }
        return (
          <div key={i} className="flex items-start gap-2 text-slate-300">
            <span className="text-slate-600 select-none w-4">{i + 1}</span>
            <span className="text-slate-500">{line}</span>
          </div>
        );
      })}
      </div>
    </div>
  );
}
