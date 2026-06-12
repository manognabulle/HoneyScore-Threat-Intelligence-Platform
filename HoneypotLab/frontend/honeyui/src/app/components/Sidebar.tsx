import { Link, useLocation } from "react-router";
import { LayoutDashboard, Users, Activity, Shield, Settings } from "lucide-react";

export function Sidebar() {
  const location = useLocation();

  const navItems = [
    { path: "/", icon: LayoutDashboard, label: "Overview", section: "Monitoring" },
    { path: "/attackers", icon: Users, label: "Attackers", section: "Monitoring" },
    { path: "/timeline", icon: Activity, label: "Timeline", section: "Monitoring" },
    { path: "/mitre", icon: Shield, label: "MITRE ATT&CK", section: "Intelligence" },
    { path: "/settings", icon: Settings, label: "Settings", section: "System" },
  ];

  const sections = ["Monitoring", "Intelligence", "System"];

  return (
    <nav className="w-60 min-h-screen bg-[#0f1219] border-r border-[#1e293b] flex flex-col fixed top-0 left-0 bottom-0 z-50">
      <div className="px-5 py-6 border-b border-[#1e293b]">
        <div className="font-mono text-lg font-bold text-[#a78bfa] tracking-wide flex items-center gap-2">
          🍯 HoneyScore
        </div>
        <div className="text-[10px] text-[#64748b] tracking-[0.12em] uppercase mt-1">
          Threat Intelligence
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {sections.map((section) => (
          <div key={section}>
            <div className="px-5 pt-4 pb-2 text-[10px] text-[#64748b] tracking-[0.14em] uppercase">
              {section}
            </div>
            {navItems
              .filter((item) => item.section === section)
              .map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-3 px-5 py-2.5 text-sm transition-all border-l-3 ${
                      isActive
                        ? "text-[#a78bfa] bg-[rgba(167,139,250,0.08)] border-l-[#a78bfa]"
                        : "text-[#94a3b8] hover:text-[#a78bfa] hover:bg-[rgba(167,139,250,0.05)] border-l-transparent"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
          </div>
        ))}
      </div>

      <div className="mt-auto px-5 py-4 border-t border-[#1e293b] text-xs text-[#64748b] font-mono">
        <span className="inline-block w-2 h-2 bg-[#10b981] rounded-full mr-2 animate-pulse"></span>
        Live — Honeypot Active
      </div>
    </nav>
  );
}
