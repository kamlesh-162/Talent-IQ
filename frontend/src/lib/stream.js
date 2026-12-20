import { StreamVideoClient } from "@stream-io/video-react-sdk";

let client;

export function initializeStreamClient(user, token) {
  const apiKey = import.meta.env.VITE_STREAM_API_KEY;
  if (!apiKey) throw new Error("Missing VITE_STREAM_API_KEY");
  client = StreamVideoClient.getOrCreateInstance({ apiKey, user, token });
  return client;
}

export async function disconnectStreamClient() {
  const current = client;
  client = undefined;
  await current?.disconnectUser();
}
