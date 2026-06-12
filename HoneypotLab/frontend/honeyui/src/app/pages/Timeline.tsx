import { Topbar } from "../components/Topbar";
import { StatCard } from "../components/StatCard";
import { Zap, TrendingUp, TrendingDown, Moon } from "lucide-react";
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export function Timeline() {
  const mainTimeline = [
    { time: "00:00", events: 12 },
    { time: "03:00", events: 8 },
    { time: "06:00", events: 24 },
    { time: "09:00", events: 45 },
    { time: "12:00", events: 82 },
    { time: "15:00", events: 124 },
    { time: "18:00", events: 95 },
    { time: "21:00", events: 67 },
  ];

  const serviceStack = [
    { time: "00:00", SSH: 8, HTTP: 3, FTP: 1 },
    { time: "06:00", SSH: 15, HTTP: 7, FTP: 2 },
    { time: "12:00", SSH: 52, HTTP: 22, FTP: 8 },
    { time: "18:00", SSH: 58, HTTP: 28, FTP: 9 },
  ];

  const newIPs = [
    { day: "Mon", count: 5 },
    { day: "Tue", count: 12 },
    { day: "Wed", count: 8 },
    { day: "Thu", count: 15 },
    { day: "Fri", count: 18 },
    { day: "Sat", count: 10 },
    { day: "Sun", count: 7 },
  ];

  const liveEvents = [
    { time: "2024-05-23 14:32:18", ip: "192.168.1.100", service: "SSH", message: "Brute force attempt detected", risk: "high" },
    { time: "2024-05-23 14:31:45", ip: "10.0.0.25", service: "FTP", message: "Anonymous login attempt", risk: "medium" },
    { time: "2024-05-23 14:30:12", ip: "172.16.0.5", service: "HTTP", message: "SQL injection attempt", risk: "high" },
    { time: "2024-05-23 14:28:55", ip: "203.0.113.42", service: "SSH", message: "Invalid username", risk: "low" },
  ];

  return (
    <div className="flex-1">
      <Topbar title="TIMELINE" subtitle="Attack History" />

      <div className="p-7">
        <div className="text-lg font-semibold text-[#e2e8f0] mb-1">Attack Timeline</div>
        <div className="text-xs text-[#64748b] mb-6 font-mono">
          Temporal analysis of honeypot activity — Range: 7d
        </div>

        {/* Range Tabs */}
        <div className="flex gap-2 mb-5 flex-wrap">
          {["1 Hour", "6 Hours", "24 Hours", "7 Days", "30 Days"].map((range, idx) => (
            <button
              key={range}
              className={`bg-[#1e293b] border border-[#334155] text-[#64748b] px-4 py-1.5 rounded text-xs transition-all ${
                idx === 3 ? "bg-[rgba(167,139,250,0.12)] text-[#a78bfa] border-[#7c3aed]" : "hover:bg-[rgba(167,139,250,0.08)] hover:text-[#a78bfa]"
              }`}
            >
              {range}
            </button>
          ))}
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          <StatCard label="Total Events" value="1,247" icon={Zap} />
          <StatCard label="Peak Rate" value="124/hr" icon={TrendingUp} variant="danger" />
          <StatCard label="Avg Rate" value="52/hr" icon={TrendingDown} variant="warning" />
          <StatCard label="Quiet Periods" value="3" icon={Moon} variant="success" />
        </div>

        {/* Main Timeline Chart */}
        <div className="bg-[#12151f] border border-[#1e293b] rounded-lg overflow-hidden mb-4">
          <div className="px-5 py-3.5 border-b border-[#1e293b] flex items-center justify-between">
            <div className="text-sm font-semibold text-[#e2e8f0]">Events Over Time</div>
            <span className="text-[10px] bg-[rgba(167,139,250,0.12)] text-[#a78bfa] border border-[#7c3aed] rounded px-2 py-0.5 font-mono">
              AUTO-REFRESH 60s
            </span>
          </div>
          <div className="p-5">
            <ResponsiveContainer width="100%" height={340}>
              <LineChart data={mainTimeline}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="time" stroke="#64748b" style={{ fontSize: '12px' }} />
                <YAxis stroke="#64748b" style={{ fontSize: '12px' }} />
                <Tooltip contentStyle={{ backgroundColor: '#12151f', border: '1px solid #1e293b', borderRadius: '8px' }} />
                <Line type="monotone" dataKey="events" stroke="#a78bfa" strokeWidth={2} dot={{ fill: '#a78bfa', r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Service Stack + Heatmap */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-4">
          <div className="lg:col-span-2 bg-[#12151f] border border-[#1e293b] rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#1e293b]">
              <div className="text-sm font-semibold text-[#e2e8f0]">Service Breakdown Over Time</div>
            </div>
            <div className="p-5">
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={serviceStack}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="time" stroke="#64748b" style={{ fontSize: '12px' }} />
                  <YAxis stroke="#64748b" style={{ fontSize: '12px' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#12151f', border: '1px solid #1e293b', borderRadius: '8px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Area type="monotone" dataKey="SSH" stackId="1" stroke="#a78bfa" fill="#a78bfa" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="HTTP" stackId="1" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="FTP" stackId="1" stroke="#ef4444" fill="#ef4444" fillOpacity={0.6} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-[#12151f] border border-[#1e293b] rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#1e293b]">
              <div className="text-sm font-semibold text-[#e2e8f0]">Hourly Heatmap</div>
            </div>
            <div className="p-5">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                <div key={day} className="flex items-center gap-1.5 mb-1">
                  <span className="text-[10px] text-[#64748b] w-8 text-right">{day}</span>
                  <div className="flex gap-0.5 flex-1">
                    {Array.from({ length: 24 }).map((_, i) => {
                      const intensity = Math.random();
                      return (
                        <div
                          key={i}
                          className="h-3 flex-1 rounded-sm"
                          style={{
                            backgroundColor:
                              intensity > 0.7 ? "#ef4444" : intensity > 0.4 ? "#f59e0b" : intensity > 0.2 ? "#a78bfa" : "#1e293b",
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
              <div className="flex items-center gap-2 mt-3 text-[10px] text-[#64748b]">
                <span>Low</span>
                <div className="flex gap-1">
                  <div className="w-3 h-2 bg-[#1e293b] rounded-sm" />
                  <div className="w-3 h-2 bg-[rgba(167,139,250,0.5)] rounded-sm" />
                  <div className="w-3 h-2 bg-[#f59e0b] rounded-sm" />
                  <div className="w-3 h-2 bg-[#ef4444] rounded-sm" />
                </div>
                <span>High</span>
              </div>
            </div>
          </div>
        </div>

        {/* New IPs */}
        <div className="bg-[#12151f] border border-[#1e293b] rounded-lg overflow-hidden mb-4">
          <div className="px-5 py-3.5 border-b border-[#1e293b]">
            <div className="text-sm font-semibold text-[#e2e8f0]">New Attacker IPs Over Time</div>
          </div>
          <div className="p-5">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={newIPs}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="day" stroke="#64748b" style={{ fontSize: '12px' }} />
                <YAxis stroke="#64748b" style={{ fontSize: '12px' }} />
                <Tooltip contentStyle={{ backgroundColor: '#12151f', border: '1px solid #1e293b', borderRadius: '8px' }} />
                <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Event Feed */}
        <div className="bg-[#12151f] border border-[#1e293b] rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#1e293b] flex items-center justify-between">
            <div className="text-sm font-semibold text-[#e2e8f0]">Live Event Feed</div>
            <span className="text-[10px] bg-[rgba(167,139,250,0.12)] text-[#a78bfa] border border-[#7c3aed] rounded px-2 py-0.5 font-mono">
              LIVE
            </span>
          </div>
          <div className="p-5 max-h-[420px] overflow-y-auto">
            {liveEvents.map((event, idx) => (
              <div key={idx} className="flex items-start gap-3 py-2.5 border-b border-[#1e293b] last:border-b-0">
                <div
                  className={`w-2 h-2 rounded-full mt-1.5 ${
                    event.risk === "high" ? "bg-[#ef4444]" : event.risk === "medium" ? "bg-[#f59e0b]" : "bg-[#10b981]"
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs text-[#64748b]">{event.time}</span>
                    <span className="font-mono text-xs text-[#a78bfa]">{event.ip}</span>
                    <span className="text-[10px] bg-[#1e293b] border border-[#334155] rounded px-1.5 py-0.5 text-[#64748b]">
                      {event.service}
                    </span>
                  </div>
                  <div className="text-sm text-[#e2e8f0] mt-0.5">{event.message}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
