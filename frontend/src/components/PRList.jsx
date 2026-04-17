import { useState, useEffect } from "react";
import { fetchRepos, fetchPRs } from "../services/api";

export default function PRList({ onSelect }) {
  const [repos, setRepos] = useState([]);
  const [selectedRepo, setSelectedRepo] = useState("");
  const [prs, setPRs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadRepos = async () => {
      try {
        setError("");
        const { data } = await fetchRepos();
        setRepos(Array.isArray(data) ? data : []);
      } catch (e) {
        setError(e.response?.data?.detail || "Could not load repositories from GitHub.");
      }
    };

    loadRepos();
  }, []);

  const handleRepoChange = async (e) => {
    const repo = e.target.value;
    setSelectedRepo(repo);
    setPRs([]);
    setError("");

    if (!repo) {
      return;
    }

    setLoading(true);

    try {
      const [owner, name] = repo.split("/");
      const { data } = await fetchPRs(owner, name);
      setPRs(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.response?.data?.detail || "Could not load pull requests for this repository.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <select
        value={selectedRepo}
        onChange={handleRepoChange}
        className="w-full bg-gray-800 border border-gray-700 text-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
      >
        <option value="">Select a repository...</option>
        {repos.map((r) => (
          <option key={r.id} value={r.full_name}>
            {r.full_name}
          </option>
        ))}
      </select>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}

      {loading && <p className="text-gray-500 text-sm">Loading pull requests...</p>}

      {!loading && selectedRepo && !error && prs.length === 0 && (
        <p className="text-gray-500 text-sm">No open pull requests were found for this repository.</p>
      )}

      <div className="space-y-2">
        {prs.map((pr) => (
          <button
            key={pr.id}
            onClick={() => onSelect({ repo: selectedRepo, pr })}
            className="w-full text-left bg-gray-800 hover:bg-gray-750 border border-gray-700 hover:border-violet-500/50 rounded-lg px-4 py-3 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <span className="text-violet-400 text-xs font-mono">#{pr.number}</span>
              <span className="text-gray-200 text-sm font-medium group-hover:text-white truncate">
                {pr.title}
              </span>
            </div>
            <p className="text-gray-500 text-xs mt-1">
              {pr.user.login} - {new Date(pr.created_at).toLocaleDateString()}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
