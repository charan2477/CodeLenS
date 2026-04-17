<<<<<<< HEAD
# CodeLens 🚀 - AI-Powered Code Review Assistant

[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED.svg?logo=docker)](https://www.docker.com/) [![FastAPI](https://img.shields.io/badge/FastAPI-005571.svg?logo=fastapi)](https://fastapi.tiangolo.com/) [![React](https://img.shields.io/badge/React-20232A.svg?logo=react)](https://react.dev/) [![MongoDB](https://img.shields.io/badge/MongoDB-47A248.svg?logo=mongodb)](https://mongodb.com/) [![GitHub](https://img.shields.io/badge/GitHub-API-181717.svg?logo=github)](https://github.com/)

## 🌟 Overview

**CodeLens** (aka DevSightv2) is a modern full-stack web application that supercharges your GitHub Pull Request workflow with **AI-powered code reviews**. 

### Key Features:
- 🔐 **GitHub OAuth Integration** - Seamless login and repo access
- 📋 **PR Dashboard** - List open PRs from your repos with real-time updates
- 🔍 **Advanced Diff Viewer** - Syntax-highlighted, side-by-side diffs
- 🤖 **Groq AI Reviews** - Instant structured analysis using Llama 3.3 (70B):
  - Overall score (0-100)
  - Critical issues, warnings, suggestions
  - Streaming reviews for real-time feedback
- 💬 **Post Comments** - Send AI review directly to GitHub PR
- ⚡ **Celery Workers** - Async task processing for reviews
- 📊 **Beanie ODM** - MongoDB-powered data persistence for review history

Perfect for individual devs, teams, and open-source maintainers who want lightning-fast, expert-level code reviews without the wait!

## 🛠 Tech Stack

| Frontend | Backend | Infrastructure | AI/ML |
|----------|---------|----------------|-------|
| React 18 + Vite | FastAPI 0.111 | Docker Compose | Groq (Llama 3.3 70B) |
| Tailwind CSS | Python 3.11+ | MongoDB 6 | Celery + Redis |
| Zustand | Motor/Beanie ODM | Redis 7 | JSON-Structured Output |
| react-diff-view | httpx |  | |

## 🚀 Quick Start (Docker - Recommended)

1. **Clone & Setup**:
   ```bash
   git clone https://github.com/YOUR_USERNAME/codelens.git  # Update after push
   cd codelens
   ```

2. **Environment** (copy & configure secrets):
   ```bash
   cp backend/.env.example backend/.env
   ```
   
   Edit `backend/.env`:
   ```
   MONGODB_URL=mongodb://mongodb:27017
   DATABASE_NAME=codelens
   REDIS_URL=redis://redis:6379
   SECRET_KEY=your-super-secret-key-here  # Generate with `openssl rand -hex 32`
   GITHUB_CLIENT_ID=your_github_oauth_app_client_id
   GITHUB_CLIENT_SECRET=your_github_oauth_app_secret
   GITHUB_REDIRECT_URI=http://localhost:3000/auth/callback  # Update for prod
   GROQ_API_KEY=your_groq_api_key_here
   FRONTEND_URL=http://localhost:3000
   ```

   **Get Secrets**:
   - **GitHub OAuth**: Create app at https://github.com/settings/applications/new (Homepage: http://localhost:3000, Callback: http://localhost:3000/auth/callback)
   - **Groq API**: https://console.groq.com/keys

3. **Launch**:
   ```bash
   docker compose up -d --build
   ```

4. **Access**:
   - Frontend: [http://localhost:3000](http://localhost:3000)
   - Backend API: [http://localhost:8000/health](http://localhost:8000/health) 
   - MongoDB: localhost:27017

## 🏗 Architecture

```mermaid
graph TB
    User[GitHub User] --> FE[React Frontend<br/>localhost:3000]
    FE --> BE[FastAPI Backend<br/>localhost:8000]
    BE --> GitHub[GitHub API<br/>PRs/Diffs/Comments]
    BE --> Groq[Groq AI Llama 3.3<br/>Review Generation]
    BE --> Mongo[Beanie/MongoDB<br/>Review History]
    BE --> Celery[Celery Workers<br/>Async Tasks]
    Celery --> Redis[Redis Queue]
```

## 📖 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/github/prs` | List user's PRs |
| `GET` | `/api/github/{repo}/{pr}/diff` | Get PR diff |
| `POST` | `/api/reviews/{repo}/{pr}` | Generate AI review |
| `POST` | `/api/reviews/{repo}/{pr}/stream` | Stream AI review |
| `POST` | `/api/github/{repo}/{pr}/comment` | Post review comment |

## 🔨 Local Development

```bash
# Backend
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# Frontend (separate terminal)
cd frontend
npm install
npm run dev
```

## 📱 Screenshots

**Dashboard - PR List**  
![Dashboard](screenshots/dashboard.png)

**AI Review Interface**  
![Review](screenshots/review.png)

*(Add your screenshots here!)*

## 🤝 Contributing

1. Fork & clone
2. Create feature branch `git checkout -b feature/amazing-review`
3. Commit: `git commit -m 'Add amazing review feature'`
4. Push & PR!

See [TODO.md](TODO.md) for current roadmap.

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

## 🙏 Acknowledgments

- [Groq](https://groq.com) - Lightning-fast AI inference
- [FastAPI](https://fastapi.tiangolo.com) - Amazing Python API framework
- [Beanie](https://beanie-odm.dev) - Joyful MongoDB ODM
- [Tailwind CSS](https://tailwindcss.com) - Rapid UI development

---

⭐ **Star on GitHub** · 👀 **Watch for updates** · 🐛 **Report issues**

=======
# CodeLens
AI-powered GitHub PR reviewer that analyzes code changes, detects issues, and suggests improvements with actionable insights.
>>>>>>> dd80f81b78841c5b39c3e8f2af9bfd27122b703e
