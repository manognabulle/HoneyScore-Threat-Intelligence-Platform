import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

interface TopbarProps {
  title: string;
  subtitle: string;
}

export function Topbar({ title, subtitle }: TopbarProps) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-[#0f1219] border-b border-[#1e293b] px-7 py-3 flex items-center justify-between sticky top-0 z-40">
      <div className="text-sm text-[#64748b] font-mono">
        <span className="text-[#a78bfa]">{title}</span> / {subtitle}
      </div>
      <div className="flex items-center gap-4">
        <div className="font-mono text-xs text-[#64748b]">
          {time.toUTCString().split(" ")[4]} UTC
        </div>
        <button
          onClick={() => window.location.reload()}
          className="bg-transparent border border-[#1e293b] text-[#a78bfa] px-3 py-1.5 rounded text-xs hover:bg-[rgba(167,139,250,0.08)] transition-colors flex items-center gap-2"
        >
          <RefreshCw className="w-3 h-3" />
          Refresh
        </button>
      </div>
    </div>
  );
}
