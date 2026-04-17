import clsx from "clsx";

const severityStyle = {
  critical: "bg-red-500/10 text-red-400 border border-red-500/30",
  warning: "bg-yellow-500/10 text-yellow-400 border border-yellow-500/30",
  info: "bg-blue-500/10 text-blue-400 border border-blue-500/30",
};

export default function ReviewCard({ review }) {
  if (!review) return null;
  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 space-y-5">
      {/* Score badge */}
      <div className="flex items-center justify-between">
        <h2 className="text-white font-semibold text-lg">Review Result</h2>
        <span className={clsx(
          "text-2xl font-bold px-4 py-1 rounded-full",
          review.score >= 80 ? "bg-green-500/10 text-green-400" :
          review.score >= 50 ? "bg-yellow-500/10 text-yellow-400" :
          "bg-red-500/10 text-red-400"
        )}>
          {review.score}/100
        </span>
      </div>

      {/* Summary */}
      <p className="text-gray-300 text-sm leading-relaxed">{review.summary}</p>

      {/* Issues */}
      {review.issues?.length > 0 && (
        <div>
          <h3 className="text-gray-400 text-xs uppercase tracking-wider mb-3">Issues found</h3>
          <div className="space-y-2">
            {review.issues.map((issue, i) => (
              <div key={i} className={clsx("rounded-lg p-3 text-sm", severityStyle[issue.severity])}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-xs opacity-70">{issue.file}{issue.line ? `:${issue.line}` : ""}</span>
                  <span className="ml-auto text-xs uppercase font-semibold">{issue.severity}</span>
                </div>
                <p>{issue.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Suggestions */}
      {review.suggestions?.length > 0 && (
        <div>
          <h3 className="text-gray-400 text-xs uppercase tracking-wider mb-3">Suggestions</h3>
          <ul className="space-y-2">
            {review.suggestions.map((s, i) => (
              <li key={i} className="flex gap-2 text-sm text-gray-300">
                <span className="text-violet-400 mt-0.5">→</span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}