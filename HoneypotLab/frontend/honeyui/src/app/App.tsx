import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router";

import { Sidebar } from "./components/Sidebar";
import { Overview } from "./pages/Overview";
import { Attackers } from "./pages/Attackers";
import { Timeline } from "./pages/Timeline";
import { Mitre } from "./pages/Mitre";
import { Settings } from "./pages/Settings";

export default function App() {
  const [attackers, setAttackers] = useState([]);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/attackers")
      .then((res) => res.json())
      .then((data) => {
        console.log("Attackers:", data);
        setAttackers(data);
      })
      .catch((err) => console.error(err));

    fetch("http://localhost:5000/api/events")
      .then((res) => res.json())
      .then((data) => {
        console.log("Events:", data);
        setEvents(data);
      })
      .catch((err) => console.error(err));
  }, []);

  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-[#0a0d14] text-[#e2e8f0] dark">
        <Sidebar />

        <div className="ml-60 flex-1 flex flex-col">
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/attackers" element={<Attackers />} />
            <Route path="/timeline" element={<Timeline />} />
            <Route path="/mitre" element={<Mitre />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}