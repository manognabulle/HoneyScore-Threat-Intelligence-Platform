import { Topbar } from "../components/Topbar";
import { StatCard } from "../components/StatCard";
import { Users, AlertTriangle, Server, Globe, Shield, Zap, Wrench, Clock, Activity } from "lucide-react";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export function Overview() {
  // Mock data
  const timelineData = [
    { date: "May 17", events: 45 },
    { date: "May 18", events: 82 },
    { date: "May 19", events: 124 },
    { date: "May 20", events: 95 },
    { date: "May 21", events: 156 },
    { date: "May 22", events: 143 },
    { date: "May 23", events: 178 },
  ];

  const riskData = [
    { name: "Low", value: 42, color: "#10b981" },
    { name: "Medium", value: 28, color: "#f59e0b" },
    { name: "High", value: 15, color: "#ef4444" },
  ];

  const serviceData = [
    { service: "SSH", count: 245 },
    { service: "HTTP", count: 189 },
    { service: "FTP", count: 76 },
    { service: "Telnet", count: 52 },
  ];

  const topCountries = [
    { country: "China", flag: "🇨🇳", count: 156, pct: 100 },
    { country: "Russia", flag: "🇷🇺", count: 98, pct: 63 },
    { country: "USA", flag: "🇺🇸", count: 72, pct: 46 },
    { country: "Brazil", flag: "🇧🇷", count: 54, pct: 35 },
    { country: "India", flag: "🇮🇳", count: 48, pct: 31 },
  ];

  const recentAttackers = [
    { ip: "192.168.1.100", country: "🇨🇳 China", services: ["SSH", "HTTP"], events: 45, score: 92, risk: "high", lastSeen: "2 min ago" },
    { ip: "10.0.0.25", country: "🇷🇺 Russia", services: ["FTP"], events: 28, score: 67, risk: "medium", lastSeen: "15 min ago" },
    { ip: "172.16.0.5", country: "🇺🇸 USA", services: ["SSH"], events: 12, score: 34, risk: "low", lastSeen: "1 hour ago" },
  ];

  const tools = [
    { name: "Hydra", count: 45 },
    { name: "Metasploit", count: 32 },
    { name: "Nmap", count: 28 },
    { name: "SQLMap", count: 19 },
  ];

  return (
    <div className="flex-1">
      <Topbar title="OVERVIEW" subtitle="Dashboard" />

      <div className="p-7">
        <div className="text-lg font-semibold text-[#e2e8f0] mb-1">Security Overview</div>
        <div className="text-xs text-[#64748b] mb-6 font-mono">
          Last updated: 2024-05-23 14:32:15 UTC · Honeypot: production-01
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          <StatCard label="Total Attackers" value="85" subtitle="Unique source IPs" icon={Users} />
          <StatCard label="High-Risk Attackers" value="15" subtitle="Score ≥ 80" icon={AlertTriangle} variant="danger" />
          <StatCard label="Services Targeted" value="8" subtitle="Distinct service types" icon={Server} variant="warning" />
          <StatCard label="Countries" value="42" subtitle="Unique source nations" icon={Globe} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          <StatCard label="MITRE Techniques" value="24" subtitle="Mapped ATT&CK IDs" icon={Shield} variant="success" />
          <StatCard label="Total Events" value="1,247" subtitle="Raw log entries" icon={Zap} />
          <StatCard label="Attacker Tools" value="12" subtitle="Identified toolkits" icon={Wrench} variant="warning" />
          <StatCard label="Active (24h)" value="38" subtitle="Seen in last 24 hours" icon={Clock} />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-4">
          <div className="lg:col-span-2 bg-[#12151f] border border-[#1e293b] rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#1e293b] flex items-center justify-between">
              <div className="text-sm font-semibold text-[#e2e8f0] flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#a78bfa]" />
                Attack Timeline (7 days)
              </div>
              <span className="text-[10px] bg-[rgba(167,139,250,0.12)] text-[#a78bfa] border border-[#7c3aed] rounded px-2 py-0.5 font-mono">
                LIVE
              </span>
            </div>
            <div className="p-5">
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={timelineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="date" stroke="#64748b" style={{ fontSize: '12px' }} />
                  <YAxis stroke="#64748b" style={{ fontSize: '12px' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#12151f', border: '1px solid #1e293b', borderRadius: '8px' }} />
                  <Line type="monotone" dataKey="events" stroke="#a78bfa" strokeWidth={2} dot={{ fill: '#a78bfa', r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-[#12151f] border border-[#1e293b] rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#1e293b]">
              <div className="text-sm font-semibold text-[#e2e8f0] flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#a78bfa]" />
                Risk Distribution
              </div>
            </div>
            <div className="p-5">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={riskData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={2} dataKey="value">
                    {riskData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#12151f', border: '1px solid #1e293b', borderRadius: '8px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Service Distribution + Top Countries */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-3 mb-4">
          <div className="lg:col-span-2 bg-[#12151f] border border-[#1e293b] rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#1e293b]">
              <div className="text-sm font-semibold text-[#e2e8f0] flex items-center gap-2">
                <Server className="w-4 h-4 text-[#a78bfa]" />
                Service Distribution
              </div>
            </div>
            <div className="p-5">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={serviceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="service" stroke="#64748b" style={{ fontSize: '12px' }} />
                  <YAxis stroke="#64748b" style={{ fontSize: '12px' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#12151f', border: '1px solid #1e293b', borderRadius: '8px' }} />
                  <Bar dataKey="count" fill="#a78bfa" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-3 bg-[#12151f] border border-[#1e293b] rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#1e293b]">
              <div className="text-sm font-semibold text-[#e2e8f0] flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#a78bfa]" />
                Top Source Countries
              </div>
            </div>
            <div className="p-5">
              {topCountries.map((item) => (
                <div key={item.country} className="flex items-center gap-2 mb-2">
                  <span className="text-base">{item.flag}</span>
                  <span className="min-w-[120px] text-sm text-[#e2e8f0]">{item.country}</span>
                  <div className="flex-grow h-1.5 bg-[#1e293b] rounded-full overflow-hidden">
                    <div className="h-full bg-[#a78bfa] rounded-full" style={{ width: `${item.pct}%` }}></div>
                  </div>
                  <span className="font-mono text-xs text-[#a78bfa] min-w-[40px] text-right">{item.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Attackers Table */}
        <div className="bg-[#12151f] border border-[#1e293b] rounded-lg overflow-hidden mb-4">
          <div className="px-5 py-3.5 border-b border-[#1e293b] flex items-center justify-between">
            <div className="text-sm font-semibold text-[#e2e8f0] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#a78bfa]" />
              Recent Attackers
            </div>
            <a href="/attackers" className="text-xs text-[#a78bfa] hover:underline">
              View all →
            </a>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#0f1219] border-b border-[#1e293b]">
                  <th className="text-[11px] text-[#64748b] uppercase tracking-wider px-4 py-2.5 text-left font-medium">IP Address</th>
                  <th className="text-[11px] text-[#64748b] uppercase tracking-wider px-4 py-2.5 text-left font-medium">Country</th>
                  <th className="text-[11px] text-[#64748b] uppercase tracking-wider px-4 py-2.5 text-left font-medium">Services</th>
                  <th className="text-[11px] text-[#64748b] uppercase tracking-wider px-4 py-2.5 text-left font-medium">Events</th>
                  <th className="text-[11px] text-[#64748b] uppercase tracking-wider px-4 py-2.5 text-left font-medium">Risk Score</th>
                  <th className="text-[11px] text-[#64748b] uppercase tracking-wider px-4 py-2.5 text-left font-medium">Last Seen</th>
                </tr>
              </thead>
              <tbody>
                {recentAttackers.map((attacker) => (
                  <tr key={attacker.ip} className="border-b border-[#1e293b] hover:bg-[rgba(167,139,250,0.03)]">
                    <td className="px-4 py-2.5 font-mono text-[#a78bfa]">{attacker.ip}</td>
                    <td className="px-4 py-2.5 text-[#e2e8f0]">{attacker.country}</td>
                    <td className="px-4 py-2.5">
                      {attacker.services.map((svc) => (
                        <span key={svc} className="text-xs bg-[#1e293b] border border-[#334155] rounded px-2 py-0.5 mr-1">
                          {svc}
                        </span>
                      ))}
                    </td>
                    <td className="px-4 py-2.5 font-mono">{attacker.events}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm">{attacker.score}</span>
                        <div className="w-20 h-1.5 bg-[#1e293b] rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${attacker.score}%`,
                              backgroundColor: attacker.score >= 80 ? "#ef4444" : attacker.score >= 50 ? "#f59e0b" : "#10b981",
                            }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-[#64748b] text-xs">{attacker.lastSeen}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Attacker Tools */}
        <div className="bg-[#12151f] border border-[#1e293b] rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#1e293b]">
            <div className="text-sm font-semibold text-[#e2e8f0] flex items-center gap-2">
              <Wrench className="w-4 h-4 text-[#a78bfa]" />
              Identified Attacker Tools
            </div>
          </div>
          <div className="p-5 flex flex-wrap gap-2">
            {tools.map((tool) => (
              <span key={tool.name} className="bg-[#1e293b] border border-[#334155] rounded px-3 py-1.5 text-sm text-[#e2e8f0] flex items-center gap-2">
                <Wrench className="w-3 h-3 text-[#a78bfa]" />
                {tool.name}
                <span className="font-mono text-xs text-[#a78bfa]">{tool.count}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
