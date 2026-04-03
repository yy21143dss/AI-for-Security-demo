import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Star, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

export type FeedbackMode = "negative" | "positive";

export type FeedbackIssueType =
  | "输出被截断或文件缺失"
  | "输出过于简单"
  | "排版/视觉不美观"
  | "事实性错误"
  | "未遵循指令"
  | "遗忘或混淆上下文"
  | "积分/成本消耗过高"
  | "举报不当内容"
  | "其他";

export interface FeedbackPayload {
  rating: number; // 1-5
  mode: FeedbackMode;
  issueType?: FeedbackIssueType;
  comment?: string;
  improve?: boolean;
  skipped?: boolean;
}

const ISSUE_OPTIONS: FeedbackIssueType[] = [
  "输出被截断或文件缺失",
  "输出过于简单",
  "排版/视觉不美观",
  "事实性错误",
  "未遵循指令",
  "遗忘或混淆上下文",
  "积分/成本消耗过高",
  "举报不当内容",
  "其他",
];

function clampRating(r: number) {
  return Math.max(1, Math.min(5, Math.round(r)));
}

function StarsStatic({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => {
        const v = i + 1;
        const on = v <= rating;
        return (
          <Star
            key={v}
            className={`h-4 w-4 ${on ? "text-yellow-400" : "text-slate-300/50"}`}
            fill={on ? "currentColor" : "none"}
            aria-hidden
          />
        );
      })}
    </div>
  );
}

