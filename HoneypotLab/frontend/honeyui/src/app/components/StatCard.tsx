import { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  variant?: "default" | "danger" | "warning" | "success";
}

export function StatCard({ label, value, subtitle, icon: Icon, variant = "default" }: StatCardProps) {
  const colors = {
    default: { value: "#a78bfa", icon: "#a78bfa" },
    danger: { value: "#ef4444", icon: "#ef4444" },
    warning: { value: "#f59e0b", icon: "#f59e0b" },
    success: { value: "#10b981", icon: "#10b981" },
  };

  const color = colors[variant];

  return (
    <div className="bg-[#12151f] border border-[#1e293b] rounded-lg p-5 relative overflow-hidden hover:border-[#334155] transition-colors">
      <Icon
        className="absolute top-4 right-4 opacity-10"
        style={{ color: color.icon }}
        size={40}
      />
      <div className="text-[11px] text-[#64748b] tracking-[0.1em] uppercase mb-2.5">
        {label}
      </div>
      <div
        className="text-[2.1rem] font-bold font-mono leading-none"
        style={{ color: color.value }}
      >
        {value}
      </div>
      {subtitle && (
        <div className="text-xs text-[#64748b] mt-1.5">{subtitle}</div>
      )}
    </div>
  );
}
