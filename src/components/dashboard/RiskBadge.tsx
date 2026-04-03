import { AlertTriangle, ShieldAlert, ShieldOff } from "lucide-react";

export type RiskLevel = "critical" | "high" | "medium" | "low";

const levelConfig: Record<
  RiskLevel,
  {
    label: string;
    className: string;
    icon: typeof ShieldAlert;
    pulseDot?: boolean;
  }
> = {
  critical: {
    label: "CRITICAL",
    className:
      "bg-red-600 text-white ring-1 ring-red-400/50 shadow-[0_0_20px_rgba(220,38,38,0.45)]",
    icon: ShieldAlert,
    pulseDot: true,
  },
  high: {
    label: "HIGH",
    className:
      "bg-orange-600 text-white ring-1 ring-orange-400/40 shadow-[0_0_12px_rgba(234,88,12,0.35)]",
    icon: AlertTriangle,
  },
  medium: {
    label: "MEDIUM",
    className: "bg-amber-600/90 text-slate-950 ring-1 ring-amber-500/40",
    icon: AlertTriangle,
  },
  low: {
    label: "LOW",
    className:
      "bg-slate-600 text-slate-100 ring-1 ring-slate-500/40",
    icon: ShieldOff,
  },
};

interface RiskBadgeProps {
  level: RiskLevel;
  /** 例如 CVSS 8.1 */
  cvss?: string;
  className?: string;
}

export function RiskBadge({ level, cvss, className = "" }: RiskBadgeProps) {
  const cfg = levelConfig[level];
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide ${cfg.className} ${className}`}
    >
      {cfg.pulseDot && (
        <span className="relative flex h-2 w-2 shrink-0">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-200 opacity-70" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
        </span>
      )}
      {!cfg.pulseDot && <Icon className="h-3 w-3 shrink-0 opacity-90" aria-hidden />}
      {cfg.label}
      {cvss != null && cvss !== "" && (
        <span className="ml-0.5 border-l border-white/25 pl-1.5 font-mono normal-case tracking-normal">
          CVSS {cvss}
        </span>
      )}
    </span>
  );
}
