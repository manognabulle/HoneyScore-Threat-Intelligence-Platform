import { Topbar } from "../components/Topbar";
import { StatCard } from "../components/StatCard";
import { Shield, Target, Users, TrendingUp } from "lucide-react";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export function Mitre() {
  const topTechniques = [
    { id: "T1110", name: "Brute Force", count: 245 },
    { id: "T1078", name: "Valid Accounts", count: 189 },
    { id: "T1059", name: "Command Execution", count: 156 },
    { id: "T1021", name: "Remote Services", count: 98 },
    { id: "T1190", name: "Exploit Public-Facing", count: 76 },
  ];

  const tacticData = [
    { name: "Initial Access", value: 245, color: "#ef4444" },
    { name: "Execution", value: 189, color: "#f59e0b" },
    { name: "Persistence", value: 124, color: "#a78bfa" },
    { name: "Credential Access", value: 98, color: "#10b981" },
    { name: "Discovery", value: 67, color: "#06b6d4" },
  ];

  const techniques = [
    {
      id: "T1110",
      name: "Brute Force",
      tactic: "Credential Access",
      tacticKey: "credential",
      subtechnique: "T1110.001",
      events: 245,
      attackers: 42,
      severity: "high",
      firstSeen: "2024-05-10 08:23:15",
    },
    {
      id: "T1078",
      name: "Valid Accounts",
      tactic: "Initial Access",
      tacticKey: "initial",
      subtechnique: "—",
      events: 189,
      attackers: 35,
      severity: "high",
      firstSeen: "2024-05-11 12:45:22",
    },
    {
      id: "T1059",
      name: "Command and Scripting Interpreter",
      tactic: "Execution",
      tacticKey: "execution",
      subtechnique: "T1059.004",
      events: 156,
      attackers: 28,
      severity: "medium",
      firstSeen: "2024-05-12 16:12:33",
    },
  ];

  const matrix = [
    { name: "Reconnaissance", techniques: [
      { id: "T1595", name: "Active Scanning", count: 24 },
      { id: "T1592", name: "Gather Victim Host Info", count: 0 },
      { id: "T1589", name: "Gather Victim Identity Info", count: 0 },
    ]},
    { name: "Initial Access", techniques: [
      { id: "T1190", name: "Exploit Public-Facing", count: 76 },
      { id: "T1078", name: "Valid Accounts", count: 189 },
      { id: "T1133", name: "External Remote Services", count: 45 },
    ]},
    { name: "Execution", techniques: [
      { id: "T1059", name: "Command Execution", count: 156 },
      { id: "T1203", name: "Exploitation for Client", count: 0 },
      { id: "T1053", name: "Scheduled Task/Job", count: 12 },
    ]},
    { name: "Persistence", techniques: [
      { id: "T1098", name: "Account Manipulation", count: 34 },
      { id: "T1136", name: "Create Account", count: 28 },
      { id: "T1543", name: "Create/Modify Service", count: 0 },
    ]},
    { name: "Credential Access", techniques: [
      { id: "T1110", name: "Brute Force", count: 245 },
      { id: "T1555", name: "Credentials from Password Stores", count: 0 },
      { id: "T1056", name: "Input Capture", count: 0 },
    ]},
  ];

  const tacticColors: Record<string, string> = {
    credential: "bg-[rgba(167,139,250,0.12)] text-[#a78bfa] border-[rgba(167,139,250,0.3)]",
    initial: "bg-[rgba(239,68,68,0.12)] text-[#ef4444] border-[rgba(239,68,68,0.3)]",
    execution: "bg-[rgba(245,158,11,0.12)] text-[#f59e0b] border-[rgba(245,158,11,0.3)]",
    persistence: "bg-[rgba(16,185,129,0.12)] text-[#10b981] border-[rgba(16,185,129,0.3)]",
    discovery: "bg-[rgba(6,182,212,0.12)] text-[#06b6d4] border-[rgba(6,182,212,0.3)]",
  };

  return (
    <div className="flex-1">
      <Topbar title="MITRE ATT&CK" subtitle="Technique Mapping" />

      <div className="p-7">
        <div className="text-lg font-semibold text-[#e2e8f0] mb-1">MITRE ATT&CK Coverage</div>
        <div className="text-xs text-[#64748b] mb-6 font-mono">
          24 techniques mapped across 8 tactics
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          <StatCard label="Techniques Observed" value="24" icon={Shield} />
          <StatCard label="Tactics Covered" value="8" icon={Target} variant="warning" />
          <StatCard label="Top Technique Hits" value="245" icon={TrendingUp} variant="danger" />
          <StatCard label="Attackers Using TTPs" value="42" icon={Users} variant="success" />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-4">
          <div className="lg:col-span-2 bg-[#12151f] border border-[#1e293b] rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#1e293b]">
              <div className="text-sm font-semibold text-[#e2e8f0]">Top MITRE Techniques</div>
            </div>
            <div className="p-5">
              <ResponsiveContainer width="100%" height={380}>
                <BarChart data={topTechniques} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis type="number" stroke="#64748b" style={{ fontSize: '12px' }} />
                  <YAxis type="category" dataKey="name" stroke="#64748b" style={{ fontSize: '12px' }} width={180} />
                  <Tooltip contentStyle={{ backgroundColor: '#12151f', border: '1px solid #1e293b', borderRadius: '8px' }} />
                  <Bar dataKey="count" fill="#a78bfa" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-[#12151f] border border-[#1e293b] rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#1e293b]">
              <div className="text-sm font-semibold text-[#e2e8f0]">Events by Tactic</div>
            </div>
            <div className="p-5">
              <ResponsiveContainer width="100%" height={380}>
                <PieChart>
                  <Pie data={tacticData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={2} dataKey="value" label>
                    {tacticData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#12151f', border: '1px solid #1e293b', borderRadius: '8px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* ATT&CK Matrix */}
        <div className="bg-[#12151f] border border-[#1e293b] rounded-lg overflow-hidden mb-4">
          <div className="px-5 py-3.5 border-b border-[#1e293b] flex items-center justify-between flex-wrap gap-2">
            <div className="text-sm font-semibold text-[#e2e8f0]">ATT&CK Navigator Matrix</div>
            <div className="flex items-center gap-3 text-xs text-[#64748b]">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 bg-[rgba(245,158,11,0.3)] rounded-sm" />
                <span>Observed</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 bg-[rgba(239,68,68,0.3)] rounded-sm" />
                <span>High Freq</span>
              </div>
              <span className="text-[10px] bg-[rgba(167,139,250,0.12)] text-[#a78bfa] border border-[#7c3aed] rounded px-2 py-0.5 font-mono">
                24 / 200 techniques
              </span>
            </div>
          </div>
          <div className="p-5 overflow-x-auto">
            <div className="flex gap-2 min-w-max">
              {matrix.map((tactic) => (
                <div key={tactic.name} className="w-40 flex-shrink-0">
                  <div className="bg-[#1e293b] border border-[#334155] rounded-t px-2.5 py-2 text-[11px] font-bold uppercase tracking-wider text-[#a78bfa] text-center">
                    {tactic.name}
                  </div>
                  {tactic.techniques.map((tech, idx) => (
                    <div
                      key={tech.id}
                      className={`border border-t-0 border-[#334155] px-2.5 py-2 text-xs cursor-pointer transition-all ${
                        idx === tactic.techniques.length - 1 ? "rounded-b" : ""
                      } ${
                        tech.count > 0
                          ? tech.count >= 100
                            ? "bg-[rgba(239,68,68,0.14)] hover:bg-[rgba(239,68,68,0.2)]"
                            : "bg-[rgba(245,158,11,0.12)] hover:bg-[rgba(245,158,11,0.18)]"
                          : "bg-[#0a0d14] opacity-40"
                      }`}
                    >
                      <div className={`font-mono text-[10px] ${tech.count > 0 ? (tech.count >= 100 ? "text-[#ef4444]" : "text-[#f59e0b]") : "text-[#64748b]"}`}>
                        {tech.id}
                      </div>
                      <div className={`mt-0.5 leading-tight ${tech.count > 0 ? "text-[#e2e8f0]" : "text-[#64748b]"}`}>{tech.name}</div>
                      {tech.count > 0 && <div className="font-mono text-[10px] text-[#64748b] mt-1">{tech.count} events</div>}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Techniques Table */}
        <div className="bg-[#12151f] border border-[#1e293b] rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#1e293b]">
            <div className="text-sm font-semibold text-[#e2e8f0]">All Observed Techniques</div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#0f1219] border-b border-[#1e293b]">
                  <th className="text-[11px] text-[#64748b] uppercase tracking-wider px-4 py-2.5 text-left font-medium">Technique ID</th>
                  <th className="text-[11px] text-[#64748b] uppercase tracking-wider px-4 py-2.5 text-left font-medium">Name</th>
                  <th className="text-[11px] text-[#64748b] uppercase tracking-wider px-4 py-2.5 text-left font-medium">Tactic</th>
                  <th className="text-[11px] text-[#64748b] uppercase tracking-wider px-4 py-2.5 text-left font-medium">Subtechnique</th>
                  <th className="text-[11px] text-[#64748b] uppercase tracking-wider px-4 py-2.5 text-left font-medium">Events</th>
                  <th className="text-[11px] text-[#64748b] uppercase tracking-wider px-4 py-2.5 text-left font-medium">Attackers</th>
                  <th className="text-[11px] text-[#64748b] uppercase tracking-wider px-4 py-2.5 text-left font-medium">Severity</th>
                  <th className="text-[11px] text-[#64748b] uppercase tracking-wider px-4 py-2.5 text-left font-medium">First Seen</th>
                  <th className="text-[11px] text-[#64748b] uppercase tracking-wider px-4 py-2.5 text-left font-medium">Reference</th>
                </tr>
              </thead>
              <tbody>
                {techniques.map((tech) => (
                  <tr key={tech.id} className="border-b border-[#1e293b] hover:bg-[rgba(167,139,250,0.03)]">
                    <td className="px-4 py-2.5 font-mono text-[#f59e0b]">{tech.id}</td>
                    <td className="px-4 py-2.5 font-medium text-[#e2e8f0]">{tech.name}</td>
                    <td className="px-4 py-2.5">
                      <span className={`text-[10px] font-mono uppercase px-2 py-1 rounded border ${tacticColors[tech.tacticKey]}`}>
                        {tech.tactic}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs text-[#64748b]">{tech.subtechnique}</td>
                    <td className="px-4 py-2.5 font-mono">{tech.events}</td>
                    <td className="px-4 py-2.5 font-mono">{tech.attackers}</td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`text-[10px] font-mono font-bold tracking-wider px-2 py-1 rounded uppercase ${
                          tech.severity === "high"
                            ? "bg-[rgba(239,68,68,0.12)] text-[#ef4444] border border-[rgba(239,68,68,0.3)]"
                            : tech.severity === "medium"
                            ? "bg-[rgba(245,158,11,0.12)] text-[#f59e0b] border border-[rgba(245,158,11,0.3)]"
                            : "bg-[rgba(16,185,129,0.12)] text-[#10b981] border border-[rgba(16,185,129,0.3)]"
                        }`}
                      >
                        {tech.severity}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-[#64748b] text-xs">{tech.firstSeen}</td>
                    <td className="px-4 py-2.5">
                      <a
                        href={`https://attack.mitre.org/techniques/${tech.id.replace(".", "/")}/`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[#a78bfa] hover:underline"
                      >
                        ATT&CK ↗
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
