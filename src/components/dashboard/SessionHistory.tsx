import { MessageSquare, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";

export interface SessionItem {
  id: string;
  title: string;
  updatedAt: string;
  preview?: string;
}

interface SessionHistoryProps {
  sessions: SessionItem[];
  activeId: string;
  onSelect: (id: string) => void;
}

export function SessionHistory({
  sessions,
  activeId,
  onSelect,
}: SessionHistoryProps) {
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return sessions;
    return sessions.filter((s) => {
      const hay = `${s.title} ${s.preview ?? ""} ${s.updatedAt}`.toLowerCase();
      return hay.includes(t);
    });
  }, [q, sessions]);

  return (
    <div className="flex max-h-[28vh] shrink-0 flex-col border-b border-white/10 bg-slate-900/55">
      <div className="flex shrink-0 items-center justify-between border-b border-white/5 px-3 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            会话
          </span>
          <span className="font-mono text-[10px] leading-tight text-slate-600">
            {filtered.length}/{sessions.length}
          </span>
        </div>
        <button
          type="button"
          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-slate-950/60 text-slate-400 transition hover:border-cyan-500/25 hover:text-cyan-300"
          title="新建会话（示例）"
          aria-label="新建会话"
          onClick={() => {}}
        >
          <Plus className="h-4 w-4" aria-hidden />
        </button>
      </div>

      <div className="px-3 pb-2 pt-2">
        <div className="flex items-center gap-2 rounded-md border border-white/10 bg-slate-950/60 px-2 py-1.5">
          <Search className="h-3.5 w-3.5 text-slate-600" aria-hidden />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="搜索会话…"
            className="w-full bg-transparent text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none"
          />
          {q.trim() !== "" && (
            <button
              type="button"
              className="font-mono text-[10px] text-slate-600 hover:text-slate-300"
              onClick={() => setQ("")}
            >
              ESC
            </button>
          )}
        </div>
      </div>

      <ul className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-1.5 pb-2">
        {filtered.map((s) => {
          const selected = s.id === activeId;
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => onSelect(s.id)}
                className={`flex w-full items-start gap-2 rounded-md border px-2 py-2 text-left transition-colors ${
                  selected
                    ? "border-cyan-500/25 bg-slate-800/90"
                    : "border-transparent hover:bg-slate-950/80"
                }`}
              >
                <MessageSquare
                  className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                    selected ? "text-cyan-500/80" : "text-slate-600"
                  }`}
                  aria-hidden
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-slate-200">
                    {s.title}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] leading-tight text-slate-600">
                    {s.updatedAt}
                  </p>
                  {s.preview && (
                    <p className="mt-1 line-clamp-2 font-mono text-[10px] leading-tight text-slate-500">
                      {s.preview}
                    </p>
                  )}
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