function Dropdown({
  value,
  onChange,
  placeholder = "选择问题类型",
}: {
  value?: FeedbackIssueType;
  onChange: (v: FeedbackIssueType) => void;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-left text-sm text-slate-100 transition hover:bg-slate-950/55"
      >
        <span className={value ? "text-slate-100" : "text-slate-500"}>
          {value ?? placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-slate-500 transition ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className="absolute z-50 mt-2 w-full overflow-hidden rounded-xl border border-white/10 bg-slate-950 shadow-2xl"
          >
            <div className="max-h-56 overflow-y-auto p-1">
              {ISSUE_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    onChange(opt);
                    setOpen(false);
                  }}
                  className="w-full rounded-lg px-3 py-2 text-left text-sm text-slate-100 transition hover:bg-white/5"
                >
                  {opt}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function TaskFeedback({
  statusLabel = "任务已完成",
  rating = 0,
  submitted = false,
  onSubmit,
}: {
  statusLabel?: string;
  rating?: number; // 0 表示未评分
  submitted?: boolean;
  onSubmit: (payload: FeedbackPayload) => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [hoverRating, setHoverRating] = useState(0);
  const [selectedRating, setSelectedRating] = useState<number>(rating);
  const [modalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState<FeedbackMode>("negative");
  const [issueType, setIssueType] = useState<FeedbackIssueType | undefined>();
  const [comment, setComment] = useState("");
  const [improve, setImprove] = useState(true);

  const effectiveRating = hoverRating || selectedRating || 0;

  const canSubmitNegative = useMemo(() => {
    if (!modalOpen) return false;
    if (mode !== "negative") return true;
    return true; // 低/中分：问题类型与留言均可选
  }, [modalOpen, mode]);

  const openForRating = (r: number) => {
    const v = clampRating(r);
    setSelectedRating(v);
    setMode(v <= 3 ? "negative" : "positive");
    setModalOpen(true);
  };

  useEffect(() => {
    if (!modalOpen) return;
    const onDown = (e: MouseEvent) => {
      const el = rootRef.current;
      if (!el) return;
      if (e.target instanceof Node && !el.contains(e.target)) {
        setModalOpen(false);
      }
    };
    window.addEventListener("mousedown", onDown, true);
    return () => window.removeEventListener("mousedown", onDown, true);
  }, [modalOpen]);

  if (submitted) {
    return (
      <div className="my-1 flex items-center justify-between rounded-lg border border-white/10 bg-slate-900/30 px-3 py-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
            <Check className="h-4 w-4" aria-hidden />
          </span>
          <span className="text-sm font-medium text-emerald-300">{statusLabel}</span>
        </div>
        <span className="text-xs text-slate-500">感谢反馈</span>
      </div>
    );
  }

  return (
    <>
      <div ref={rootRef} className="relative">
      <div className="my-1 flex items-center justify-between rounded-lg border border-white/10 bg-slate-900/40 px-3 py-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
            <Check className="h-4 w-4" aria-hidden />
          </span>
          <span className="text-sm font-medium text-emerald-300">{statusLabel}</span>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="flex items-center gap-0.5"
            onMouseLeave={() => setHoverRating(0)}
          >
            {Array.from({ length: 5 }).map((_, i) => {
              const v = i + 1;
              const on = v <= (hoverRating || selectedRating || 0);
              return (
                <button
                  key={v}
                  type="button"
                  onMouseEnter={() => {
                    setHoverRating(v);
                    // 触摸即弹出：无需点击
                    openForRating(v);
                  }}
                  onFocus={() => {
                    setHoverRating(v);
                    openForRating(v);
                  }}
                  onBlur={() => setHoverRating(0)}
                  className={`rounded p-0.5 transition ${
                    on ? "text-yellow-400" : "text-slate-500 hover:text-slate-300"
                  } hover:scale-110 focus:scale-110`}
                  aria-label={`评分 ${v} 星`}
                  title={`评分 ${v} 星`}
                >
                  <Star
                    className="h-4 w-4"
                    fill={on ? "currentColor" : "none"}
                    aria-hidden
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 top-full z-[200] mt-2 w-[min(320px,calc(100vw-2rem))] rounded-xl border border-white/10 bg-slate-950/95 shadow-2xl backdrop-blur"
          >
              <div className="flex items-start justify-between gap-3 border-b border-white/10 px-3.5 py-2.5">
                <div>
                  <h3 className="text-sm font-semibold text-slate-100">反馈</h3>
                  <div className="mt-2">
                    <StarsStatic rating={selectedRating || effectiveRating || 1} />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg p-2 text-slate-500 transition hover:bg-white/5 hover:text-slate-200"
                  aria-label="关闭"
                  title="关闭"
                >
                  <X className="h-5 w-5" aria-hidden />
                </button>
              </div>

              <div className="max-h-[30vh] space-y-3 overflow-y-auto px-3.5 py-3">
                {mode === "negative" ? (
                  <>
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-slate-200">
                        问题类型
                        <span className="ml-2 text-[11px] font-normal text-slate-500">
                          （可选）
                        </span>
                      </label>
                      <Dropdown value={issueType} onChange={setIssueType} />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-medium text-slate-200">
                        备注
                        <span className="ml-2 text-[11px] font-normal text-slate-500">
                          （可选）
                        </span>
                      </label>
                      <textarea
                        rows={3}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="额外反馈"
                        className="w-full resize-none rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                      />
                    </div>

                    <label className="flex items-center gap-2 text-xs text-slate-300">
                      <input
                        type="checkbox"
                        checked={improve}
                        onChange={(e) => setImprove(e.target.checked)}
                        className="h-4 w-4 rounded border-white/20 bg-slate-950/40"
                      />
                      通过我的反馈帮助本产品改进
                    </label>
                  </>
                ) : (
                  <>
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-slate-200">
                        留言
                        <span className="ml-2 text-[11px] font-normal text-slate-500">
                          （可选）
                        </span>
                      </label>
                      <textarea
                        rows={3}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="哪里做得好？或者有什么建议..."
                        className="w-full resize-none rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                      />
                    </div>
                  </>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-white/10 px-3.5 py-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onSubmit({
                      rating: clampRating(selectedRating || (mode === "negative" ? 1 : 4)),
                      mode,
                      skipped: true,
                    });
                    setModalOpen(false);
                  }}
                  className="rounded-lg px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-white/5 hover:text-slate-200"
                >
                  跳过评论
                </button>
                <button
                  type="button"
                  disabled={mode === "negative" ? !canSubmitNegative : false}
                  onClick={() => {
                    if (mode === "negative") {
                      onSubmit({
                        rating: clampRating(selectedRating || 1),
                        mode,
                        issueType,
                        comment: comment.trim() ? comment.trim() : undefined,
                        improve,
                      });
                    } else {
                      onSubmit({
                        rating: clampRating(selectedRating || 4),
                        mode,
                        comment: comment.trim() ? comment.trim() : undefined,
                      });
                    }
                    setModalOpen(false);
                  }}
                  className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-950 transition hover:bg-white disabled:opacity-40"
                >
                  提交
                </button>
              </div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </>
  );
}

