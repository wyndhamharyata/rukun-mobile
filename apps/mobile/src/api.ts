import { apiUrl, authClient } from "./auth";

/** Every call to our own API carries the Better Auth session cookie: from SecureStore on a phone, from the browser on web. */
export async function callApi(path: string, init: { method?: string; body?: unknown } = {}): Promise<Response> {
  const cookie = await authClient.getCookie();
  const headers: Record<string, string> = cookie ? { cookie } : {};

  if (init.body !== undefined) headers["content-type"] = "application/json";

  return fetch(`${apiUrl}${path}`, {
    method: init.method,
    headers,
    credentials: cookie ? undefined : "include",
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
}

/** 4.2: only the assignee or the creator may change it; the hub then updates every phone. */
export const setTaskDone = (familyId: string, taskId: string, done: boolean): Promise<Response> =>
  callApi(`/api/f/${familyId}/tasks/${taskId}/done`, { method: "POST", body: { done } });
