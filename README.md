<div align="center">

  <img src="client/public/favicon.svg" alt="MAP-MIND Logo" width="120" height="120" />

  <br />

  # 🗺️ MAP-MIND — Turn Ideas Into Visual Plans
  ### *AI Diagram Generation, Canvas Editing, Project Workspace & One-Click Export*

  <br />

  <p align="center">
    🔗 <b>Live:</b> <a href="https://map-mind-production.up.railway.app">map-mind-production.up.railway.app</a>
  </p>

  <p align="center">
    Describe a process, lesson or big idea in plain words. MAP-MIND draws a clear diagram you can edit, refine, save and export — flowcharts, mind maps, process diagrams, decision trees, study plans and project workflows.
  </p>

  <br />

  <!-- REPO & STATUS BADGES -->
  <p align="center">
    <a href="https://map-mind-production.up.railway.app">
      <img src="https://img.shields.io/badge/LIVE_DEMO-map--mind-15803D?style=for-the-badge&logo=railway&logoColor=white" alt="Live Demo" />
    </a>
    &nbsp;
    <a href="https://github.com/syedmuhammadsaim/MAP-MIND">
      <img src="https://img.shields.io/badge/GitHub-MAP--MIND-1C1917?style=for-the-badge&logo=github&logoColor=white" alt="GitHub Repo" />
    </a>
    &nbsp;
    <img src="https://img.shields.io/badge/PWA-INSTALLABLE-9A3412?style=for-the-badge" alt="Installable PWA" />
    &nbsp;
    <img src="https://img.shields.io/badge/SEO-READY-15803D?style=for-the-badge" alt="SEO Ready" />
  </p>

  <!-- TECH STACK BADGES -->
  <p align="center">
    <a href="https://react.dev/"><img src="https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" /></a>
    &nbsp;
    <a href="https://vite.dev/"><img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" /></a>
    &nbsp;
    <a href="https://dotnet.microsoft.com/"><img src="https://img.shields.io/badge/.NET_10-512BD4?style=for-the-badge&logo=dotnet&logoColor=white" alt=".NET" /></a>
    &nbsp;
    <a href="https://ai.google.dev/"><img src="https://img.shields.io/badge/Gemini_API-4285F4?style=for-the-badge&logo=google&logoColor=white" alt="Gemini API" /></a>
    &nbsp;
    <img src="https://img.shields.io/badge/Docker-1C1917?style=for-the-badge&logo=docker&logoColor=white" alt="Docker" />
  </p>

  <br />

  <!-- QUICK NAVIGATION LINKS -->
  <p align="center">
    <a href="#features"><b>✨ Features</b></a> &nbsp;•&nbsp;
    <a href="#architecture"><b>🏗️ Architecture & API</b></a> &nbsp;•&nbsp;
    <a href="#how-it-works"><b>🧠 How It Works</b></a> &nbsp;•&nbsp;
    <a href="#quick-start"><b>🚀 Quick Start</b></a> &nbsp;•&nbsp;
    <a href="#structure"><b>📂 Project Structure</b></a> &nbsp;•&nbsp;
    <a href="#author"><b>👨‍💻 Author</b></a>
  </p>

  <br />

  <!-- LIVE WEBSITE PREVIEW -->
  <img src="docs/screenshots/map-mind-homepage.png" alt="MAP-MIND Live Website Preview — AI Diagram Generator and Visual Planning Workspace" width="100%" style="border-radius: 8px; box-shadow: 0 4px 16px rgba(0,0,0,0.2);" />

  <br />

  <p align="center">
    <em>🌐 <b>MAP-MIND Live Platform</b> &nbsp;•&nbsp; Deployed on Railway &nbsp;•&nbsp; <a href="https://map-mind-production.up.railway.app" target="_blank"><b>map-mind-production.up.railway.app</b></a></em>
  </p>

</div>

<br />

---

<br />

<a id="features"></a>
## ✨ All-in-One Visual Planning Capabilities

<br />

| Module | What MAP-MIND Does |
| :--- | :--- |
| **🤖 AI Diagram Generator** | Describe an idea in plain text and pick a type (or let Auto-detect choose): flowcharts, mind maps, process diagrams, decision trees, study plans and project workflows. Powered by Gemini. |
| **🎨 Interactive Canvas Editor** | Drag nodes, edit labels and descriptions, draw connections, change node types and colors, and undo or redo any change on a React Flow canvas. |
| **💬 AI Assistant** | Ask for a plain-language walkthrough, missing steps or a simpler structure. Every change is shown as a proposal and only applies after you review it. |
| **🗂️ Guest Workspace** | No sign-up needed. Each browser gets its own private guest workspace to save, search, rename, duplicate and delete diagrams. |
| **📤 Export Anywhere** | Download the full diagram as a crisp **PNG**, an editable **SVG**, or a **PDF** that keeps your layout and connections. |
| **🔁 Project Files** | Export and import `.mapmind.json` project files to back up a diagram or move it to another browser. |
| **📱 Installable PWA** | Install MAP-MIND from Chrome as a standalone app. A service worker keeps static assets cached and always loads fresh builds and API data. |
| **🔍 Built-in SEO** | Per-route titles, meta descriptions, canonicals, Open Graph, Twitter Cards, JSON-LD, `sitemap.xml`, `robots.txt` and `og-image.png`. |

