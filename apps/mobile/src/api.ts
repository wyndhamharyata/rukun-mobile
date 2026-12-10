import { apiUrl, authClient } from "./auth";

/** Every call to our own API carries the Better Auth session cookie the Expo client keeps in SecureStore. */
export async function callApi(path: string, init: { method?: string; body?: unknown } = {}): Promise<Response> {
  const headers: Record<string, string> = { cookie: await authClient.getCookie() };

  if (init.body !== undefined) headers["content-type"] = "application/json";

  return fetch(`${apiUrl}${path}`, {
    method: init.method,
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
}
