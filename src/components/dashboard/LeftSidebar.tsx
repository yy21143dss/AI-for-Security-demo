import { motion } from "framer-motion";
import {
  BookOpen,
  Bot,
  Folder,
  Plus,
  Search,
  Shield,
  SlidersHorizontal,
} from "lucide-react";
import { useMemo, useState } from "react";
import type { SessionItem } from "./SessionHistory";

export function LeftSidebar({
  sessions,
  activeId,
  onSelect,
}: {
  sessions: SessionItem[];
  activeId: string;
  onSelect: (id: string) => void;
}) {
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
    <aside className="dash-dark-chrome flex h-screen min-h-0 w-full max-w-none flex-col border-b border-white/10 bg-slate-950/95 lg:w-72 lg:border-b-0 lg:border-r lg:border-white/10">
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-3 py-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-cyan-500/20 bg-cyan-950/30 text-cyan-300">
            <Shield className="h-4 w-4" aria-hidden />
          </span>
          <div className="leading-tight">
            <div className="text-sm font-semibold text-slate-100">
              AI for Security
            </div>
            <div className="font-mono text-[10px] text-slate-600">
              SOC console
            </div>
          </div>
        </div>
        <button
          type="button"
          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-slate-950/60 text-slate-400 transition hover:border-cyan-500/25 hover:text-cyan-300"
          title="新建对话（示例）"
          aria-label="新建对话"
          onClick={() => {}}
        >
          <Plus className="h-4 w-4" aria-hidden />
        </button>
      </div>

      <nav className="flex shrink-0 flex-col gap-1 border-b border-white/10 p-2">
        <SidebarNavItem icon={SlidersHorizontal} label="新建任务" active />
        <SidebarNavItem icon={Bot} label="Agents" />
        <SidebarNavItem icon={Search} label="搜索" />
        <SidebarNavItem icon={BookOpen} label="库" />
        <SidebarNavItem icon={Folder} label="项目" />
      </nav>

      <div className="flex min-h-0 flex-1 flex-col">
        <div className="px-3 pb-2 pt-3">
          <div className="flex items-center gap-2 rounded-md border border-white/10 bg-slate-950/60 px-2 py-1.5">
            <Search className="h-3.5 w-3.5 text-slate-600" aria-hidden />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="搜索对话…"
              className="w-full bg-transparent text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="px-3 pb-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              对话
            </span>
            <span className="font-mono text-[10px] text-slate-600">
              {filtered.length}/{sessions.length}
            </span>
          </div>
        </div>

        <ul className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
          {filtered.map((s) => {
            const selected = s.id === activeId;
            return (
              <li key={s.id} className="py-0.5">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.99 }}
                  onClick={() => onSelect(s.id)}
                  className={`flex w-full items-stretch rounded-md border text-left transition ${
                    selected
                      ? "border-[#ffffff10] bg-[rgba(59,130,246,0.15)]"
                      : "border-[rgba(255,255,255,0.06)] bg-transparent hover:bg-slate-950/70 hover:border-[#ffffff22]"
                  }`}
                >
                  <span
                    className={`w-0.5 shrink-0 rounded-l-md ${
                      selected
                        ? "bg-blue-500 shadow-[0_0_14px_rgba(59,130,246,0.45)]"
                        : "bg-transparent"
                    }`}
                    aria-hidden
                  />
                  <div className="flex flex-1 items-start gap-2 px-3 py-2.5">
                    <span
                      className={`mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-md border ${
                        selected
                          ? "border-cyan-500/20 bg-cyan-950/30 text-cyan-300"
                          : "border-white/10 bg-slate-950/40 text-slate-500"
                      }`}
                    >
                      <Bot className="h-3.5 w-3.5" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 truncate text-[14px] font-semibold text-[#FFFFFF]">
                          {s.title}
                        </div>
                        <span className="ml-3 shrink-0 whitespace-nowrap text-[12px] leading-tight text-[#6B7280]">
                          {s.updatedAt}
                        </span>
                      </div>
                      {s.preview && (
                        <div className="mt-1 line-clamp-2 text-[12px] font-normal leading-[1.4] text-[#9CA3AF]">
                          {s.preview}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="shrink-0 border-t border-white/10 px-3 py-2">
        <a
          href="#/login"
          className="font-mono text-[10px] text-slate-600 transition hover:text-cyan-400"
        >
          返回登录页
        </a>
      </div>
    </aside>
  );
}

function SidebarNavItem({
  icon: Icon,
  label,
  active = false,
}: {
  icon: typeof Shield;
  label: string;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      className={`flex items-center gap-2 rounded-md px-2 py-2 text-left text-xs transition ${
        active
          ? "bg-slate-900/60 text-slate-100"
          : "text-slate-400 hover:bg-slate-950/60 hover:text-slate-200"
      }`}
      onClick={() => {}}
    >
      <Icon className="h-4 w-4 text-slate-500" aria-hidden />
      <span className="truncate">{label}</span>
    </button>
  );
}

