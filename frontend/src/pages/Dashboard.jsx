import { useEffect, useState } from "react";
import { getHistory } from "../services/api";
import { Link } from "react-router-dom";
import clsx from "clsx";

export default function Dashboard() {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    getHistory().then(({ data }) => setHistory(data));
  }, []);

  const stats = {
    total: history.length,
    avg: history.length
      ? Math.round(history.reduce((s, r) => s + (r.score || 0), 0) / history.length)
      : 0,
    critical: history.reduce((s, r) => s + (r.issues?.filter(i => i.severity === "critical").length || 0), 0),
  };

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Reviews", value: stats.total, color: "text-violet-400" },
          { label: "Avg Quality Score", value: `${stats.avg}/100`, color: "text-green-400" },
          { label: "Critical Issues Found", value: stats.critical, color: "text-red-400" },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <p className="text-gray-500 text-xs uppercase tracking-wider mb-2">{label}</p>
            <p className={clsx("text-3xl font-bold", color)}>{value}</p>
          </div>
        ))}
      </div>

      {/* Recent reviews table */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl">
        <div className="px-6 py-4 border-b border-gray-800 flex justify-between items-center">
          <h2 className="text-white font-semibold">Recent Reviews</h2>
          <Link to="/review" className="text-violet-400 text-sm hover:text-violet-300">+ New Review</Link>
        </div>
        <div className="divide-y divide-gray-800">
          {history.slice(0, 10).map((r) => (
            <div key={r.id} className="px-6 py-4 flex items-center gap-4">
              <div className="flex-1">
                <p className="text-gray-200 text-sm font-medium">{r.pr?.title || "—"}</p>
                <p className="text-gray-500 text-xs mt-0.5">{r.pr?.repo_full_name} · #{r.pr?.pr_number}</p>
              </div>
              <span className={clsx(
                "text-sm font-semibold px-3 py-1 rounded-full",
                r.score >= 80 ? "bg-green-500/10 text-green-400" :
                r.score >= 50 ? "bg-yellow-500/10 text-yellow-400" :
                "bg-red-500/10 text-red-400"
              )}>{r.score ?? "—"}/100</span>
              <span className={clsx(
                "text-xs px-2 py-1 rounded-full",
                r.status === "done" ? "bg-green-500/10 text-green-400" :
                r.status === "failed" ? "bg-red-500/10 text-red-400" :
                "bg-yellow-500/10 text-yellow-400"
              )}>{r.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}