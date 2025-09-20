# Quill — Academic Notes Sharing Platform

Quill is a community-focused note-sharing web application built with React (Vite) frontend and an Express backend. It lets students upload, browse, search, download, rate, comment, and request edits on academic notes.

## Overview
- Frontend: React + TypeScript, Tailwind CSS, shadcn UI components
- Backend: Node.js + Express, TypeScript
- Storage: Development uses in-memory storage (MemStorage). Production ready with Drizzle ORM + Neon/Postgres.
- File uploads are stored in the `uploads/` directory and served at `/uploads/<filename>`.

## Key features
- Upload notes with metadata (title, subject, description, visibility)
- Browse & advanced search (by title, subject, professor, tags)
- Download notes with tracking (download counts)
- Comments, ratings, bookmarks
- Edit-request workflow: request edit -> owner approve/reject -> approved users may edit
- Live transcription page (client-side transcription utility)
- Seeded sample uploads so the app shows content out-of-the-box

## Uploads & seeded content
The `uploads/` folder contains sample files to ensure Browse/search returns results immediately. A `.gitkeep` file exists so this folder is tracked; you can add your files before pushing.

If you upload a file via the app with subject `Biology` and publish it publicly, it will appear in search results for `biology`.

## Getting ready for GitHub / production checklist
1. Remove development-only files and scripts you don't want in the repo (done: removed replit references).
2. Add any environment variables to `.env` (do NOT commit secrets).
3. Confirm `uploads/` contains the files you want to ship (the repository includes sample placeholder files).
4. Consider switching MemStorage to a persistent DB (Neon/Postgres) for production.

## Run locally
Install (recommended: use `npm` or `pnpm`):

```bash
# install deps
npm install

# development
npm run dev
```

The dev server runs both the API and the client in development mode. In production, build the client and run the server with `npm run build` and `npm run start`.

## Edit requests
- Request edit: POST /api/notes/:id/request-edit (auth required)
- Owner lists requests: GET /api/notes/:id/edit-requests
- Owner approves: POST /api/notes/:id/edit-requests/:reqId/approve
- Owner rejects: POST /api/notes/:id/edit-requests/:reqId/reject
- Update note: PUT /api/notes/:id (owner or approved requester only)

## Recommended MCP Integrations
You can optionally connect any of the following MCP (Builder.io platform) integrations depending on your needs:

- Neon — serverless Postgres (useful for storing notes, edit requests, users). Click [Connect to Neon](#open-mcp-popover) to connect.
- Netlify — hosting & deployment. Click [Connect to Netlify](#open-mcp-popover).
- Zapier — automation & workflows (notifications, webhooks). Click [Connect to Zapier](#open-mcp-popover).
- Figma — design-to-code plugin (use Builder.io Figma plugin). Get plugin: https://www.figma.com/community/plugin/747985167520967365/builder-io-ai-powered-figma-to-code-react-vue-tailwind-more
- Supabase — database & auth alternative. Click [Connect to Supabase](#open-mcp-popover).
- Builder CMS — content management and page models. Click [Connect to Builder.io](#open-mcp-popover).
- Linear — issue tracking integration. Click [Connect to Linear](#open-mcp-popover).
- Notion — documentation and knowledge management. Click [Connect to Notion](#open-mcp-popover).
- Sentry — error monitoring and performance. Click [Connect to Sentry](#open-mcp-popover).
- Context7 — up-to-date docs for libraries. Click [Connect to Context7](#open-mcp-popover).
- Semgrep — security scanning and SAST. Click [Connect to Semgrep](#open-mcp-popover).
- Prisma Postgres — ORM tooling for Postgres. Click [Connect to Prisma](#open-mcp-popover).

(These are suggestions — connect via the MCP popover in the Builder.io environment.)

## Differences vs Google Drive / Google Classroom
- Quill is notes-first with subject metadata and public discovery features. Drive is a general file storage/sync product; Classroom is a course management tool.

## Next steps before pushing
- Review `.gitignore` to ensure secrets & local files are excluded.
- Add README, LICENSE, and any repository-level docs.
- If you want persistent data, connect Neon and update `server/storage.ts` to use Postgres storage.

If you want, I can:
- Create a small UI for edit-request flows and owner approvals before you push.
- Wire edit requests to a real database (Drizzle + Neon) and add migrations.
- Create a Dockerfile and GitHub Actions workflow for CI and deployment.

Tell me which of the above you'd like next and I’ll implement it.
