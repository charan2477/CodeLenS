import { useState, useEffect, useRef } from "react";
import { triggerReview, getReview } from "../services/api";

export function useReview() {
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [streamText, setStreamText] = useState("");
  const pollRef = useRef(null);

  const startReview = async (prData) => {
    clearInterval(pollRef.current);
    setLoading(true);
    setReview(null);
    setError("");
    setStreamText("");

    try {
      const { data } = await triggerReview(prData);
      pollForResult(data.review_id);
    } catch (e) {
      setError(e.response?.data?.detail || "Could not start the AI review.");
      setLoading(false);
    }
  };

  const pollForResult = (reviewId) => {
    let attempts = 0;

    pollRef.current = setInterval(async () => {
      attempts += 1;

      try {
        const { data } = await getReview(reviewId);

        if (data.status === "done" || data.status === "failed") {
          clearInterval(pollRef.current);
          setReview(data);
          setLoading(false);

          if (data.status === "failed") {
            setError("The AI review failed. Please try again.");
          }
        } else if (attempts >= 60) {
          clearInterval(pollRef.current);
          setLoading(false);
          setError("The review is taking too long. Check that Redis/Celery or the backend worker fallback is available.");
        }
      } catch (e) {
        clearInterval(pollRef.current);
        setLoading(false);
        setError(e.response?.data?.detail || "Could not fetch review status.");
      }
    }, 2000);
  };

  const streamReview = (repo, prNumber) => {
    setStreamText("");
    const token = localStorage.getItem("token");
    const url = `${import.meta.env.VITE_API_URL}/reviews/stream/${repo}/${prNumber}`;
    const es = new EventSource(`${url}?token=${token}`);
    es.onmessage = (e) => {
      if (e.data === "[DONE]") {
        es.close();
        return;
      }
      setStreamText((prev) => prev + e.data);
    };
  };

  useEffect(() => () => clearInterval(pollRef.current), []);

  return { review, loading, error, streamText, startReview, streamReview };
}
