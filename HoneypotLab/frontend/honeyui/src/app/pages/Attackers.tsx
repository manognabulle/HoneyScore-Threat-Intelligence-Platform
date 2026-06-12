import { useEffect, useState } from "react";

export function Attackers() {
  const [attackers, setAttackers] = useState<any[]>([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/attackers")
      .then((res) => res.json())
      .then((data) => {
        setAttackers(data);
      })
      .catch(console.error);
  }, []);

  return (
    <div className="p-10 text-white">
      <h1 className="text-4xl mb-6">LIVE ATTACKERS</h1>

      <table className="w-full border border-gray-700">
        <thead>
          <tr className="bg-gray-800">
            <th className="p-3">IP</th>
            <th className="p-3">Services</th>
            <th className="p-3">Score</th>
            <th className="p-3">Risk</th>
          </tr>
        </thead>

        <tbody>
          {attackers.map((attacker: any, idx: number) => (
            <tr key={idx} className="border-t border-gray-700">
              <td className="p-3">{attacker.ip}</td>

              <td className="p-3">
                {attacker.services_hit?.join(", ")}
              </td>

              <td className="p-3">
                {attacker.score}
              </td>

              <td className="p-3">
                {attacker.risk_tier}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}