<br />

---

<br />

<a id="architecture"></a>
## 🏗️ System Architecture & API Endpoints

<br />

| Endpoint / File | Method | Responsibility |
| :--- | :---: | :--- |
| `/` | `GET` | Serves the React single-page app (Home, Workspace, My Projects, About). The ASP.NET Core server hosts the built client from `wwwroot`. |
| `/api/ai/generate` | `POST` | Turns a plain-language prompt into a structured diagram with a title, summary, nodes and connections. |
| `/api/ai/improve` | `POST` | Suggests an improved version of the current diagram, validated on the server and returned for review. |
| `/api/ai/explain` | `POST` | Produces a plain-language explanation of the current diagram. |
| `/api/projects` | `GET`, `POST` | Lists (with search) and creates projects for the current guest id (`X-Guest-Id` header). |
| `/api/projects/{id}` | `GET`, `PUT`, `DELETE` | Loads, updates or deletes one project owned by the current guest. |
| `/api/health` | `GET` | Reports API status, database connectivity and whether the Gemini key is configured. |
| `/manifest.json`, `/sw.js` | `GET` | PWA manifest and service worker (network-first pages, cache-first static assets, API never cached). |
| `/sitemap.xml`, `/robots.txt`, `/og-image.png` | `GET` | Static SEO files served with the client build. |

<br />

---

<br />

<a id="how-it-works"></a>
## 🧠 How MAP-MIND Works

<br />

1. **Prompt to structure:** The server builds a strict prompt and JSON schema, then calls the Gemini `generateContent` API on the server side. The API key never reaches the browser.
2. **Model resilience:** `GeminiClient` tries the configured model, then fallback models, with retries and a token limit so transient demand errors do not break generation.
3. **Validation first:** Every AI response is normalized and checked (`DiagramValidator`): node ids, types, colors, positions and edges are cleaned, and broken connections are removed before the diagram reaches the canvas.
4. **Review-first assistant:** Improve and explain requests return proposals. Nothing changes on the canvas until you press apply.
5. **Guest isolation:** The browser generates a guest id stored in `localStorage` and sends it as `X-Guest-Id`. The API scopes every project query to that id.
6. **Safe exports:** One SVG builder feeds SVG, PNG and PDF export so layout, text and connections stay identical across formats.

<br />

> **Note:** AI features need a Gemini API key configured on the server. Even without it, the editor, projects and exports still work.

<br />

---

<br />

<a id="quick-start"></a>
## 🚀 Quick Start & Installation

<br />

### 📋 Prerequisites

<br />

