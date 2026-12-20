# Talent-IQ troubleshooting guide

A successful Clerk login opens the dashboard. Creating a session also requires a matching MongoDB user and working Stream credentials. Check the response to POST /api/sessions in the browser Network tab before retrying.

## Diagnose session creation

**404 Cannot POST /api/sessions.** Express had no session router. The fix mounted sessionRoutes in backend/src/server.js and corrected the controller filename to sessionController.js. The running endpoint now returns 401 for a request without credentials.

**401 Unauthorized.** Check that the browser is signed in at http://localhost:5173, Axios sends credentials and both services use the same Clerk instance. The API uses clerkMiddleware() before reading req.auth().userId. An unsigned test confirms only the authentication boundary.

**404 User not found.** Authentication succeeded but the users collection lacks the matching clerkId. Check the original signup delivery. Replay it only if the record is absent. The current User.create call can fail on duplicate IDs or email addresses.

**500 Internal Server Error.** Inspect the backend log and check the sessions collection before retrying. The controller writes the session before creating the video call and chat channel. A failed Stream request can leave a partial record. Verify both resources before marking a session successful.

## Restore local services

**Missing modules or a blank page.** Run npm ci in the affected package directory. The frontend uses @clerk/react and the backend uses @clerk/express. Stop duplicate Vite instances and run npm run dev -- --force from frontend. Keep port 5173 aligned with CLIENT_URL.

**Inngest shows zero functions.** The Dev Server blocked the older SDK. Version 3.54.0 registered both functions. Check /health on port 3000, then verify sync-user and delete-user-from-db at http://localhost:8288/functions. The local server connects to /api/inngest.

## Receive Clerk events

For a local test without a hosted backend, use a loopback proxy that forwards only POST /api/webhooks/clerk to Express and rejects other paths. The repository includes a development proxy. Run these commands in separate terminals from the repository root.

```powershell
node docs/webhook-proxy.mjs
cloudflared tunnel --url http://127.0.0.1:3010
```

Append /api/webhooks/clerk to the generated HTTPS address. Register that URL in Clerk for user.created and user.deleted. Update the URL when the tunnel changes. Put the endpoint signing secret in backend/.env as CLERK_WEBHOOK_SIGNING_SECRET and restart Express. Stop the tunnel after testing.

**Delivery results.** A 400 indicates verification failed. Check the signing secret and raw request bytes. A 503 means the secret is missing. A 502 means event publication failed. A 200 confirms acceptance by the publisher. Check the function run separately.

## Verify Atlas and Stream independently

**Observed result.** A synthetic clerk/user.created event completed in Inngest and produced one matching Atlas document. The separate Stream Chat lookup failed with a missing user token. This test bypassed the public webhook.

**Stream repair still required.** Review backend/src/lib/stream.js. The installed Chat SDK uses a configuration object where the current code passes a secret. Use a compatible server client, keep its secret on the backend and propagate failures. Make MongoDB writes retry-safe before replaying events.

**Final test.** Create a disposable Clerk account with a name and email. Match its ID in Clerk, the Inngest run, Atlas and Stream Chat. Create a session and check for HTTP 201 plus a working call and channel. Delete only that test account. Confirm the deletion run, an absent Atlas record and the expected Stream deletion state.
