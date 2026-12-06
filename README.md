# AssistEdge

**Development of AI-Powered Customer Support Assistant with Live Response Guidance**

> Built as part of the **Infosys Springboard AI Virtual Internship**, in collaboration with **Vidzai Digital**.

AssistEdge coaches customer support agents in **real time** during live text-based support interactions. It analyzes each exchange as it happens — customer intent, sentiment, escalation risk — retrieves relevant knowledge base content, and surfaces coaching suggestions to help agents resolve conversations faster and with more empathy. After each session, it generates a structured performance report with a sentiment journey, resolution score, and coaching recommendations.

The goal is to turn reactive agent training into **proactive, in-session coaching**.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Data Model](#data-model)
- [Project Structure](#project-structure)
- [Challenges & How They Were Solved](#challenges--how-they-were-solved)
- [Getting Started](#getting-started)
  - [Environment Setup](#environment-setup)
  - [Deployment](#deployment)
- [Known Limitations & Future Work](#known-limitations--future-work)
- [Acknowledgments](#acknowledgments)
- [License](#license)

---

## Features

- **Three interaction modes**
  - **Simulator Mode** — an AI Customer Simulator Agent generates realistic customer messages turn-by-turn based on a chosen scenario, so agents can practice against a synthetic customer.
  - **Manual Mode** — an agent pastes in real customer messages from a conversation happening elsewhere (e.g. another chat tool) and gets live AI coaching alongside it.
  - **Replay Mode** — step or auto-play back through a completed session, turn by turn, with all persisted sentiment/escalation data.
- **Multi-agent analysis pipeline** — every customer turn runs through:
  - **Sentiment Agent** — intent, emotional state, frustration score, satisfaction trend
  - **Knowledge Agent** — RAG-based retrieval of relevant knowledge base content
  - **Coaching Agent** — suggested responses (with tone) and a coaching tip
  - **Escalation Agent** — escalation risk score, risk level, and recommended intervention
- **Post-Interaction Reports** — AI-generated summaries, resolution scores, sentiment journeys, and coaching tips, with PDF downloads from the Reports dashboard.
- **Reports dashboard** — search, filter by mode, pagination, and generate/regenerate/download reports.
- **Authentication** — email/password login (bcrypt-hashed passwords, JWT-based sessions), Google OAuth login, and forgot/reset password flow.
- **Knowledge base ingestion** — upload documents, which are chunked, embedded, and stored for retrieval during coaching.
- **Profile management** — view/update profile details, upload an avatar, and change password.
- **Notifications** — recent/all notification lists, unread count, mark-as-read (single and bulk), and configurable notification preferences.
- **Help and support** lets agents create support tickets with an optional screenshot.
- **Analytics** — an overview dashboard summarizing performance over a selected date range.

---

## Tech Stack

- **Frontend** uses React 19, Vite 8, Tailwind CSS v4, React Router, and Axios.
- **Backend** uses FastAPI and SQLAlchemy. PostgreSQL is used in production, and SQLite is available for local development.
- **Knowledge retrieval** uses LangChain with ChromaDB or PostgreSQL with pgvector. Embeddings use `all-MiniLM-L6-v2` through FastEmbed, local Sentence Transformers, or hosted Hugging Face Inference.
- **AI inference** uses Groq. The default model list is `openai/gpt-oss-120b,openai/gpt-oss-20b`, with optional per-agent overrides.
- **Reports** use Jinja2 templates and `xhtml2pdf` for PDF rendering.
- **Authentication** uses bcrypt password hashing and HS256 JWT access tokens with a one-hour expiry. Google sign-in is optional. Password recovery uses single-use reset tokens and Resend email delivery.

## Architecture

Simulator and Manual Mode send customer turns to the FastAPI backend. The coaching pipeline runs four stages in order.

1. The **Sentiment Agent** analyzes intent and emotion, then the pipeline saves sentiment and frustration data on the customer message.
2. The **Knowledge Agent** retrieves relevant passages from documents indexed for the current session.
3. The **Coaching Agent** uses conversation history and available sentiment to suggest replies and offer a coaching tip.
4. The **Escalation Agent** uses the recorded frustration trend to assess risk. The pipeline saves the assessment and can create an alert when escalation notifications are enabled.

The API returns the available results to the coaching console even if an individual stage fails. Replay Mode reads saved conversations and analysis. When a report is generated, the **Summary Agent** uses the stored conversation and analysis to produce a session summary, resolution score, sentiment journey, and coaching tips. The report can be downloaded as a PDF.

## Data Model

| Table | Contents |
| --- | --- |
| `agents` | Accounts, profile details, Google sign-in identifiers, reset token fields, and notification preferences |
| `sessions` | Agent ownership, Simulator or Manual Mode, and scenario settings |
| `messages` | Conversation turns with sentiment, frustration, and escalation data on customer messages |
| `reports` | One report per session, with a summary, resolution score, sentiment journey, and coaching tips |
| `replay_views` | Records of agents viewing saved sessions in Replay Mode |
| `notifications` | In-app alerts and their read status |
| `support_tickets` | Help requests, priorities, status, and optional screenshot references |

## Project Structure

```text
backend/
  main.py             FastAPI startup, routers, and health check
  config.py           Environment settings and validation
  orchestrator.py     Coaching pipeline
  agents/             Simulator, analysis, coaching, and summary agents
  prompts/            Agent prompts
  models/             SQLAlchemy models, database startup, and CRUD
  rag/                Document parsing, chunking, embeddings, and vector storage
  routers/            Session, coaching, auth, profile, support, notifications, and analytics
  templates/          PDF report template
  utils/              Groq, authentication, email, uploads, and PDF helpers
  legacy_migrations/  Historical database scripts
frontend/
  src/pages/          Landing, auth, coaching, replay, reports, analytics, and settings
  src/components/     Shared layout and coaching components
  src/hooks/          Session workflows
  src/context/        Authentication state
  src/services/       Axios API client
  vercel.json         Frontend route rewrites
render.yaml           Backend deployment configuration
Documentation/        Project, Agile, and testing documents
```

---

## Challenges & How They Were Solved

**1. A test script wasn't actually testing what it claimed to.**
`test_simulator.py` accepted a CLI argument to run one isolated test at a time, but never read it — it silently ran all three tests back-to-back on every invocation. This was the real cause of the original "rate limited" errors, since intended spacing between test calls never happened. Fixed by properly using `sys.argv` so each test makes exactly one isolated API call.

**2. Partial code snippets introduced a subtle bug.**
Editing files with partial snippets once caused a duplicate-function indentation bug. The team adopted a standing rule: always work with full file contents, never partial diffs, when editing existing files.

**3. PDF generation library didn't work on the target OS.**
WeasyPrint was the first choice for PDF report generation but requires GTK system libraries that don't install cleanly on Windows. Switched to `xhtml2pdf`, a pure-Python library with no system dependencies.

**4. Sidebar was remounting on every page navigation.**
Early on, each page self-wrapped itself in `DashboardLayout`, which caused the `Sidebar` component to remount on every navigation — this would have broken collapse state once multiple pages existed. Fixed by lifting `DashboardLayout` up to render once in `App.jsx`, with pages rendered inside it.

**5. A one-character typo silently broke a UI element.**
`escalation?.risk_lavel` (typo for `risk_level`) meant the escalation status pill never displayed risk text, with no error thrown. Caught during a review pass and fixed.

**6. The last message in a Manual Mode session could go unsaved.**
Agent replies were only persisted retroactively — triggered by the *next* customer message arriving. This meant the final agent reply in a session was never saved, since there was no subsequent turn to trigger it. Fixed by adding an explicit "end session" step that flushes the last reply to the database.

**7. Frontend components were built against incorrect field names.**
Several coaching panel components were initially built against a stale/incorrect mock schema. They were corrected against the real agent output schemas confirmed directly from the backend agent code, not the original (outdated) task brief.

---

## Getting Started

Use Python 3.13 to match the Render deployment and Node.js 20.19+ on the 20.x line or 22.12+ for Vite. A Groq API key is required for backend startup and AI features. The local setup below uses SQLite, ChromaDB, and FastEmbed, so it can run without a PostgreSQL server.

```bash
git clone https://github.com/rachanabankar/AssistEdge.git
cd AssistEdge
```

### Environment Setup

Use [backend/.env.example](backend/.env.example) and [frontend/.env.example](frontend/.env.example) as templates. For the local setup, set these values in `backend/.env` and replace the two placeholders with your own values.

```env
APP_ENV=development
DATABASE_URL=sqlite:///./assistedge.db
SECRET_KEY=REPLACE_WITH_GENERATED_SECRET
GROQ_API_KEY=REPLACE_WITH_GROQ_API_KEY
FRONTEND_BASE_URL=http://localhost:5173
CORS_ORIGINS=http://localhost:5173
VECTOR_STORE=chroma
EMBEDDING_PROVIDER=fastembed
```

Generate a signing secret with `python -c "import secrets; print(secrets.token_urlsafe(32))"`. The backend's example file contains a placeholder PostgreSQL URL and optional credentials. Replace the URL with the local value above and leave integrations you do not use unset.

Set `VITE_API_URL=http://localhost:8000` in `frontend/.env`. To enable Google sign-in, set the same Google OAuth client ID in backend `GOOGLE_CLIENT_ID` and frontend `VITE_GOOGLE_CLIENT_ID`. To send password-reset emails, set `RESEND_API_KEY` and `RESEND_FROM_EMAIL` to a valid key and verified sender. `FRONTEND_BASE_URL` determines the origin of reset links.

### Backend Setup

From the repository root, run the following in PowerShell.

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app --reload
```

On macOS or Linux, use `.venv/bin/python` for the last two commands. If you choose `EMBEDDING_PROVIDER=local`, install `requirements-local.txt` instead. Hosted Hugging Face embeddings use `EMBEDDING_PROVIDER=hosted` and require `HF_API_TOKEN`.

Startup creates missing database tables and initializes the configured vector store. The development API runs at `http://localhost:8000`, with interactive docs at `http://localhost:8000/docs` and a health check at `http://localhost:8000/health`.

### Frontend Setup

From the repository root in a second terminal, run:

```bash
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173`. If you change the frontend port, update `CORS_ORIGINS` and `FRONTEND_BASE_URL`. If you change the backend port, update `VITE_API_URL`.

### Deployment

[render.yaml](render.yaml) configures the backend for PostgreSQL, pgvector, and FastEmbed. Supply a PostgreSQL `DATABASE_URL` and ensure the `vector` extension is available to the database. Set `CORS_ORIGINS` and `FRONTEND_BASE_URL` to the deployed frontend origin. The frontend's [Vercel configuration](frontend/vercel.json) supports React Router's client-side routes. Set `VITE_API_URL` to the deployed backend URL before building the frontend.

---

## Known Limitations & Future Work

- **Schema changes** need to be applied separately. SQLAlchemy startup creates missing tables, and historical migration scripts live in `backend/legacy_migrations/`.
- **Groq quotas** can affect coaching, simulation, and report generation. The client can try configured fallback models.
- **Uploads** such as avatars and support screenshots are stored on the backend filesystem. The Render configuration puts them under `/tmp/uploads`, so they can be lost when the instance is replaced.
- **Automated checks** cover selected areas, including simulator behavior, CRUD, embeddings, pgvector, and a production smoke check. Broader end-to-end coverage remains future work.

---

## Acknowledgments

This project was built as part of the **Infosys Springboard AI Virtual Internship**, in partnership with **Vidzai Digital**.

Project title: *Development of AI-Powered Customer Support Assistant with Live Response Guidance*.

---

## License

This project is licensed under the [MIT License](LICENSE).