* **.NET 10 SDK**
* **Node.js 20+** and npm
* **Microsoft SQL Server** with a local `MAPMIND_DB` database (local development)
* **Gemini API key** for AI features ([Google AI Studio](https://aistudio.google.com/app/apikey))

<br />

### 1. Clone the Repository

<br />

```bash
git clone https://github.com/syedmuhammadsaim/MAP-MIND.git
cd MAP-MIND
```

<br />

### 2. Configure the Database

<br />

Create the `MAPMIND_DB` database in SQL Server and apply the migration:

<br />

```bash
cd server
dotnet ef database update
cd ..
```

<br />

### 3. Add the Gemini API Key

<br />

Copy `server/appsettings.Local.example.json` to `server/appsettings.Local.json` and paste your key into `Gemini:ApiKey`. This file is ignored by Git. Alternatively set the `GEMINI_API_KEY` environment variable (it overrides the local file), and optionally `GEMINI_MODEL`.

<br />

### 4. Install and Build the Client

<br />

```bash
cd client
npm install
npm run build
cd ..
```

<br />

### 5. Run the App

<br />

Double-click **`start.bat`**. It starts the API on port `5080` and the client preview on `127.0.0.1:4173`, then opens Chrome. Logs go to `server/server.log` and `client/client.log`.

<br />

For development, run both separately:

<br />

```bash
dotnet run --project server/MapMind.Api.csproj --launch-profile http
cd client && npm run dev
```

<br />

Open **`http://127.0.0.1:5173`** in your browser!

<br />

---

<br />

<a id="structure"></a>
## 📂 Complete Project Structure

<br />

```text
MAP-MIND/
├── client/                       # React 19 + Vite frontend
│   ├── public/                   # favicon, icons, manifest, sw.js, robots.txt, sitemap.xml, og-image.png, llms.txt
│   ├── src/
│   │   ├── components/           # Navbar, Footer, Brand, workspace panels, home examples, UI
│   │   ├── hooks/                # useDiagramHistory, useSeo
│   │   ├── layouts/              # SiteLayout (Navbar + main + Footer)
│   │   ├── pages/                # HomePage, WorkspacePage, ProjectsPage, AboutPage, NotFoundPage
│   │   ├── services/             # apiClient, aiService, projectService
│   │   ├── styles/               # index.css, home.css, workspace.css, pages.css
│   │   └── utils/                # constants, diagram, layout, exportDiagram, projectFile, format
│   └── vite.config.js            # Vite config + /api proxy
├── server/                       # ASP.NET Core (.NET 10) API
│   ├── Controllers/              # AiController, ProjectsController
│   ├── Data/                     # AppDbContext (EF Core)
│   ├── DTOs/                     # AI and project request/response models
│   ├── Middleware/               # ExceptionMiddleware
│   ├── Migrations/               # EF Core migration (SQL Server)
│   ├── Models/                   # Project, AIUsage
│   ├── Services/                 # AiDiagramService, AiPrompts, DiagramValidator, GeminiClient, ProjectService
│   └── Program.cs                # DI, CORS, rate limiting, health, SPA hosting
├── docs/screenshots/             # README preview image
├── Dockerfile                    # Multi-stage build: client + server in one image
├── railway.json                  # Railway build + healthcheck config
├── .dockerignore
├── start.bat                     # One-click Windows launcher
└── README.md
```

<br />

---

<br />

<a id="deploy"></a>
## 🌐 Deployment & SEO Setup

<br />

The repo ships a multi-stage `Dockerfile` that builds the React client, publishes the .NET API and serves both from one container. Production uses SQLite on a persistent Railway volume at `/data`; local development keeps SQL Server.

<br />

### 1. Deploy on Railway

<br />

1. Open [railway.com](https://railway.com) → **New Project** → **Deploy from GitHub repo** (or run `railway up` from the CLI).
2. Railway reads `railway.json` and builds the `Dockerfile`.
3. Add a volume mounted at `/data` so the SQLite database persists across deploys.
4. **Settings → Networking → Generate Domain** to get `https://<name>.up.railway.app`.
5. HTTPS is handled by Railway automatically.

<br />

### 2. Environment variables

<br />

| Key | Value | Why it matters |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Your Gemini API key | Enables AI generation, improve and explain. Never commit it. |
| `GEMINI_MODEL` | `gemini-3.1-flash-lite` *(optional)* | Overrides the default model (fallbacks: `gemini-3.5-flash-lite`, `gemini-3.5-flash`). |
| `ConnectionStrings__DefaultConnection` | `Data Source=/data/mapmind.db` | SQLite database path in the container (set in the Dockerfile). If it contains `Server=`, the API uses SQL Server instead. |
| `ASPNETCORE_ENVIRONMENT` | `Production` | Production mode (set in the Dockerfile). |

<br />

### 3. Get indexed by Google

<br />

1. [Google Search Console](https://search.google.com/search-console) → **Add property** → **URL prefix** → paste the live URL.
2. Verify with the HTML file/HTML tag method (`client/public/google*.html` or a meta tag in `client/index.html`).
3. **Sitemaps** → submit `https://map-mind-production.up.railway.app/sitemap.xml`.
4. **URL Inspection** → paste each page → **Request indexing**.
5. Wait until Search Console → Pages reports the URLs as indexed.

<br />

### 4. SEO already built into the app

<br />

- Rich `<title>`, unique meta description and canonical URL per route (`useSeo` hook + static `index.html`)
- Open Graph + Twitter `summary_large_image` card with generated `client/public/og-image.png`
- Schema.org `WebSite`, `WebApplication` and `Organization` JSON-LD
- `sitemap.xml` and `robots.txt` with absolute HTTPS URLs
- `/llms.txt` and `/llm.txt` for AI crawlers
- Installable PWA manifest, favicon and Apple touch icon

<br />

**Post-deploy checklist (free, high impact):** put the live URL in the GitHub repo's *Website* field and as the first README badge, add topics (`ai`, `diagram-generator`, `flowchart`, `mind-map`, `study-plan`, `react`, `vite`, `aspnet-core`, `dotnet`, `gemini-api`, `pwa`, `seo`), and share the live link from your portfolio — a new site ranks mostly on backlinks plus Search Console indexing.

<br />

---

<br />

<a id="author"></a>
## 👨‍💻 Author

<br />

**Syed Muhammad Saim**
* **🌐 Live Platform:** [https://map-mind-production.up.railway.app](https://map-mind-production.up.railway.app)
* **GitHub:** [@syedmuhammadsaim](https://github.com/syedmuhammadsaim)
* **Email:** syedmuhammadsaim.contact@gmail.com
* **Repository:** [syedmuhammadsaim/MAP-MIND](https://github.com/syedmuhammadsaim/MAP-MIND)
* **Status:** Verified Active Production Platform
* **Contributions:** Open to Pull Requests, Code Reviews & Community Discussions

<br />

---

<br />

<div align="center">
  <sub>Built with ❤️ for turning rough ideas into clear visual plans.</sub>
</div>
