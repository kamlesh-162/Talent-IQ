# Talent-IQ

Talent-IQ is a coding interview practice app. Candidates can browse problems, write solutions in a browser editor and open a dashboard for live and recent interview sessions. The project runs locally without a paid hosting service.

[Demo walkthrough](#demo-walkthrough) · [Troubleshooting guide](docs/troubleshooting.md) · [Word guide](docs/Talent-IQ.docx) · [Run locally](#run-locally)

## Demo walkthrough

![Design preview of the coding editor, video call and session chat](frontend/public/screenshot-for-readme.png)

The image is a design preview from the project assets. To try the local app, sign in with a development Clerk account, open **Problems**, select a problem and change the editor language. Return to **Dashboard** and open **Create Session** to choose a problem.

| Feature | Development status |
| --- | --- |
| Clerk sign-in and dashboard | Verified in Chrome on port 5173 |
| Problem library and Monaco editor | Implemented for JavaScript, Python and Java. Run Code requires a compatible Piston endpoint. |
| Background user sync | A synthetic event created an Atlas record. Real Clerk signup and deletion still need end-to-end testing. |
| Live sessions, video and chat | Session routes are mounted. Stream server authentication is unresolved, so creating and joining a room remain unverified. |

## Architecture

```text
React + Vite (5173) ── Clerk session ──> Express API (3000)
                                          ├── MongoDB Atlas via Mongoose
                                          └── Stream Video and Chat

Clerk user.created / user.deleted
  → Cloudflare Tunnel → POST /api/webhooks/clerk
  → signature verification → inngest.send()
  → local Inngest Dev Server (8288) → /api/inngest
  → sync-user or delete-user-from-db → Atlas, then Stream Chat
```

React Router handles navigation. TanStack Query and Axios fetch session data. Tailwind CSS and daisyUI style the interface. The Express webhook verifies the raw request before JSON parsing. Clerk authenticates the browser separately from the background process that creates a MongoDB profile.

## Installation

Use Node.js 24 and npm, a development Clerk app, a MongoDB Atlas database and Stream app credentials. For webhook testing, install cloudflared. Use a development database and allow your current IP in Atlas.

```powershell
git clone https://github.com/kamlesh-162/Talent-IQ.git
cd Talent-IQ
npm ci --prefix backend
npm ci --prefix frontend
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

Copy templates only on a fresh checkout. Preserve existing environment files.

- **Backend** — Set `DB_URL` to the Atlas connection string with a database name. Fill in Clerk and Stream credentials. Keep `INNGEST_DEV=1` for local work. Add the webhook signing secret after creating the endpoint.
- **Frontend** — Use the same Clerk publishable key and Stream public API key. Only set `VITE_PISTON_EXECUTE_URL` to a trusted execution service because Run Code sends source code there. Vite exposes every `VITE_` value to the browser. Keep secrets in the backend.

## Run locally

Open three PowerShell terminals in the project root. Run one command in each and leave them running.

| Service | Command | Check |
| --- | --- | --- |
| Express | `npm run dev --prefix backend` | [Health response](http://localhost:3000/health) |
| Inngest | `npx inngest-cli@latest dev -u http://localhost:3000/api/inngest` | [Both functions](http://localhost:8288/functions) |
| Vite | `npm run dev --prefix frontend` | [Open Talent-IQ](http://localhost:5173) |

Use `npm run build --prefix frontend` to check the production bundle. Local URLs work only on the development machine.

### Connect Clerk webhooks

1. Use a tunnel with ingress restricted to `/api/webhooks/clerk` and a fallback 404. A quick tunnel to the entire Express server would also expose the development Inngest handler. See the [path-restricted setup](docs/troubleshooting.md#receive-clerk-events).
2. In Clerk, add the HTTPS endpoint ending in `/api/webhooks/clerk`. Subscribe to `user.created` and `user.deleted`. Save its signing secret as `CLERK_WEBHOOK_SIGNING_SECRET` in the backend and restart Express.
3. Use a new test account. Match the Clerk delivery, Inngest run, Atlas document and Stream user by Clerk ID. Existing sign-ins do not produce a fresh creation event.

## AI development experience

I used Codex to follow a request across the frontend, API and background worker. The most useful finding was that a completed Inngest run could hide a Stream failure. Checking each destination separately narrowed down the problem.

1. Traced the missing Clerk event publisher and added signed webhook handling.
2. Diagnosed the blocked Inngest registration and upgraded the SDK to 3.54.0.
3. Sent a synthetic signup event and checked the Atlas record separately from Stream.
4. Repaired Clerk imports and verified the signed-in dashboard after rebuilding Vite dependencies.
5. Connected the missing session router and tested its authentication boundary.

