import {
  CheckCircle2,
  Clock,
  Wrench,
  XCircle,
} from "lucide-react";

const STATUS_CONFIG: Record<
  string,
  { label: string; className: string; icon: typeof Clock }
> = {
  pending: {
    label: "Menunggu Pengecekan",
    className: "border-amber-300 bg-amber-50 text-amber-800",
    icon: Clock,
  },
  in_progress: {
    label: "Dalam Perbaikan",
    className: "border-sky-300 bg-sky-50 text-sky-800",
    icon: Wrench,
  },
  resolved: {
    label: "Selesai",
    className: "border-emerald-300 bg-emerald-50 text-emerald-800",
    icon: CheckCircle2,
  },
  rejected: {
    label: "Ditolak",
    className: "border-rose-300 bg-rose-50 text-rose-800",
    icon: XCircle,
  },
};

const DAMAGE_LABELS: Record<string, string> = {
  lubang: "Jalan Berlubang",
  retak: "Jalan Retak",
  amblas: "Jalan Amblas",
  lainnya: "Lainnya",
};

export function getDamageLabel(damageType: string): string {
  return DAMAGE_LABELS[damageType] ?? damageType;
}

export function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;
  const Icon = cfg.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${cfg.className}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {cfg.label}
    </span>
  );
}
