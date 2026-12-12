# React Personal Portfolio

Modern, responsive portfolio for **Hima Teja Vankayalapati**, built with React and a separate FastAPI RAG backend for Teja AI.

**Live demo:** [personal-portfolio-black-pi.vercel.app](https://react-personal-portfolio-blkf.vercel.app/)

**Repository:** [github.com/himateja27/React-Personal-Portfolio](https://github.com/himateja27/React-Personal-Portfolio)

## Architecture

- Frontend: React 17, React Router 6, React Bootstrap 5, and custom responsive CSS.
- Pages: Home, About, Projects, Freelance, Resume, Experience, Internship, and Certifications.
- Teja AI: floating React chat mounted globally in `src/App.js`.
- Backend: FastAPI service in `backend/` with hosted Llama chat, retrieval, input limits, CORS, and admin-protected re-indexing.
- Knowledge: approved profile text plus the existing resume PDF, chunked and embedded into persistent ChromaDB storage.
- Deployment: the React app is a static frontend. The FastAPI service is a separate server-side service and must be deployed to a Python host.

## Frontend installation

Prerequisites: Node.js 16+ and npm 8+.

```bash
npm install
npm start
```

Open `http://localhost:3000`.

Create a frontend environment file only when the API is hosted separately:

```bash
cp .env.example .env.local
```

| Variable | Purpose |
|---|---|
| `REACT_APP_API_BASE_URL` | FastAPI base URL, ending in `/api` |

## Backend installation

Prerequisites: Python 3.11+ recommended.

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
cp backend/.env.example backend/.env
```

Run the API:

```bash
uvicorn backend.main:app --reload --port 8000
```

The frontend defaults to `http://localhost:8000/api` for local development.

## Server environment variables

Never commit the `.env` files or API keys.

| Variable | Purpose |
|---|---|
| `GROQ_API_KEY` | Groq API key read only by the FastAPI server |
| `GROQ_MODEL` | Groq Llama model ID; default `llama-3.3-70b-versatile` |
| `GROQ_TIMEOUT_SECONDS` | Groq chat timeout; default 30 seconds |
| `EMBEDDING_PROVIDER` | `sentence_transformers` or `openai` |
| `EMBEDDING_MODEL` | Embedding model name |
| `EMBEDDING_API_KEY` | Embedding provider key, only required for OpenAI-compatible embeddings |
| `EMBEDDING_API_BASE` | OpenAI-compatible embeddings base URL |
| `CHROMA_PERSIST_DIRECTORY` | Persistent ChromaDB directory |
| `CHROMA_COLLECTION` | Chroma collection name |
| `RESUME_PDF_PATH` | Existing resume PDF path |
| `APP_PROFILE_PATH` | Approved profile text path |
| `ADMIN_INGEST_KEY` | Long random key protecting re-indexing |
| `CORS_ORIGINS` | Comma-separated allowed frontend origins |

The chat implementation uses Groq's OpenAI-compatible endpoint at `https://api.groq.com/openai/v1`. Set `GROQ_API_KEY` in the server environment and choose `GROQ_MODEL` from Llama models available to that Groq account. The default `llama-3.3-70b-versatile` is a Llama model, but availability can vary by account, region, or provider policy. The server never silently falls back to another model: it returns a safe provider error if the configured Llama model is unavailable or not accessible.

For local development, set variables in `backend/.env` or export them before starting Uvicorn:

```bash
export GROQ_API_KEY="your-server-side-key"
export GROQ_MODEL="llama-3.3-70b-versatile"
export GROQ_TIMEOUT_SECONDS="30"
uvicorn backend.main:app --reload --port 8000
```

Do not place these values in `.env.local`, CRA `REACT_APP_*` variables, frontend source, logs, or committed files.

Groq inference and RAG embeddings are separate concerns. Embeddings default to the local `sentence-transformers/all-MiniLM-L6-v2` model, so a Groq key is not assumed to provide embeddings. Set `EMBEDDING_PROVIDER=openai` and configure `EMBEDDING_API_KEY`/`EMBEDDING_MODEL` only if using an external embedding provider. OpenAI-compatible embeddings are independent of Groq and require their own credentials.

## Resume and knowledge source

The original resume is already available at:

`public/media/HimaTeja-FullStackDev (9).pdf`

It is reused by the Resume page and Teja AI download action. Do not replace or fabricate it. If a different approved PDF is used, set `RESUME_PDF_PATH` and keep the public PDF URL in `src/components/Resume/ResumeNew.js` and `src/components/TejaAI.js` consistent.

Approved profile facts are maintained in `backend/profile.txt`. Update this file only after a factual source is approved.

## Ingestion and re-indexing

Local CLI:

```bash
source .venv/bin/activate
python backend/ingest.py
```

Protected API re-index:

```bash
curl -X POST http://localhost:8000/api/ai/admin/reindex/ \
  -H "X-Admin-Key: $ADMIN_INGEST_KEY"
```

The ingestion command extracts PDF text, chunks it, records document/section/page metadata, embeds it, and replaces the configured Chroma collection. Chat requests reuse the stored index and do not regenerate embeddings.

## API

- `POST /api/ai/chat/` — visitor message and grounded answer with sources.
- `POST /api/ai/admin/reindex/` — protected knowledge index update.
- `GET /api/ai/health/` — index and provider configuration status, without provider secrets.

## Available frontend checks

| Command | Purpose |
|---|---|
| `npm start` | Run React locally |
| `npm run build` | Create optimized static build |
| `npm test -- --watchAll=false` | Run React tests once |

## Deployment

### Frontend

```bash
npm run build
```

Deploy `build/` to Vercel, Netlify, or another static host. Set `REACT_APP_API_BASE_URL` to the deployed FastAPI `/api` base before building; this is required outside local development. The frontend no longer falls back to `localhost` on HTTPS deployments. Configure the static host to return `index.html` for React Router routes.

Example Vercel environment variable:

```text
REACT_APP_API_BASE_URL=https://YOUR-BACKEND-HOST/api
```

After changing a CRA build-time variable, rebuild and redeploy the frontend.

### Backend

Deploy `backend/` to a Python host, for example Render using the included `render.yaml` Blueprint. Set `GROQ_API_KEY` and `ADMIN_INGEST_KEY` in the host secret manager, set `CORS_ORIGINS` to the exact frontend origin, and keep `CHROMA_PERSIST_DIRECTORY` writable. The Render start command ingests the approved profile and resume before starting FastAPI, so the ephemeral index is rebuilt at process startup.

After Render provides the backend URL, set this Vercel build-time environment variable:

```text
REACT_APP_API_BASE_URL=https://YOUR-RENDER-SERVICE/api
```

Redeploy Vercel after setting it. Do not use `/api` unless Vercel has a rewrite or serverless proxy configured for the separate FastAPI service.

Configure `CORS_ORIGINS` with the exact deployed frontend origin. In the deployment host, add `GROQ_API_KEY`, `GROQ_MODEL`, `GROQ_TIMEOUT_SECONDS`, and `ADMIN_INGEST_KEY` as server-side secrets. Do not configure them with `REACT_APP_*` names or place them in source files. If embeddings use OpenAI-compatible embeddings, add `EMBEDDING_API_KEY` as a separate server-side secret.

To verify model access after deployment, use Groq's authenticated model-list endpoint or Groq Console model list. If the default model is not listed for the account, set `GROQ_MODEL` to another listed Llama model ID. Do not use a non-Llama model for this assistant unless that choice is explicitly approved.

## Project structure

```text
public/media/                 # Existing profile and resume assets
src/components/Experience.js  # Professional Experience page
src/components/TejaAI.js      # Floating assistant UI
backend/main.py               # FastAPI chat, health, and admin endpoints
backend/ingest.py             # PDF/profile ingestion and ChromaDB index
backend/profile.txt           # Approved non-PDF factual profile
backend/.env.example          # Server variable names only
```

## Author

**Hima Teja Vankayalapati**

- GitHub: [@himateja27](https://github.com/himateja27)
- LinkedIn: [himateja27](https://www.linkedin.com/in/himateja27/)
- Email: himatejahima032@gmail.com
