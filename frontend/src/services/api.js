import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api" });

// Attach JWT on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-logout on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export const githubLogin = () => { window.location.href = `${api.defaults.baseURL}/auth/github`; };
export const fetchRepos = () => api.get("/github/repos");
export const fetchPRs = (owner, repo) => api.get(`/github/repos/${owner}/${repo}/pulls`);
export const triggerReview = (body) => api.post("/reviews/", body);
export const getReview = (id) => api.get(`/reviews/${id}`);
export const getHistory = () => api.get("/reviews/history/all");

export default api;