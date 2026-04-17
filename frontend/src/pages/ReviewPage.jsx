import { useState } from "react";
import PRList from "../components/PRList";
import ReviewCard from "../components/ReviewCard";
import { useReview } from "../hooks/useReview";

export default function ReviewPage() {
  const { review, loading, error, startReview } = useReview();
  const [selected, setSelected] = useState(null);

  const handleSelect = ({ repo, pr }) => {
    setSelected({ repo, pr });
  };

  const handleReview = () => {
    if (!selected) return;

    startReview({
      repo: selected.repo,
      pr_number: selected.pr.number,
      title: selected.pr.title,
      html_url: selected.pr.html_url,
      head_sha: selected.pr.head.sha,
    });
  };

  return (
    <div className="grid grid-cols-2 gap-6 h-full">
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 space-y-4">
        <h2 className="text-white font-semibold text-base">Select a Pull Request</h2>
        <PRList onSelect={handleSelect} />
        {selected && (
          <div className="space-y-3">
            <div className="rounded-lg border border-violet-500/20 bg-violet-500/10 px-4 py-3 text-sm">
              <p className="text-white font-medium truncate">{selected.pr.title}</p>
              <p className="text-violet-200 text-xs mt-1">
                {selected.repo} #{selected.pr.number}
              </p>
            </div>
            <button
              onClick={handleReview}
              disabled={loading}
              className="w-full bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition-colors text-sm"
            >
              {loading ? "Reviewing..." : "Run AI Review"}
            </button>
          </div>
        )}
      </div>

      <div>
        {error && !loading && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6">
            <p className="text-red-200 text-sm">{error}</p>
          </div>
        )}
        {loading && (
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 flex flex-col items-center justify-center gap-3 h-64">
            <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-400 text-sm">AI is reviewing your code...</p>
          </div>
        )}
        {!loading && review && <ReviewCard review={review} />}
      </div>
    </div>
  );
}
