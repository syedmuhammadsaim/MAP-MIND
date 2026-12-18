# MAP-MIND

MAP-MIND is an AI visual planning workspace. It turns a plain-language idea into an editable diagram, including flowcharts, mind maps, process diagrams, decision trees, study plans and project workflows.

## Features

- Generate diagrams from text with AI.
- Edit nodes and connections on a visual canvas with undo and redo.
- Improve or explain a diagram with the AI assistant; changes are reviewed before they apply.
- Save, search, rename, duplicate and delete projects in a private guest workspace.
- Export diagrams as SVG, PNG or PDF, and import or export project files.
- Responsive white, charcoal and emerald interface.

## Project structure

- `client/` — React + Vite frontend.
- `server/` — ASP.NET Core (.NET 10) API with Entity Framework Core and SQL Server.
- `start.bat` — Windows launcher. It starts the API and client, then opens Chrome.

## Requirements

- .NET 10 SDK
- Node.js 20+ and npm
- Microsoft SQL Server with a local `MAPMIND_DB` database
- A Gemini API key for AI features

## Setup

1. Create the `MAPMIND_DB` database in SQL Server and apply the migration in `server/Migrations` (for example, run `dotnet ef database update` inside `server/`). The default connection string uses local SQL Server with Windows authentication.
2. Add your Gemini API key. Copy `server/appsettings.Local.example.json` to `server/appsettings.Local.json`, then paste your key into `Gemini:ApiKey`. This local file is ignored by Git. Alternatively, set the `GEMINI_API_KEY` environment variable (it overrides the local file), and optionally `GEMINI_MODEL` (default: `gemini-3.5-flash-lite`). Restart the API after changing the key. Never commit real keys. Get a key from Google AI Studio: https://aistudio.google.com/app/apikey
3. Install and build the client:

   ```bash
   cd client
   npm install
   npm run build
   ```

4. Double-click `start.bat` to start the built API and client and open Chrome. Logs are written to `server/server.log` and `client/client.log`.

For development, run the API and client separately:

```bash
dotnet run --project server/MapMind.Api.csproj --launch-profile http
cd client && npm run dev
```

## Guest workspace

No account is needed. Each browser gets its own guest id, and projects are scoped to that id through the `X-Guest-Id` request header.

## Repository

https://github.com/syedmuhammadsaim/MAP-MIND
