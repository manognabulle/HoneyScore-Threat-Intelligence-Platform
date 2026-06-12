import { Topbar } from "../components/Topbar";
import { Settings as SettingsIcon, Bell, Database, Shield, User } from "lucide-react";

export function Settings() {
  return (
    <div className="flex-1">
      <Topbar title="SYSTEM" subtitle="Settings" />

      <div className="p-7">
        <div className="text-lg font-semibold text-[#e2e8f0] mb-1">System Settings</div>
        <div className="text-xs text-[#64748b] mb-6 font-mono">
          Configure honeypot and dashboard preferences
        </div>

        <div className="grid gap-4">
          {[
            { icon: Bell, title: "Notifications", desc: "Configure alert thresholds and notification channels" },
            { icon: Database, title: "Data Retention", desc: "Manage log retention and archival policies" },
            { icon: Shield, title: "Security", desc: "Update security rules and access controls" },
            { icon: User, title: "User Profile", desc: "Manage your account settings and preferences" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="bg-[#12151f] border border-[#1e293b] rounded-lg p-5 hover:border-[#334155] transition-colors cursor-pointer">
                <div className="flex items-start gap-4">
                  <Icon className="w-5 h-5 text-[#a78bfa] mt-0.5" />
                  <div className="flex-1">
                    <div className="font-semibold text-[#e2e8f0] mb-1">{item.title}</div>
                    <div className="text-sm text-[#64748b]">{item.desc}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
