import { verifyWebhook } from "@clerk/express/webhooks";

export function clerkWebhook(client, signingSecret) {
  return async (req, res) => {
    if (!signingSecret) {
      console.error("Missing CLERK_WEBHOOK_SIGNING_SECRET");
      return res.sendStatus(503);
    }

    let event;
    try {
      event = await verifyWebhook(req, { signingSecret });
    } catch {
      console.warn("Clerk webhook verification failed");
      return res.sendStatus(400);
    }

    if (!["user.created", "user.deleted"].includes(event.type)) {
      return res.sendStatus(204);
    }

    const id = req.get("svix-id");
    try {
      await client.send({ id, name: "clerk/" + event.type, data: event.data });
      console.info("Forwarded Clerk event to Inngest", event.type, id);
      return res.sendStatus(200);
    } catch {
      console.error("Inngest delivery failed", event.type, id);
      return res.sendStatus(502);
    }
  };
}
